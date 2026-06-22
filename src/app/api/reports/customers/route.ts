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
    const limitResult = await rateLimit(`report:customers:${user.id}`, 10, 3600);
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

    // 3. Fetch all customer profiles
    const { data: customers, error: queryError } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_type', 'customer')
      .order('created_at', { ascending: false });

    if (queryError || !customers) {
      return new Response(queryError?.message || 'Query failed', { status: 500 });
    }

    // 4. Stream response
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        controller.enqueue(
          encoder.encode('Customer ID,Contact Name,Email,Mobile Number,Company Registered Name,GSTIN,Status,Onboarded At\n')
        );

        for (const cust of customers) {
          const id = cust.id.toUpperCase();
          const name = cust.name;
          const email = cust.email;
          const mobile = cust.mobile_number;
          const company = cust.company_name || '';
          const gst = cust.gst_number || '';
          const status = cust.status;
          const date = new Date(cust.created_at).toISOString();

          // Escape commas
          const escName = `"${name.replace(/"/g, '""')}"`;
          const escCompany = `"${company.replace(/"/g, '""')}"`;

          const row = `${id},${escName},${email},${mobile},${escCompany},${gst},${status},${date}\n`;
          controller.enqueue(encoder.encode(row));
        }

        controller.close();
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="b2b-customers-export.csv"',
      },
    });
  } catch (err: any) {
    return new Response(err.message || 'Stream generation failed', { status: 500 });
  }
}
