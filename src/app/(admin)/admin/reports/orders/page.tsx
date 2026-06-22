import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { ReportsOrdersClient } from '@/app/(admin)/admin/reports/orders/ReportsOrdersClient';

export const metadata = {
  title: 'Orders Report | Label B2B Admin',
  description: 'Download CSV reports and analyze B2B customer order statistics.',
};

export default async function AdminReportsOrdersPage() {
  const supabase = await createClient();

  // Verify internal auth session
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

  // Fetch orders with nested profile details for report preview
  const { data: orders, error } = await supabase
    .from('orders')
    .select(`
      id,
      order_type,
      status,
      created_at,
      profiles (
        name,
        company_name
      ),
      order_items (
        boxes_required
      )
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching reports orders preview:', error.message);
  }

  return <ReportsOrdersClient initialOrders={(orders as any) || []} />;
}
