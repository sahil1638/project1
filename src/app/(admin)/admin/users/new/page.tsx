import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { NewUserClient } from '@/app/(admin)/admin/users/new/NewUserClient';

export const metadata = {
  title: 'Add Internal User | Label B2B',
  description: 'Add system administrator or salesperson accounts.',
};

export default async function NewUserPage() {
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
    redirect('/admin/dashboard');
  }

  return (
    <div className="flex-1 p-6 md:p-8 space-y-6 max-w-2xl mx-auto w-full">
      <NewUserClient />
    </div>
  );
}
