import { createAdminClient } from '@/lib/supabase/admin';

interface RateLimitResult {
  success: boolean;
  count: number;
  resetAt: Date;
}

/**
 * Validates a rate limit key against an allowable limit and window duration.
 * Uses the database-backed pgpgsql increment_rate_limit function.
 * 
 * @param key Unique identifier (e.g. action + IP + optional user/email identifier)
 * @param limit Maximum number of requests allowed in the window
 * @param windowSeconds Window duration in seconds
 */
export async function rateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const adminDb = createAdminClient();

  try {
    // Call the postgres function to atomically increment and check rate limits
    const { data, error } = await adminDb.rpc('increment_rate_limit', {
      p_key: key,
      p_window_seconds: windowSeconds,
    });

    if (error) {
      console.error('⚠️ Rate limiting RPC error:', error.message);
      // In case of a database issue, fail-safe to let the user proceed
      return { success: true, count: 1, resetAt: new Date() };
    }

    // RPC returns: table (count INTEGER, reset_at TIMESTAMPTZ)
    // Supabase JS returns array of rows or single object
    const resultRow = Array.isArray(data) ? data[0] : data;
    const count = resultRow?.count ?? 1;
    const resetAt = resultRow?.reset_at ? new Date(resultRow.reset_at) : new Date();

    return {
      success: count <= limit,
      count,
      resetAt,
    };
  } catch (err) {
    console.error('⚠️ Rate limiting exception:', err);
    // Fail-safe to let the user proceed
    return { success: true, count: 1, resetAt: new Date() };
  }
}
