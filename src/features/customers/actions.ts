'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { z } from 'zod';

// India GSTIN regular expression
const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

const manualCustomerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  mobile_number: z.string().min(10, 'Mobile number must be at least 10 digits'),
  company_name: z.string().min(1, 'Company name is required'),
  gst_number: z
    .string()
    .toUpperCase()
    .regex(gstRegex, 'Invalid Indian GSTIN format (e.g. 22AAAAA1111A1Z1)'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

/**
 * Verify current user has admin or salesperson access.
 */
async function verifyInternalUser() {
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

  if (profile.user_type !== 'admin' && profile.user_type !== 'salesperson') {
    throw new Error('Forbidden: Only admins and salesperson can perform this action');
  }

  return { supabase, user };
}

/**
 * Approves a customer registration request.
 */
export async function approveCustomerAction(customerId: string) {
  try {
    await verifyInternalUser();
    const adminClient = createAdminClient();

    // 1. Move status to 'approved'
    const { data: updatedCustomer, error: updateError } = await adminClient
      .from('profiles')
      .update({ status: 'approved' })
      .eq('id', customerId)
      .eq('user_type', 'customer')
      .select('id')
      .single();

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    if (!updatedCustomer) {
      return { success: false, error: 'Customer profile was not found.' };
    }

    // 2. Insert notification for the customer
    const { error: notificationError } = await adminClient
      .from('notifications')
      .insert({
        user_id: customerId,
        type: 'profile_approved',
        title: 'Account Approved!',
        message: 'Your B2B customer account has been approved by the administrators. You can now browse our catalog and place orders.',
      });

    if (notificationError) {
      return { success: false, error: notificationError.message };
    }

    revalidatePath('/admin/customers');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to approve customer' };
  }
}

/**
 * Disables or enables customer login.
 */
export async function disableCustomerAction(customerId: string, isEnabled: boolean) {
  try {
    await verifyInternalUser();
    const adminClient = createAdminClient();
    const newStatus = isEnabled ? 'approved' : 'disabled';

    const { data: updatedCustomer, error: updateError } = await adminClient
      .from('profiles')
      .update({ status: newStatus })
      .eq('id', customerId)
      .eq('user_type', 'customer')
      .select('id')
      .single();

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    if (!updatedCustomer) {
      return { success: false, error: 'Customer profile was not found.' };
    }

    // If disabled, sign user out by updating their auth record if necessary, or let middleware block them.
    // Let's add a notification if re-enabled.
    if (isEnabled) {
      const { error: notificationError } = await adminClient
        .from('notifications')
        .insert({
          user_id: customerId,
          type: 'profile_approved',
          title: 'Account Reactivated',
          message: 'Your B2B account has been reactivated. You can resume placing orders.',
        });

      if (notificationError) {
        return { success: false, error: notificationError.message };
      }
    }

    revalidatePath('/admin/customers');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to update customer login state' };
  }
}

/**
 * Manually creates and onboards an approved customer.
 */
export async function createCustomerManuallyAction(payload: any) {
  try {
    await verifyInternalUser();
    const validated = manualCustomerSchema.parse(payload);

    // Create user in Supabase auth via admin client (Service Role required)
    const adminClient = createAdminClient();

    const { data: authData, error: createAuthError } = await adminClient.auth.admin.createUser({
      email: validated.email,
      password: validated.password,
      email_confirm: true,
      user_metadata: { name: validated.name },
    });

    if (createAuthError || !authData.user) {
      return {
        success: false,
        error: createAuthError?.message || 'Failed to create auth credentials.',
      };
    }

    const newUserId = authData.user.id;

    // Insert profile details (manually created users are approved by default)
    const { error: profileError } = await adminClient
      .from('profiles')
      .insert({
        id: newUserId,
        user_type: 'customer',
        status: 'approved',
        name: validated.name.trim(),
        email: validated.email.toLowerCase().trim(),
        mobile_number: validated.mobile_number.trim(),
        company_name: validated.company_name.trim(),
        gst_number: validated.gst_number.toUpperCase().trim(),
      });

    if (profileError) {
      // Rollback auth user creation if profile insert fails
      await adminClient.auth.admin.deleteUser(newUserId);
      return { success: false, error: profileError.message || 'Failed to create customer profile.' };
    }

    // Insert welcome notification
    await adminClient
      .from('notifications')
      .insert({
        user_id: newUserId,
        type: 'profile_approved',
        title: 'Welcome to B2B Ordering!',
        message: 'Your account has been manually created and approved. You can now sign in using your email and the password assigned by the administrator.',
      });

    revalidatePath('/admin/customers');
    return { success: true, customerId: newUserId };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to onboard customer.' };
  }
}
