export const getPublic = `SELECT app.gallery_item_get_public() AS data`;
export const getAll = `SELECT app.gallery_item_get_all() AS data`;
export const upsert = `SELECT app.gallery_item_upsert($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) AS data`; // $1 = id (nullable)
export const getById = `SELECT app.gallery_item_get_by_id($1) AS data`;
export const remove = `SELECT app.gallery_item_delete_by_id($1) AS data`;
