CREATE TABLE IF NOT EXISTS sync_blobs (
  id TEXT PRIMARY KEY,
  payload TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  size INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sync_blobs_updated_at ON sync_blobs (updated_at);
