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

  return (
    <div className="flex bg-slate-950 min-h-screen text-slate-100 font-sans">
      <SidebarNav
        userRole={profile.user_type}
        userName={profile.name}
        userEmail={profile.email}
      />
      <div className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
        <TopBar title="B2B Operations Management" />
        <main className="flex-1 flex flex-col bg-slate-950">
          {children}
        </main>
      </div>
    </div>
  );
}
