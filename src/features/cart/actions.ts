'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';
import { headers } from 'next/headers';
import { rateLimit } from '@/lib/rate-limit';

const cartAddSchema = z.object({
  productId: z.string().uuid(),
  boxes: z.coerce.number().int().positive('Quantity must be at least 1 box'),
});

const cartUpdateSchema = z.object({
  cartItemId: z.string().uuid(),
  boxes: z.coerce.number().int().positive('Quantity must be at least 1 box'),
});

/**
 * Helper to verify authenticated customer role.
 */
async function verifyCustomerUser() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    throw new Error('Unauthorized: No active session');
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('user_type, status, name, company_name')
    .eq('id', user.id)
    .single();

  if (profileError || !profile) {
    throw new Error('Unauthorized: Profile not found');
  }

  if (profile.status !== 'approved') {
    throw new Error('Unauthorized: Account is pending or disabled');
  }

  if (profile.user_type !== 'customer') {
    throw new Error('Forbidden: Only customers can perform this action');
  }

  return { supabase, customerId: user.id, customerProfile: profile };
}

/**
 * Adds an item to the shopping cart.
 */
export async function addToCartAction(productId: string, boxes: number) {
  try {
    const { supabase, customerId } = await verifyCustomerUser();
    const validated = cartAddSchema.parse({ productId, boxes });

    // Check if item already exists in cart
    const { data: existing } = await supabase
      .from('cart_items')
      .select('id, boxes_required')
      .eq('customer_id', customerId)
      .eq('product_id', validated.productId)
      .maybeSingle();

    if (existing) {
      // Increment quantity
      const { error } = await supabase
        .from('cart_items')
        .update({
          boxes_required: existing.boxes_required + validated.boxes,
        })
        .eq('id', existing.id);

      if (error) return { success: false, error: error.message };
    } else {
      // Insert new item
      const { error } = await supabase
        .from('cart_items')
        .insert({
          customer_id: customerId,
          product_id: validated.productId,
          boxes_required: validated.boxes,
        });

      if (error) return { success: false, error: error.message };
    }

    revalidatePath('/customer/cart');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to add item to cart' };
  }
}

/**
 * Updates quantity of a cart item.
 */
export async function updateCartQuantityAction(cartItemId: string, boxes: number) {
  try {
    const { supabase, customerId } = await verifyCustomerUser();
    const validated = cartUpdateSchema.parse({ cartItemId, boxes });

    const { error } = await supabase
      .from('cart_items')
      .update({
        boxes_required: validated.boxes,
      })
      .eq('id', validated.cartItemId)
      .eq('customer_id', customerId);

    if (error) return { success: false, error: error.message };

    revalidatePath('/customer/cart');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to update quantity' };
  }
}

/**
 * Removes an item from the cart.
 */
export async function removeFromCartAction(cartItemId: string) {
  try {
    const { supabase, customerId } = await verifyCustomerUser();

    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('id', cartItemId)
      .eq('customer_id', customerId);

    if (error) return { success: false, error: error.message };

    revalidatePath('/customer/cart');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to remove item' };
  }
}

/**
 * Checkout flow: Converts cart items to a fixed order (sets status as 'draft').
 */
export async function placeFixedOrderAction(notes?: string) {
  try {
    const { supabase, customerId, customerProfile } = await verifyCustomerUser();

    // Rate limiting: 5 order attempts per 15 minutes per customer IP + ID
    const headerList = await headers();
    const ip = headerList.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1';
    const limitResult = await rateLimit(`order:${customerId}:${ip}`, 5, 900);
    if (!limitResult.success) {
      return {
        success: false,
        error: 'Too many order placement requests. Please try again after 15 minutes.',
      };
    }

    // 1. Fetch current cart items
    const { data: cartItems, error: fetchCartError } = await supabase
      .from('cart_items')
      .select('product_id, boxes_required')
      .eq('customer_id', customerId);

    if (fetchCartError || !cartItems || cartItems.length === 0) {
      return { success: false, error: 'Your shopping cart is empty.' };
    }

    // 2. Create the Order in 'draft' status (pending approval)
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        customer_id: customerId,
        order_type: 'fixed',
        status: 'draft',
        notes: notes?.trim() || null,
      })
      .select('id')
      .single();

    if (orderError || !order) {
      return { success: false, error: orderError?.message || 'Failed to create order.' };
    }

    // 3. Create the Order Items
    const orderItemsPayload = cartItems.map((item) => ({
      order_id: order.id,
      product_id: item.product_id,
      boxes_required: item.boxes_required,
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItemsPayload);

    if (itemsError) {
      // Clean up order to avoid orphaned rows (since we are not in a formal transaction block)
      await supabase.from('orders').delete().eq('id', order.id);
      return { success: false, error: itemsError.message || 'Failed to save order products details.' };
    }

    // 4. Clear the cart
    await supabase
      .from('cart_items')
      .delete()
      .eq('customer_id', customerId);

    // 5. Insert system notification for all internal staff
    await supabase
      .from('notifications')
      .insert({
        user_id: null, // targets all admins and salesperson
        type: 'new_order',
        title: 'New B2B Order Draft',
        message: `${customerProfile.name} on behalf of ${customerProfile.company_name || 'B2B Customer'} placed a new order request and is awaiting approval.`,
        reference_id: order.id,
      });

    revalidatePath('/customer/cart');
    revalidatePath('/customer/orders');
    revalidatePath('/admin/orders');
    return { success: true, orderId: order.id };
  } catch (err: any) {
    return { success: false, error: err.message || 'Order checkout failed.' };
  }
}

