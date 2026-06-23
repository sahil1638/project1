import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { EditUserClient } from '@/app/(admin)/admin/users/[id]/edit/EditUserClient';

interface PageProps {
  params: Promise<{ id: string }>;
}

export const metadata = {
  title: 'Edit Internal User | Label B2B',
  description: 'Modify admin and salesperson credentials.',
};

export default async function EditUserPage({ params }: PageProps) {
  const { id } = await params;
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

  // Load the target user profile
  const { data: targetUser, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !targetUser) {
    redirect('/admin/users');
  }

  return (
    <div className="flex-1 p-6 md:p-8 space-y-6 max-w-2xl mx-auto w-full">
      <EditUserClient targetUser={targetUser} />
    </div>
  );
}
