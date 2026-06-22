import { createBrowserClient } from '@supabase/ssr';
import { getSupabaseKeys } from '@/lib/env';

export function createClient() {
  const { url, anonKey } = getSupabaseKeys();
  return createBrowserClient(url, anonKey);
}
