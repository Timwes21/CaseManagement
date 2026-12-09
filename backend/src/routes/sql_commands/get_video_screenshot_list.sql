SELECT 
    s.id,
    s.name
FROM screenshots s
WHERE s.video_id = $1