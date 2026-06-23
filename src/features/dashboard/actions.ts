'use server';

import { createClient } from '@/lib/supabase/server';

export interface DashboardMetrics {
  pendingCustomersCount: number;
  activeCustomersCount: number;
  ordersCount: number;
  orderStatuses: {
    draft: number;
    placed: number;
    processing: number;
    dispatched: number;
    delivered: number;
    cancelled: number;
  };
  lowStockCount: number;
}

/**
 * Verifies internal user permission and returns database client.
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
    throw new Error('Forbidden: Internal access only');
  }

  return supabase;
}

/**
 * Retrieves dashboard statistics aggregated from master tables.
 */
export async function getDashboardMetricsAction(): Promise<DashboardMetrics> {
  const supabase = await verifyInternalUser();

  // 1. Pending Customer Approvals
  const { count: pendingCustomersCount, error: err1 } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('user_type', 'customer')
    .eq('status', 'request');

  if (err1) console.error('Error fetching pending customers:', err1.message);

  // 2. Approved Customers
  const { count: activeCustomersCount, error: err2 } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('user_type', 'customer')
    .eq('status', 'approved');

  if (err2) console.error('Error fetching active customers:', err2.message);

  // 3. Orders status aggregation
  const { data: ordersData, error: err3 } = await supabase
    .from('orders')
    .select('status');

  if (err3) console.error('Error fetching orders count:', err3.message);

  const orderStatuses = {
    draft: 0,
    placed: 0,
    processing: 0,
    dispatched: 0,
    delivered: 0,
    cancelled: 0,
  };

  ordersData?.forEach((order) => {
    const status = order.status as keyof typeof orderStatuses;
    if (status in orderStatuses) {
      orderStatuses[status]++;
    }
  });

  // 4. Low stock products (less than 10 boxes derived)
  const { data: productsData, error: err4 } = await supabase
    .from('products')
    .select(`
      id,
      rolls_per_box,
      stock (
        roll_count
      )
    `)
    .eq('is_active', true);

  if (err4) console.error('Error fetching stock for metrics:', err4.message);

  let lowStockCount = 0;
  productsData?.forEach((product: any) => {
    const rollCount = product.stock?.roll_count ?? 0;
    const derivedBoxes = rollCount / product.rolls_per_box;
    if (derivedBoxes < 10) {
      lowStockCount++;
    }
  });

  return {
    pendingCustomersCount: pendingCustomersCount ?? 0,
    activeCustomersCount: activeCustomersCount ?? 0,
    ordersCount: ordersData?.length ?? 0,
    orderStatuses,
    lowStockCount,
  };
}
