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
    const limitResult = await rateLimit(`report:products:${user.id}`, 10, 3600);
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

    // 3. Fetch products catalog details (internal stock details are excluded for customer security, but for admins/salespersons, this exports standard configuration specs)
    const { data: products, error: queryError } = await supabase
      .from('products')
      .select(`
        id,
        is_active,
        winding_type,
        rolls_per_box,
        labels_per_roll,
        created_at,
        paper_types (name),
        paper_colors (name),
        label_sizes (width, height, unit),
        core_sizes (value, unit),
        ups_masters (value)
      `)
      .order('created_at', { ascending: false });

    if (queryError || !products) {
      return new Response(queryError?.message || 'Query failed', { status: 500 });
    }

    // 4. Stream response
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        controller.enqueue(
          encoder.encode('Product ID,Paper Type,Paper Color,Size Width,Size Height,Size Unit,Core Size,Core Unit,UPS Layout,Winding,Rolls Per Box,Labels Per Roll,Is Active,Created At\n')
        );

        for (const prod of products) {
          const id = prod.id.toUpperCase();
          const paper = (prod.paper_types as any)?.name || '';
          const color = (prod.paper_colors as any)?.name || '';
          const width = (prod.label_sizes as any)?.width || '';
          const height = (prod.label_sizes as any)?.height || '';
          const unit = (prod.label_sizes as any)?.unit || '';
          const coreVal = (prod.core_sizes as any)?.value || '';
          const coreUnit = (prod.core_sizes as any)?.unit || '';
          const ups = (prod.ups_masters as any)?.value || '';
          const winding = prod.winding_type;
          const rollsBox = prod.rolls_per_box;
          const labelsRoll = prod.labels_per_roll;
          const active = prod.is_active ? 'YES' : 'NO';
          const date = new Date(prod.created_at).toISOString();

          // Escape commas
          const escPaper = `"${paper.replace(/"/g, '""')}"`;
          const escColor = `"${color.replace(/"/g, '""')}"`;

          const row = `${id},${escPaper},${escColor},${width},${height},${unit},${coreVal},${coreUnit},${ups},${winding},${rollsBox},${labelsRoll},${active},${date}\n`;
          controller.enqueue(encoder.encode(row));
        }

        controller.close();
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="b2b-products-export.csv"',
      },
    });
  } catch (err: any) {
    return new Response(err.message || 'Stream generation failed', { status: 500 });
  }
}
