SELECT
    n.id,
    n.entry,
    n.date_time,
    n.screenshot_id
FROM notes n
WHERE n.case_id = $1
ORDER BY n.date_time ASC