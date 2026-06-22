import { createClient } from '@/lib/supabase/server';
import { NotificationBell } from './NotificationBell';

interface TopBarProps {
  title: string;
}

export async function TopBar({ title }: TopBarProps) {
  const supabase = await createClient();

  // Fetch current user details
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  // Fetch user role
  const { data: profile } = await supabase
    .from('profiles')
    .select('user_type')
    .eq('id', user.id)
    .single();

  if (!profile) {
    return null;
  }

  // Fetch initial notifications
  let query = supabase
    .from('notifications')
    .select('*')
    .eq('is_read', false);

  if (profile.user_type === 'admin' || profile.user_type === 'salesperson') {
    query = query.or(`user_id.is.null,user_id.eq.${user.id}`);
  } else {
    query = query.eq('user_id', user.id);
  }

  const { data: notifications } = await query.order('created_at', { ascending: false });

  return (
    <header className="sticky top-0 bg-slate-950/60 border-b border-slate-900/60 h-16 flex items-center justify-between px-6 backdrop-blur-md z-30 select-none">
      <div>
        <h3 className="text-sm font-semibold tracking-wide text-slate-350">{title}</h3>
      </div>

      <div className="flex items-center gap-4">
        {/* Realtime Notification Bell */}
        <NotificationBell
          initialNotifications={notifications || []}
          userId={user.id}
          userRole={profile.user_type}
        />
      </div>
    </header>
  );
}
