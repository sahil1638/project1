import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { OrdersClient } from '@/app/(admin)/admin/orders/OrdersClient';

export const metadata = {
  title: 'Order Processing | Label B2B Admin',
  description: 'Manage customer order verification, production stages, and logistics status.',
};

export default async function AdminOrdersPage() {
  const supabase = await createClient();

  // Verify internal user role and status
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('user_type, status')
    .eq('id', user.id)
    .single();

  if (!profile || profile.status !== 'approved' || (profile.user_type !== 'admin' && profile.user_type !== 'salesperson')) {
    redirect('/login');
  }

  // Fetch all orders in the system with customer, items, nested products and logs details
  const { data: orders, error } = await supabase
    .from('orders')
    .select(`
      *,
      profiles (
        id,
        name,
        email,
        mobile_number,
        company_name,
        gst_number
      ),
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
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching admin orders list:', error.message);
  }

  return (
    <div className="flex-1 p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
      <OrdersClient initialOrders={orders || []} userRole={profile.user_type} />
    </div>
  );
}
