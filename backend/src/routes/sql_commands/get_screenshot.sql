SELECT 
    s.id,
    s.video_id,
    s.name
FROM screenshots s
WHERE s.case_id = $1