DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'linkatletas_backup_reader') THEN
    GRANT SELECT ON public.privacy_media_cleanup TO linkatletas_backup_reader;
  END IF;
END
$$;
