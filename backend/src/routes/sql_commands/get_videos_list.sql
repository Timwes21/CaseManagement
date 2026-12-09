SELECT
    v.id,
    v.filename,
    v.storage_key,
    v.record_time
FROM videos v
WHERE v.case_id = $1
ORDER BY v.record_time ASC