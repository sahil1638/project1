-- Migration: Database-backed rate limiting
CREATE TABLE rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 1,
  reset_at TIMESTAMPTZ NOT NULL
);

-- Enable Row-Level Security
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;

-- No public policies means ONLY service_role (admin) bypasses RLS to read/write rate_limits directly.

-- Create PL/pgSQL function to atomically cleanup expired limits and increment/track requests
CREATE OR REPLACE FUNCTION increment_rate_limit(
  p_key TEXT,
  p_window_seconds INTEGER
)
RETURNS TABLE (count INTEGER, reset_at TIMESTAMPTZ) AS $$
DECLARE
  v_now TIMESTAMPTZ := NOW();
  v_reset TIMESTAMPTZ := v_now + (p_window_seconds || ' seconds')::INTERVAL;
  v_count INTEGER;
  v_reset_at TIMESTAMPTZ;
BEGIN
  -- Cleanup expired rate limits first
  DELETE FROM rate_limits WHERE rate_limits.reset_at < v_now;

  -- Insert new rate limit record or increment existing one
  INSERT INTO rate_limits (key, count, reset_at)
  VALUES (p_key, 1, v_reset)
  ON CONFLICT (key)
  DO UPDATE SET count = rate_limits.count + 1
  RETURNING rate_limits.count, rate_limits.reset_at INTO v_count, v_reset_at;

  RETURN QUERY SELECT v_count, v_reset_at;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
