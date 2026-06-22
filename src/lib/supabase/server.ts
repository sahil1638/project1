import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { getSupabaseKeys } from '@/lib/env';

export async function createClient() {
  const cookieStore = await cookies();
  const { url, anonKey } = getSupabaseKeys();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch (error) {
          // The `setAll` method can be called from Server Components
          // which cannot set cookies. This catch block prevents the app
          // from crashing, relying on the middleware to refresh/set tokens.
        }
      },
    },
  });
}
