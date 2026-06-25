'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

// Form validation schemas
const paperSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be less than 100 characters'),
});

const coreSizeSchema = z.object({
  value: z.coerce.number().positive('Value must be positive'),
  unit: z.string().min(1, 'Unit is required').default('inch'),
});

const labelSizeSchema = z.object({
  width: z.coerce.number().positive('Width must be positive'),
  height: z.coerce.number().positive('Height must be positive'),
  unit: z.string().min(1, 'Unit is required').default('mm'),
});

const upsSchema = z.object({
  value: z.coerce.number().int().positive('UPS value must be a positive integer'),
});

type MasterType = 'paper_types' | 'paper_colors' | 'core_sizes' | 'label_sizes' | 'ups_masters';

/**
 * Helper function to verify that the logged-in user is an admin or salesperson.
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
    throw new Error('Forbidden: Only admin or salesperson can perform this action');
  }

  return supabase;
}

/**
 * Creates a master record.
 */
export async function createMasterAction(
  type: MasterType,
  payload: any
) {
  try {
    const supabase = await verifyInternalUser();
    let validatedData: any;

    if (type === 'paper_types' || type === 'paper_colors') {
      validatedData = paperSchema.parse(payload);
    } else if (type === 'core_sizes') {
      validatedData = coreSizeSchema.parse(payload);
    } else if (type === 'label_sizes') {
      validatedData = labelSizeSchema.parse(payload);
    } else if (type === 'ups_masters') {
      validatedData = upsSchema.parse(payload);
    } else {
      return { success: false, error: 'Invalid master type' };
    }

    const { error } = await supabase
      .from(type)
      .insert(validatedData);

    if (error) {
      if (error.code === '23505') {
        return { success: false, error: 'A parameter with these specifications already exists.' };
      }
      return { success: false, error: error.message };
    }

    revalidatePath('/admin/masters');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Validation failed' };
  }
}

/**
 * Updates a master record.
 */
export async function updateMasterAction(
  type: MasterType,
  id: string,
  payload: any
) {
  try {
    const supabase = await verifyInternalUser();
    let validatedData: any;

    if (type === 'paper_types' || type === 'paper_colors') {
      validatedData = paperSchema.parse(payload);
    } else if (type === 'core_sizes') {
      validatedData = coreSizeSchema.parse(payload);
    } else if (type === 'label_sizes') {
      validatedData = labelSizeSchema.parse(payload);
    } else if (type === 'ups_masters') {
      validatedData = upsSchema.parse(payload);
    } else {
      return { success: false, error: 'Invalid master type' };
    }

    const { error } = await supabase
      .from(type)
      .update(validatedData)
      .eq('id', id);

    if (error) {
      if (error.code === '23505') {
        return { success: false, error: 'A parameter with these specifications already exists.' };
      }
      return { success: false, error: error.message };
    }

    revalidatePath('/admin/masters');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Validation failed' };
  }
}

/**
 * Toggles a master record's active status (soft-delete).
 */
export async function toggleMasterActiveAction(
  type: MasterType,
  id: string,
  isActive: boolean
) {
  try {
    const supabase = await verifyInternalUser();

    const { error } = await supabase
      .from(type)
      .update({ is_active: isActive })
      .eq('id', id);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath('/admin/masters');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Operation failed' };
  }
}

/**
 * Deletes a master record permanently.
 */
export async function deleteMasterAction(
  type: MasterType,
  id: string
) {
  try {
    const supabase = await verifyInternalUser();

    const { error } = await supabase
      .from(type)
      .delete()
      .eq('id', id);

    if (error) {
      if (error.code === '23503') {
        return { success: false, error: 'Cannot delete this parameter as it is currently linked to one or more products.' };
      }
      return { success: false, error: error.message };
    }

    revalidatePath('/admin/masters');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Operation failed' };
  }
}
