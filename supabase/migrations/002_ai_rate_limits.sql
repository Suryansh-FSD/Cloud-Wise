-- Durable per-user AI rate limiting across serverless instances
CREATE TABLE IF NOT EXISTS cloudwise.ai_rate_limits (
  user_id uuid NOT NULL,
  window_start timestamptz NOT NULL,
  request_count integer NOT NULL DEFAULT 1,
  PRIMARY KEY (user_id, window_start)
);

CREATE INDEX IF NOT EXISTS ai_rate_limits_window_idx
  ON cloudwise.ai_rate_limits (window_start);

-- Ensure browser Data API roles cannot read or mutate server rate limits
REVOKE ALL ON cloudwise.ai_rate_limits FROM anon, authenticated;
