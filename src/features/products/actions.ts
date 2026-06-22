'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

// Product validation schema
export const productSchema = z.object({
  paper_type_id: z.string().uuid('Paper type is required'),
  paper_color_id: z.string().uuid('Paper color is required'),
  label_size_id: z.string().uuid('Label size is required'),
  ups_id: z.string().uuid('UPS is required'),
  core_size_id: z.string().uuid('Core size is required'),
  winding_type: z.enum(['in', 'out']),
  rolls_per_box: z.coerce.number().int().positive('Rolls per box must be a positive integer'),
  labels_per_roll: z.coerce.number().int().positive('Labels per roll must be a positive integer'),
});

// Stock validation schema
export const stockSchema = z.object({
  roll_count: z.coerce.number().int().nonnegative('Roll count must be 0 or greater'),
});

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

  return { supabase, userId: user.id };
}

/**
 * Creates a new product and initializes its stock entry.
 */
export async function createProductAction(payload: any) {
  try {
    const { supabase, userId } = await verifyInternalUser();
    const validatedData = productSchema.parse(payload);

    // Insert product
    const { data: product, error: productError } = await supabase
      .from('products')
      .insert(validatedData)
      .select('id')
      .single();

    if (productError || !product) {
      return { success: false, error: productError?.message || 'Failed to create product' };
    }

    // Initialize stock at 0
    const { error: stockError } = await supabase
      .from('stock')
      .insert({
        product_id: product.id,
        roll_count: 0,
        updated_by: userId,
      });

    if (stockError) {
      console.error('Failed to initialize stock:', stockError.message);
      // We don't rollback the product since they can manually fix stock, but log it
    }

    revalidatePath('/admin/products');
    revalidatePath('/admin/stock');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Validation failed' };
  }
}

/**
 * Updates an existing product.
 */
export async function updateProductAction(id: string, payload: any) {
  try {
    const { supabase } = await verifyInternalUser();
    const validatedData = productSchema.parse(payload);

    const { error } = await supabase
      .from('products')
      .update(validatedData)
      .eq('id', id);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath('/admin/products');
    revalidatePath('/admin/stock');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Validation failed' };
  }
}

/**
 * Toggles a product's active status (soft-delete).
 */
export async function toggleProductActiveAction(id: string, isActive: boolean) {
  try {
    const { supabase } = await verifyInternalUser();

    const { error } = await supabase
      .from('products')
      .update({ is_active: isActive })
      .eq('id', id);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath('/admin/products');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Operation failed' };
  }
}

/**
 * Updates the stock level for a product.
 */
export async function updateStockAction(productId: string, rollCount: number) {
  try {
    const { supabase, userId } = await verifyInternalUser();
    const validatedData = stockSchema.parse({ roll_count: rollCount });

    const { error } = await supabase
      .from('stock')
      .upsert({
        product_id: productId,
        roll_count: validatedData.roll_count,
        updated_by: userId,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'product_id' });

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath('/admin/stock');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Operation failed' };
  }
}
