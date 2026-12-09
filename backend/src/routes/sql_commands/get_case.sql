SELECT 
    c.id,
    c.number,
    c.description,
    c.created_at,
    c.status,
    c.case_type
FROM cases c
WHERE id = $1