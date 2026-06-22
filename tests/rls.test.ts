import { describe, beforeAll, afterAll, it, expect } from 'vitest';
import { createClient } from '@supabase/supabase-js';
import { createAdminClient } from '@/lib/supabase/admin';
import { getSupabaseKeys } from '@/lib/env';

const { url: supabaseUrl, anonKey } = getSupabaseKeys();

// Helper to create an authenticated user client
async function createAuthClient(email: string, pass: string) {
  const client = createClient(supabaseUrl, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const { data, error } = await client.auth.signInWithPassword({
    email,
    password: pass,
  });

  if (error || !data.session) {
    throw new Error(`Failed to sign in test user ${email}: ${error?.message}`);
  }

  return client;
}

describe('Supabase Row-Level Security (RLS) Policies', () => {
  const adminDb = createAdminClient();

  // Test credentials
  const testPass = 'TestPass123!';
  const customerEmail = `test_cust_${Date.now()}@labelb2b.com`;
  const customer2Email = `test_cust2_${Date.now()}@labelb2b.com`;
  const salespersonEmail = `test_sales_${Date.now()}@labelb2b.com`;
  const disabledEmail = `test_disabled_${Date.now()}@labelb2b.com`;

  let customerId: string;
  let customer2Id: string;
  let salespersonId: string;
  let disabledId: string;

  let customerClient: any;
  let customer2Client: any;
  let salespersonClient: any;
  let disabledClient: any;

  beforeAll(async () => {
    // 1. Create Auth accounts using admin client
    const { data: c1, error: e1 } = await adminDb.auth.admin.createUser({
      email: customerEmail,
      password: testPass,
      email_confirm: true,
    });
    if (e1 || !c1.user) throw e1 || new Error('c1 creation failed');
    customerId = c1.user.id;

    const { data: c2, error: e2 } = await adminDb.auth.admin.createUser({
      email: customer2Email,
      password: testPass,
      email_confirm: true,
    });
    if (e2 || !c2.user) throw e2 || new Error('c2 creation failed');
    customer2Id = c2.user.id;

    const { data: s1, error: e3 } = await adminDb.auth.admin.createUser({
      email: salespersonEmail,
      password: testPass,
      email_confirm: true,
    });
    if (e3 || !s1.user) throw e3 || new Error('s1 creation failed');
    salespersonId = s1.user.id;

    const { data: d1, error: e4 } = await adminDb.auth.admin.createUser({
      email: disabledEmail,
      password: testPass,
      email_confirm: true,
    });
    if (e4 || !d1.user) throw e4 || new Error('d1 creation failed');
    disabledId = d1.user.id;

    // 2. Insert Profile rows for each user
    await adminDb.from('profiles').insert([
      { id: customerId, email: customerEmail, user_type: 'customer', status: 'approved', name: 'Test Customer', mobile_number: '1234567890', company_name: 'Cust1 Corp', gst_number: '27AAAAA1111A1Z1' },
      { id: customer2Id, email: customer2Email, user_type: 'customer', status: 'approved', name: 'Test Customer 2', mobile_number: '1234567891', company_name: 'Cust2 Corp', gst_number: '27BBBBB1111B1Z2' },
      { id: salespersonId, email: salespersonEmail, user_type: 'salesperson', status: 'approved', name: 'Test Sales', mobile_number: '1234567892' },
      { id: disabledId, email: disabledEmail, user_type: 'customer', status: 'disabled', name: 'Disabled Customer', mobile_number: '1234567893', company_name: 'Disabled Corp', gst_number: '27CCCCC1111C1Z3' },
    ]);

    // 3. Create Auth clients
    customerClient = await createAuthClient(customerEmail, testPass);
    customer2Client = await createAuthClient(customer2Email, testPass);
    salespersonClient = await createAuthClient(salespersonEmail, testPass);
    disabledClient = await createAuthClient(disabledEmail, testPass);
  });

  afterAll(async () => {
    // Cleanup profiles & auth users
    if (customerId) {
      await adminDb.from('profiles').delete().eq('id', customerId);
      await adminDb.auth.admin.deleteUser(customerId);
    }
    if (customer2Id) {
      await adminDb.from('profiles').delete().eq('id', customer2Id);
      await adminDb.auth.admin.deleteUser(customer2Id);
    }
    if (salespersonId) {
      await adminDb.from('profiles').delete().eq('id', salespersonId);
      await adminDb.auth.admin.deleteUser(salespersonId);
    }
    if (disabledId) {
      await adminDb.from('profiles').delete().eq('id', disabledId);
      await adminDb.auth.admin.deleteUser(disabledId);
    }
  });

  // --- Profiles Table RLS ---
  describe('profiles table RLS', () => {
    it('allows a customer to read their own profile', async () => {
      const { data, error } = await customerClient
        .from('profiles')
        .select('name')
        .eq('id', customerId)
        .single();
      
      expect(error).toBeNull();
      expect(data?.name).toBe('Test Customer');
    });

    it('denies a customer from reading other profiles', async () => {
      const { data } = await customerClient
        .from('profiles')
        .select('name')
        .eq('id', customer2Id);

      expect(data).toHaveLength(0);
    });

    it('denies a customer from updating their own profile (Strictly Read-Only lockdown)', async () => {
      const { data } = await customerClient
        .from('profiles')
        .update({ name: 'Hacked Name' })
        .eq('id', customerId)
        .select();

      expect(data === null || data.length === 0).toBe(true);

      // Verify that the record was not actually updated in the database
      const { data: verifyData } = await adminDb
        .from('profiles')
        .select('name')
        .eq('id', customerId)
        .single();

      expect(verifyData?.name).toBe('Test Customer');
    });

    it('allows salesperson to read any customer profile', async () => {
      const { data, error } = await salespersonClient
        .from('profiles')
        .select('name')
        .eq('id', customerId)
        .single();

      expect(error).toBeNull();
      expect(data?.name).toBe('Test Customer');
    });
  });

  // --- Stock Table RLS ---
  describe('stock table RLS', () => {
    it('completely denies customer role from reading stock table', async () => {
      const { data } = await customerClient
        .from('stock')
        .select('*');

      // Should return an empty array or throw error under RLS
      expect(data === null || data.length === 0).toBe(true);
    });

    it('allows salesperson to read stock levels', async () => {
      const { error } = await salespersonClient
        .from('stock')
        .select('*');

      expect(error).toBeNull();
    });
  });

  // --- Cart Items RLS ---
  describe('cart_items table RLS', () => {
    it('allows customer to view and manage their own cart', async () => {
      // Get an active product to test cart addition
      const { data: products } = await customerClient.from('products').select('id').limit(1);
      if (!products || products.length === 0) return; // Skip if no products seeded

      const productId = products[0].id;

      // Add to cart
      const { error: insertError } = await customerClient
        .from('cart_items')
        .insert({ customer_id: customerId, product_id: productId, boxes_required: 2 });
      
      expect(insertError).toBeNull();

      // Read cart
      const { data: cartData, error: readError } = await customerClient
        .from('cart_items')
        .select('*');
      
      expect(readError).toBeNull();
      expect(cartData).toHaveLength(1);
      expect(cartData[0].product_id).toBe(productId);

      // Clean up cart item
      await customerClient.from('cart_items').delete().eq('customer_id', customerId);
    });

    it('denies customer from accessing other customer cart items', async () => {
      const { data: products } = await customerClient.from('products').select('id').limit(1);
      if (!products || products.length === 0) return;

      const productId = products[0].id;

      // C1 inserts an item
      await adminDb.from('cart_items').insert({ customer_id: customerId, product_id: productId, boxes_required: 2 });

      // C2 attempts to read C1's cart item
      const { data: c2Read } = await customer2Client
        .from('cart_items')
        .select('*')
        .eq('customer_id', customerId);

      expect(c2Read).toHaveLength(0);

      // C2 attempts to insert a cart item on behalf of C1
      const { error: hijackError } = await customer2Client
        .from('cart_items')
        .insert({ customer_id: customerId, product_id: productId, boxes_required: 3 });
      
      expect(hijackError).not.toBeNull();

      // Clean up
      await adminDb.from('cart_items').delete().eq('customer_id', customerId);
    });
  });

  // --- Disabled Account State ---
  describe('disabled account checks', () => {
    it('denies any select queries from a disabled customer profile', async () => {
      const { data } = await disabledClient
        .from('products')
        .select('*');

      expect(data === null || data.length === 0).toBe(true);
    });
  });
});
