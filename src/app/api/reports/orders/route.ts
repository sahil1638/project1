import { createClient } from '@/lib/supabase/server';
import { rateLimit } from '@/lib/rate-limit';

export async function GET() {
  try {
    const supabase = await createClient();

    // 1. Authenticate user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response('Unauthorized: No active session', { status: 401 });
    }

    // Rate limiting: 10 downloads per hour per user
    const limitResult = await rateLimit(`report:orders:${user.id}`, 10, 3600);
    if (!limitResult.success) {
      return new Response('Too many report exports. Please try again in an hour.', { status: 429 });
    }

    // 2. Authorize internal staff (Admin / Salesperson)
    const { data: profile } = await supabase
      .from('profiles')
      .select('user_type, status')
      .eq('id', user.id)
      .single();

    if (!profile || profile.status !== 'approved' || (profile.user_type !== 'admin' && profile.user_type !== 'salesperson')) {
      return new Response('Forbidden: Access denied', { status: 403 });
    }

    // 3. Fetch all orders with customer details and item counts
    const { data: orders, error: queryError } = await supabase
      .from('orders')
      .select(`
        id,
        order_type,
        status,
        created_at,
        notes,
        profiles (
          name,
          company_name,
          email,
          mobile_number
        ),
        order_items (
          boxes_required,
          custom_paper_type,
          custom_paper_color,
          custom_label_size,
          products (
            rolls_per_box
          )
        )
      `)
      .order('created_at', { ascending: false });

    if (queryError || !orders) {
      return new Response(queryError?.message || 'Query failed', { status: 500 });
    }

    // 4. Stream response using TextEncoder
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        // Enqueue CSV headers
        controller.enqueue(
          encoder.encode('Order ID,Date,Type,Status,Customer Name,Company Name,Contact Email,Mobile,Total Boxes,Notes\n')
        );

        for (const order of orders) {
          const id = order.id.toUpperCase();
          const date = new Date(order.created_at).toISOString();
          const type = order.order_type;
          const status = order.status;
          
          const orderProfiles = order.profiles as any;
          const customerName = orderProfiles?.name || '';
          const companyName = orderProfiles?.company_name || '';
          const email = orderProfiles?.email || '';
          const mobile = orderProfiles?.mobile_number || '';
          
          const totalBoxes = (order.order_items as any[]).reduce((acc, item) => acc + item.boxes_required, 0);
          const notesStr = order.notes?.replace(/\r?\n|\r/g, ' ') || '';

          // Escape commas
          const escCust = `"${customerName.replace(/"/g, '""')}"`;
          const escComp = `"${companyName.replace(/"/g, '""')}"`;
          const escNotes = `"${notesStr.replace(/"/g, '""')}"`;

          const row = `${id},${date},${type},${status},${escCust},${escComp},${email},${mobile},${totalBoxes},${escNotes}\n`;
          controller.enqueue(encoder.encode(row));
        }

        controller.close();
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="b2b-orders-export.csv"',
      },
    });
  } catch (err: any) {
    return new Response(err.message || 'Stream generation failed', { status: 500 });
  }
}
