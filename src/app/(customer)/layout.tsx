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

  return (
    <div className="flex bg-slate-950 min-h-screen text-slate-100 font-sans">
      <SidebarNav
        userRole="customer"
        userName={profile.name}
        userEmail={profile.email}
      />
      <div className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
        <TopBar title="B2B Customer Ordering Platform" />
        <main className="flex-1 flex flex-col bg-slate-950">
          {children}
        </main>
      </div>
    </div>
  );
}
