import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { SidebarNav } from '@/components/SidebarNav';
import { TopBar } from '@/components/TopBar';

interface CustomerLayoutProps {
  children: React.ReactNode;
}

export default async function CustomerLayout({ children }: CustomerLayoutProps) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Load the user's profile to retrieve role and status details
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('name, email, user_type, status')
    .eq('id', user.id)
    .single();

  if (error || !profile || profile.user_type !== 'customer') {
    redirect('/login');
  }

  // Double check approval status
  if (profile.status !== 'approved') {
    redirect('/pending-approval');
  }

  const { data: notifications } = await supabase
    .from('notifications')
    .select('*')
    .eq('is_read', false)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <SidebarNav
        userRole="customer"
        userName={profile.name}
        userEmail={profile.email}
      />
      <div className="flex h-screen min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar
          userRole="customer"
          userId={user.id}
          initialNotifications={notifications || []}
        />
        <main className="flex-1 overflow-y-auto overflow-x-hidden bg-background">
          {children}
        </main>
      </div>
    </div>
  );
}
