SELECT
    c.id,
    c.number,
    c.status,
    c.created_at,
    c.case_type,
    p.first_name,
    p.last_name
FROM cases c
LEFT JOIN case_participants cp
    ON case_id = c.id
    AND role = 'subject'
LEFT JOIN people p
    ON cp.person_id = p.id
ORDER BY c.created_at DESC
