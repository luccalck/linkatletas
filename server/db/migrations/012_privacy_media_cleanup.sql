CREATE TABLE privacy_media_cleanup (
  object_key TEXT PRIMARY KEY,
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  request_id UUID REFERENCES privacy_requests(id),
  attempts INTEGER NOT NULL DEFAULT 0,
  next_attempt_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX privacy_media_cleanup_due ON privacy_media_cleanup(next_attempt_at);
CREATE INDEX privacy_media_cleanup_owner ON privacy_media_cleanup(owner_id);
CREATE INDEX privacy_media_cleanup_request ON privacy_media_cleanup(request_id);

ALTER TABLE media ADD COLUMN encrypted_alternative TEXT;
ALTER TABLE media ADD COLUMN encrypted_captions TEXT;
