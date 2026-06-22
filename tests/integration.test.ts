import { describe, beforeAll, afterAll, it, expect } from 'vitest';
import { createAdminClient } from '@/lib/supabase/admin';
import { rateLimit } from '@/lib/rate-limit';

describe('B2B Operations Integration Tests', () => {
  const adminDb = createAdminClient();

  // Test identifiers
  const uniqueId = Date.now();
  const customerEmail = `integration_cust_${uniqueId}@labelb2b.com`;
  const testPass = 'IntegrationPass123!';
  let customerId: string;

  beforeAll(async () => {
    // Set up a test customer
    const { data, error } = await adminDb.auth.admin.createUser({
      email: customerEmail,
      password: testPass,
      email_confirm: true,
    });
    if (error || !data.user) {
      throw error || new Error('Auth signup failed in integration tests setup.');
    }
    customerId = data.user.id;

    // Create profile
    await adminDb.from('profiles').insert({
      id: customerId,
      email: customerEmail,
      user_type: 'customer',
      status: 'request', // starts as pending approval
      name: 'Integration Customer',
      mobile_number: '9876543210',
      company_name: 'Integration Co',
      gst_number: '27AAAAA1111A1Z1',
    });
  });

  afterAll(async () => {
    // Clean up test customer
    if (customerId) {
      // Delete orders first (cascade takes care of items)
      await adminDb.from('orders').delete().eq('customer_id', customerId);
      await adminDb.from('profiles').delete().eq('id', customerId);
      await adminDb.auth.admin.deleteUser(customerId);
    }
  });

  // 1. Customer Onboarding Lifecycle
  describe('Onboarding Lifecycle', () => {
    it('starts with request status and changes to approved', async () => {
      // 1. Check initially pending
      const { data: p1 } = await adminDb
        .from('profiles')
        .select('status')
        .eq('id', customerId)
        .single();
      
      expect(p1?.status).toBe('request');

      // 2. Transition to approved
      const { error: updateError } = await adminDb
        .from('profiles')
        .update({ status: 'approved' })
        .eq('id', customerId);

      expect(updateError).toBeNull();

      const { data: p2 } = await adminDb
        .from('profiles')
        .select('status')
        .eq('id', customerId)
        .single();

      expect(p2?.status).toBe('approved');
    });
  });

  // 2. Ordering Lifecycle & History triggers
  describe('Order Processing and Status History Logs', () => {
    it('creates an order in Draft and records timeline logs upon transitions', async () => {
      // 1. Create order
      const { data: order, error: orderError } = await adminDb
        .from('orders')
        .insert({
          customer_id: customerId,
          order_type: 'fixed',
          status: 'draft',
          notes: 'Test integration order note',
        })
        .select()
        .single();

      expect(orderError).toBeNull();
      expect(order.status).toBe('draft');

      const orderId = order.id;

      // 2. Transition status: Draft -> Placed
      // Note: order history is logged by database triggers
      const { error: transitionError } = await adminDb
        .from('orders')
        .update({ status: 'placed' })
        .eq('id', orderId);

      expect(transitionError).toBeNull();

      // 3. Verify status history log was automatically written by trigger
      const { data: history, error: historyError } = await adminDb
        .from('order_status_history')
        .select('*')
        .eq('order_id', orderId)
        .order('changed_at', { ascending: true });

      expect(historyError).toBeNull();
      expect(history).not.toBeNull();
      expect(history?.length).toBeGreaterThanOrEqual(1);
    });
  });

  // 3. Rate Limiter utility tests
  describe('Rate Limiting Utility', () => {
    it('enforces limits and handles resets', async () => {
      const testKey = `test_limit_key_${uniqueId}`;

      // Call 1
      const r1 = await rateLimit(testKey, 2, 10);
      expect(r1.success).toBe(true);
      expect(r1.count).toBe(1);

      // Call 2
      const r2 = await rateLimit(testKey, 2, 10);
      expect(r2.success).toBe(true);
      expect(r2.count).toBe(2);

      // Call 3 (Exceeds limit)
      const r3 = await rateLimit(testKey, 2, 10);
      expect(r3.success).toBe(false);
      expect(r3.count).toBe(3);
    });
  });
});
