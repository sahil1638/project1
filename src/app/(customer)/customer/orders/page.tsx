import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { OrdersClient } from '@/app/(customer)/customer/orders/OrdersClient';

export const metadata = {
  title: 'My Orders | Label B2B',
  description: 'View your B2B order history and status tracking.',
  alternates: {
    canonical: '/customer/orders',
  },
};

export default async function CustomerOrdersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch orders with all details
  const { data: orders, error } = await supabase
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
    .eq('customer_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching customer orders:', error.message);
  }

  return (
    <div className="flex-1 p-6 md:p-8 space-y-6 w-full">
      <OrdersClient initialOrders={orders || []} />
    </div>
  );
}
