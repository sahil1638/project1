'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { z } from 'zod';

const statusSchema = z.enum(['draft', 'placed', 'processing', 'dispatched', 'delivered', 'cancelled']);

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

  return { supabase, user, profile };
}

/**
 * Approve order action: Transitions order status from 'draft' to 'placed'.
 */
export async function approveOrderAction(orderId: string, note?: string) {
  try {
    const { user } = await verifyInternalUser();
    const adminClient = createAdminClient();

    // 1. Fetch current order status
    const { data: order, error: orderError } = await adminClient
      .from('orders')
      .select('status, customer_id, order_type')
      .eq('id', orderId)
      .single();

    if (orderError || !order) {
      return { success: false, error: 'Order not found.' };
    }

    if (order.status !== 'draft') {
      return { success: false, error: 'Only draft orders can be approved.' };
    }

    // 2. Insert manual status history record with custom note (to preempt trigger)
    const { error: historyError } = await adminClient
      .from('order_status_history')
      .insert({
        order_id: orderId,
        status: 'placed',
        changed_by: user.id,
        note: note?.trim() || 'Order approved and confirmed.',
      });

    if (historyError) {
      return { success: false, error: historyError.message };
    }

    // 3. Update order status
    const { error: updateError } = await adminClient
      .from('orders')
      .update({ status: 'placed', updated_at: new Date().toISOString() })
      .eq('id', orderId);

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    // 4. Send customer notification
    const { error: notificationError } = await adminClient
      .from('notifications')
      .insert({
        user_id: order.customer_id,
        type: 'order_status_change',
        title: 'Order Approved',
        message: `Your ${order.order_type} order request #${orderId.substring(0, 8).toUpperCase()} has been approved and is placed.`,
        reference_id: orderId,
      });

    if (notificationError) {
      return { success: false, error: notificationError.message };
    }

    revalidatePath('/admin/orders');
    revalidatePath('/admin/orders/' + orderId);
    revalidatePath('/customer/orders');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to approve order.' };
  }
}

/**
 * Progresses order status through lifecycle and logs notes.
 */
export async function updateOrderStatusAction(orderId: string, status: string, note?: string) {
  try {
    const { user } = await verifyInternalUser();
    const adminClient = createAdminClient();
    const validatedStatus = statusSchema.parse(status);

    // 1. Fetch current order
    const { data: order, error: orderError } = await adminClient
      .from('orders')
      .select('status, customer_id, order_type')
      .eq('id', orderId)
      .single();

    if (orderError || !order) {
      return { success: false, error: 'Order not found.' };
    }

    if (order.status === 'cancelled') {
      return { success: false, error: 'Cannot update status of a cancelled order.' };
    }

    if (order.status === 'delivered') {
      return { success: false, error: 'Cannot update status of a delivered order.' };
    }

    // 2. Insert history record with custom note (preempting trigger)
    const { error: historyError } = await adminClient
      .from('order_status_history')
      .insert({
        order_id: orderId,
        status: validatedStatus,
        changed_by: user.id,
        note: note?.trim() || `Status updated to ${validatedStatus}.`,
      });

    if (historyError) {
      return { success: false, error: historyError.message };
    }

    // 3. Update order status
    const { error: updateError } = await adminClient
      .from('orders')
      .update({ status: validatedStatus, updated_at: new Date().toISOString() })
      .eq('id', orderId);

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    // 4. Send customer notification
    const statusLabels: Record<string, string> = {
      processing: 'Processing (Manufacturing)',
      dispatched: 'Dispatched (In Transit)',
      delivered: 'Delivered (Completed)',
    };

    const { error: notificationError } = await adminClient
      .from('notifications')
      .insert({
        user_id: order.customer_id,
        type: 'order_status_change',
        title: `Order Status: ${statusLabels[validatedStatus] || validatedStatus}`,
        message: `Your order #${orderId.substring(0, 8).toUpperCase()} status has changed to ${validatedStatus}. ${note?.trim() ? `Note: ${note}` : ''}`,
        reference_id: orderId,
      });

    if (notificationError) {
      return { success: false, error: notificationError.message };
    }

    revalidatePath('/admin/orders');
    revalidatePath('/admin/orders/' + orderId);
    revalidatePath('/customer/orders');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to update order status.' };
  }
}

/**
 * Cancels an order. (Admin only)
 */
export async function cancelOrderAction(orderId: string, note: string) {
  try {
    const { user, profile } = await verifyInternalUser();
    const adminClient = createAdminClient();

    if (profile.user_type !== 'admin') {
      return { success: false, error: 'Forbidden: Only admins can cancel orders.' };
    }

    if (!note.trim()) {
      return { success: false, error: 'A cancellation reason is required.' };
    }

    // 1. Fetch current order
    const { data: order, error: orderError } = await adminClient
      .from('orders')
      .select('status, customer_id')
      .eq('id', orderId)
      .single();

    if (orderError || !order) {
      return { success: false, error: 'Order not found.' };
    }

    if (order.status === 'cancelled') {
      return { success: false, error: 'Order is already cancelled.' };
    }

    // 2. Insert history record with cancellation reason (preempting trigger)
    const { error: historyError } = await adminClient
      .from('order_status_history')
      .insert({
        order_id: orderId,
        status: 'cancelled',
        changed_by: user.id,
        note: note.trim(),
      });

    if (historyError) {
      return { success: false, error: historyError.message };
    }

    // 3. Update order status to 'cancelled'
    const { error: updateError } = await adminClient
      .from('orders')
      .update({ status: 'cancelled', updated_at: new Date().toISOString() })
      .eq('id', orderId);

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    // 4. Send customer notification
    const { error: notificationError } = await adminClient
      .from('notifications')
      .insert({
        user_id: order.customer_id,
        type: 'order_status_change',
        title: 'Order Cancelled',
        message: `Your order #${orderId.substring(0, 8).toUpperCase()} has been cancelled. Reason: "${note.trim()}"`,
        reference_id: orderId,
      });

    if (notificationError) {
      return { success: false, error: notificationError.message };
    }

    revalidatePath('/admin/orders');
    revalidatePath('/admin/orders/' + orderId);
    revalidatePath('/customer/orders');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to cancel order.' };
  }
}
