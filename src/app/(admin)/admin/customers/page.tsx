import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { CustomersClient } from '@/app/(admin)/admin/customers/CustomersClient';

export const metadata = {
  title: 'Customer Directory | Label B2B Admin',
  description: 'Manage B2B customer onboarding, registration queue, and account states.',
};

export default async function AdminCustomersPage() {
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

  // Fetch all customer profiles
  const { data: customers, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_type', 'customer')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching customers directory:', error.message);
  }

  return (
    <div className="flex-1 p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
      <CustomersClient initialCustomers={customers || []} />
    </div>
  );
}
