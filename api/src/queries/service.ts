export const getPublic = `SELECT app.service_get_public() AS data`;
export const getAll = `SELECT app.service_get_all() AS data`;
export const remove = `SELECT app.service_delete_by_id($1) AS data`;
export const upsert = `SELECT app.service_upsert($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) AS data`; // $1 = id (nullable)
