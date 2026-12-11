SELECT
    TO_CHAR(
    (date_time AT TIME ZONE 'America/New_York')::date,
    'FMDay, FMMonth FMDD, YYYY'
    ) AS date,
    jsonb_agg(notes ORDER BY date_time ASC) as entries
FROM notes
WHERE case_id = $1
GROUP BY date
ORDER BY date DESC
