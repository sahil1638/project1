import { createClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import { OrderDetailClient } from './OrderDetailClient';

export const metadata = {
  title: 'Order Details | Label B2B',
  description: 'View your order specifications, fulfillment lifecycle, and status history.',
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function CustomerOrderDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch the order — scoped to the logged-in customer only
  const { data: order, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (
        *,
        products (
          id,
          rolls_per_box,
          labels_per_roll,
          winding_type,
          paper_types (name),
          paper_colors (name),
          label_sizes (width, height, unit),
          core_sizes (value, unit),
          ups_masters (value)
        )
      ),
      order_status_history (
        *,
        profiles (name)
      )
    `)
    .eq('id', id)
    .eq('customer_id', user.id)
    .single();

  if (error || !order) {
    notFound();
  }

  return (
    <div className="flex-1 p-6 md:p-8 space-y-6 w-full">
      <OrderDetailClient order={order} />
    </div>
  );
}
