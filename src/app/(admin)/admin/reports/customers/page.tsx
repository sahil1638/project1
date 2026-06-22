import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { ReportsCustomersClient } from '@/app/(admin)/admin/reports/customers/ReportsCustomersClient';

export const metadata = {
  title: 'Customers Report | Label B2B Admin',
  description: 'Download CSV reports and analyze customer directory information.',
};

export default async function AdminReportsCustomersPage() {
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

  // Fetch customer profiles for preview
  const { data: customers, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_type', 'customer')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching reports customers preview:', error.message);
  }

  return <ReportsCustomersClient initialCustomers={customers || []} />;
}
