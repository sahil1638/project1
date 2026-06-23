import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getInternalUsersAction } from '@/features/users/actions';
import { UsersClient } from '@/app/(admin)/admin/users/UsersClient';

export const metadata = {
  title: 'Internal Users Management | Label B2B',
  description: 'Manage admin and salesperson accounts.',
};

export default async function UsersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Load the current profile to verify they are an admin
  const { data: profile } = await supabase
    .from('profiles')
    .select('user_type, status')
    .eq('id', user.id)
    .single();

  if (!profile || profile.status !== 'approved' || profile.user_type !== 'admin') {
    // Salesperson or customer is forbidden, redirect to dashboard
    redirect('/admin/dashboard');
  }

  const res = await getInternalUsersAction();
  const users = res.success ? (res.data || []) : [];

  return (
    <div className="flex-1 p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
      <UsersClient initialUsers={users} currentUserId={user.id} />
    </div>
  );
}
