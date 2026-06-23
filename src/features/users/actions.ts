'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { userCreateSchema, userUpdateSchema } from './types';

/**
 * Helper function to verify that the logged-in user is an admin.
 */
async function verifyAdminUser() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    throw new Error('Unauthorized: No active session');
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('user_type, status')
    .eq('id', user.id)
    .single();

  if (profileError || !profile) {
    throw new Error('Unauthorized: Profile not found');
  }

  if (profile.status !== 'approved') {
    throw new Error('Unauthorized: Account is pending or disabled');
  }

  if (profile.user_type !== 'admin') {
    throw new Error('Forbidden: Only administrator users can perform this action');
  }

  return { supabase, currentAdminId: user.id };
}

/**
 * Fetches all internal users (admin and salesperson).
 */
export async function getInternalUsersAction() {
  try {
    const { supabase } = await verifyAdminUser();

    const { data: users, error } = await supabase
      .from('profiles')
      .select('*')
      .in('user_type', ['admin', 'salesperson'])
      .order('created_at', { ascending: false });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, data: users || [] };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to fetch users' };
  }
}

/**
 * Creates a new internal user (admin/salesperson) and initializes credentials.
 */
export async function createUserAction(payload: any) {
  try {
    const { currentAdminId } = await verifyAdminUser();
    const validated = userCreateSchema.parse(payload);

    const adminClient = createAdminClient();

    // 1. Create Auth user
    const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
      email: validated.email,
      password: validated.password,
      email_confirm: true,
      user_metadata: { name: validated.name },
    });

    if (authError || !authData.user) {
      return { success: false, error: authError?.message || 'Failed to create user credentials.' };
    }

    const newUserId = authData.user.id;

    // 2. Create Profile row
    const { error: profileError } = await adminClient
      .from('profiles')
      .insert({
        id: newUserId,
        user_type: validated.user_type,
        status: 'approved', // Internal users are approved by default
        name: validated.name.trim(),
        email: validated.email.toLowerCase().trim(),
        mobile_number: validated.mobile_number.trim(),
      });

    if (profileError) {
      // Rollback auth user
      await adminClient.auth.admin.deleteUser(newUserId);
      return { success: false, error: profileError.message || 'Failed to initialize profile details.' };
    }

    revalidatePath('/admin/users');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Validation failed' };
  }
}

/**
 * Updates profile and auth credentials for an internal user.
 */
export async function updateUserAction(id: string, payload: any) {
  try {
    const { currentAdminId } = await verifyAdminUser();
    const validated = userUpdateSchema.parse(payload);

    const adminClient = createAdminClient();

    // 1. Update profiles table
    const { error: profileError } = await adminClient
      .from('profiles')
      .update({
        user_type: validated.user_type,
        name: validated.name.trim(),
        email: validated.email.toLowerCase().trim(),
        mobile_number: validated.mobile_number.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (profileError) {
      return { success: false, error: profileError.message || 'Failed to update profile details.' };
    }

    // 2. Update auth user details (email and optionally password)
    const updateParams: any = {
      email: validated.email.toLowerCase().trim(),
      user_metadata: { name: validated.name.trim() },
    };

    if (validated.password) {
      updateParams.password = validated.password;
    }

    const { error: authError } = await adminClient.auth.admin.updateUserById(id, updateParams);

    if (authError) {
      return { success: false, error: authError.message || 'Failed to update user credentials.' };
    }

    revalidatePath('/admin/users');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Validation failed' };
  }
}

/**
 * Disables or enables an internal user account.
 */
export async function toggleUserStatusAction(id: string, isEnabled: boolean) {
  try {
    const { currentAdminId } = await verifyAdminUser();

    if (id === currentAdminId) {
      return { success: false, error: 'You cannot disable your own administrator account.' };
    }

    const newStatus = isEnabled ? 'approved' : 'disabled';
    const adminClient = createAdminClient();

    const { error } = await adminClient
      .from('profiles')
      .update({ status: newStatus })
      .eq('id', id);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath('/admin/users');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to change status.' };
  }
}
