import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { SidebarNav } from '@/components/SidebarNav';
import { TopBar } from '@/components/TopBar';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Load the user's profile to retrieve role details
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('name, email, user_type')
    .eq('id', user.id)
    .single();

  if (error || !profile || (profile.user_type !== 'admin' && profile.user_type !== 'salesperson')) {
    redirect('/login');
  }

  const { data: notifications } = await supabase
    .from('notifications')
    .select('*')
    .eq('is_read', false)
    .or(`user_id.is.null,user_id.eq.${user.id}`)
    .order('created_at', { ascending: false });

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <SidebarNav
        userRole={profile.user_type}
        userName={profile.name}
        userEmail={profile.email}
      />
      <div className="flex h-screen min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar
          userRole={profile.user_type}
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