// Custom Order Schema
const customOrderSchema = z.object({
  custom_paper_type: z.string().min(1, 'Paper type is required'),
  custom_paper_color: z.string().min(1, 'Paper color is required'),
  custom_label_size: z.string().min(1, 'Label size is required'),
  custom_ups: z.string().min(1, 'UPS configuration is required'),
  custom_core_size: z.string().min(1, 'Core size is required'),
  custom_winding_type: z.string().min(1, 'Winding direction is required'),
  custom_labels_per_roll: z.coerce.number().int().positive('Labels per roll must be positive'),
  custom_rolls_per_box: z.coerce.number().int().positive('Rolls per box must be positive'),
  boxes_required: z.coerce.number().int().positive('Quantity must be at least 1 box'),
  notes: z.string().optional(),
});

/**
 * Custom Order Checkout: Submits a custom specification order (sets status as 'draft').
 */
export async function submitCustomOrderAction(payload: any) {
  try {
    const { supabase, customerId, customerProfile } = await verifyCustomerUser();
    const validated = customOrderSchema.parse(payload);

    // Rate limiting: 5 order attempts per 15 minutes per customer IP + ID
    const headerList = await headers();
    const ip = headerList.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1';
    const limitResult = await rateLimit(`order:${customerId}:${ip}`, 5, 900);
    if (!limitResult.success) {
      return {
        success: false,
        error: 'Too many order placement requests. Please try again after 15 minutes.',
      };
    }

    // 1. Create the Order in 'draft' status (pending approval)
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        customer_id: customerId,
        order_type: 'custom',
        status: 'draft',
        notes: validated.notes?.trim() || null,
      })
      .select('id')
      .single();

    if (orderError || !order) {
      return { success: false, error: orderError?.message || 'Failed to initialize custom order.' };
    }

    // 2. Create the Custom Order Item
    const { error: itemError } = await supabase
      .from('order_items')
      .insert({
        order_id: order.id,
        product_id: null, // null for custom spec orders
        custom_paper_type: validated.custom_paper_type,
        custom_paper_color: validated.custom_paper_color,
        custom_label_size: validated.custom_label_size,
        custom_ups: validated.custom_ups,
        custom_core_size: validated.custom_core_size,
        custom_winding_type: validated.custom_winding_type,
        custom_labels_per_roll: validated.custom_labels_per_roll,
        custom_rolls_per_box: validated.custom_rolls_per_box,
        boxes_required: validated.boxes_required,
      });

    if (itemError) {
      // Clean up order to avoid orphaned rows
      await supabase.from('orders').delete().eq('id', order.id);
      return { success: false, error: itemError.message || 'Failed to save custom order specifications.' };
    }

    // 3. Insert system notification for all internal staff
    await supabase
      .from('notifications')
      .insert({
        user_id: null, // targets all admins and salesperson
        type: 'new_order',
        title: 'New Custom Order Draft',
        message: `${customerProfile.name} on behalf of ${customerProfile.company_name || 'B2B Customer'} submitted a new custom spec order and is awaiting approval.`,
        reference_id: order.id,
      });

    revalidatePath('/customer/orders');
    revalidatePath('/admin/orders');
    return { success: true, orderId: order.id };
  } catch (err: any) {
    return { success: false, error: err.message || 'Custom order submission failed.' };
  }
}
