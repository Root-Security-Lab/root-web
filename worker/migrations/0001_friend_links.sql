-- No names, email addresses, IPs, URLs, form data, or provider responses.
CREATE TABLE applications (
  id TEXT PRIMARY KEY,
  request_hash TEXT UNIQUE NOT NULL,
  payload_hash TEXT UNIQUE NOT NULL,
  created_at INTEGER NOT NULL,
  lease TEXT NOT NULL,
  lease_until INTEGER NOT NULL,
  accepted INTEGER NOT NULL DEFAULT 0 CHECK (accepted IN (0, 1))
);
CREATE INDEX applications_expiry ON applications(created_at);

CREATE TABLE rate_limits (
  bucket TEXT PRIMARY KEY,
  hits INTEGER NOT NULL,
  resets_at INTEGER NOT NULL
);
CREATE INDEX rate_limits_expiry ON rate_limits(resets_at);
