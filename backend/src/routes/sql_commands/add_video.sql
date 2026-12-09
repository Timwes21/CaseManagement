INSERT INTO videos(
    id,
    case_id,
    filename,
    storage_key,
    record_time
)
VALUES (
    $1, $2, $3, $4, $5
)
