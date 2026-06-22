'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

/**
 * Fetch unread notifications for the current authenticated user/role.
 */
export async function getUnreadNotificationsAction() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return { success: false, error: 'Unauthorized' };
    }

    // Get user profile role
    const { data: profile } = await supabase
      .from('profiles')
      .select('user_type')
      .eq('id', user.id)
      .single();

    if (!profile) {
      return { success: false, error: 'Profile not found' };
    }

    let query = supabase
      .from('notifications')
      .select('*')
      .eq('is_read', false);

    if (profile.user_type === 'admin' || profile.user_type === 'salesperson') {
      // Internal staff see all notifications with user_id = null OR their specific user_id
      query = query.or(`user_id.is.null,user_id.eq.${user.id}`);
    } else {
      // Customers only see their own notifications
      query = query.eq('user_id', user.id);
    }

    const { data: notifications, error } = await query.order('created_at', { ascending: false });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, notifications: notifications || [] };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to fetch notifications' };
  }
}

/**
 * Marks a notification as read.
 */
export async function markNotificationReadAction(notificationId: string) {
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notificationId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to mark notification as read' };
  }
}

/**
 * Marks all notifications as read for the user.
 */
export async function markAllNotificationsReadAction() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return { success: false, error: 'Unauthorized' };
    }

    // Get user profile role
    const { data: profile } = await supabase
      .from('profiles')
      .select('user_type')
      .eq('id', user.id)
      .single();

    if (!profile) {
      return { success: false, error: 'Profile not found' };
    }

    let query = supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('is_read', false);

    if (profile.user_type === 'admin' || profile.user_type === 'salesperson') {
      query = query.or(`user_id.is.null,user_id.eq.${user.id}`);
    } else {
      query = query.eq('user_id', user.id);
    }

    const { error } = await query;

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to mark all notifications as read' };
  }
}
