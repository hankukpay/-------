BEGIN;

UPDATE doctor_profile_new
SET created_at = now()
WHERE created_at IS NULL;

TRUNCATE doctor_profile;

INSERT INTO doctor_profile
SELECT *
FROM doctor_profile_new;

COMMIT;
-- ROLLBACK;

DROP TABLE doctor_profile_new;


