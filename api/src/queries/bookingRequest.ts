export const createPublic = `SELECT app.booking_request_create_public($1, $2, $3, $4) AS data`;
export const getAll = `SELECT app.booking_request_get_all() AS data`;
export const getByFields = `SELECT app.booking_request_get_by_fields($1) AS data`;
export const upsert = `SELECT app.booking_request_upsert($1, $2, $3, $4) AS data`; // $1 = id
export const remove = `SELECT app.booking_request_delete_by_id($1) AS data`;
