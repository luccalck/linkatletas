ALTER TABLE consents DROP CONSTRAINT consents_purpose_check;
ALTER TABLE consents ADD CONSTRAINT consents_purpose_check
  CHECK (purpose IN ('performance','health','communications','location'));

ALTER TABLE consents
  ADD COLUMN map_lat NUMERIC(3,1),
  ADD COLUMN map_lon NUMERIC(4,1),
  ADD CONSTRAINT consent_map_point CHECK (
    (map_lat IS NULL AND map_lon IS NULL) OR
    (purpose='location' AND granted AND map_lat IS NOT NULL AND map_lon IS NOT NULL
     AND map_lat BETWEEN -90 AND 90 AND map_lon BETWEEN -180 AND 180)
  );
