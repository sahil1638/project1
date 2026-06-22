import { createClient } from '@supabase/supabase-js';
import { getSupabaseKeys } from '@/lib/env';

export function createAdminClient() {
  const { url, serviceRoleKey } = getSupabaseKeys();
  if (!serviceRoleKey) {
    throw new Error('❌ Missing SUPABASE_SERVICE_ROLE_KEY environment variable. Administrative actions will fail.');
  }
  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
