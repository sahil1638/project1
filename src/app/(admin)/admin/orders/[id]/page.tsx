import { createClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
// Client component for displaying details
import { OrderDetailClient } from './OrderDetailClient';

export const metadata = {
  title: 'Order Details | Label B2B Admin',
  description: 'View order specifications, customer contact information, status timeline history, and perform workflow transitions.',
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminOrderDetailPage({ params }: PageProps) {
  const { id } = await params;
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

  // Fetch the specific order details in the system
  const { data: order, error } = await supabase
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
    .eq('id', id)
    .single();

  if (error || !order) {
    console.error('Error fetching order details:', error?.message);
    notFound();
  }

  return (
    <div className="flex-1 p-6 md:p-8 space-y-6 w-full">
      <OrderDetailClient order={order} userRole={profile.user_type} />
    </div>
  );
}
