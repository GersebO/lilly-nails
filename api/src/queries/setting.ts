export const getPublic = `SELECT app.setting_get_public() AS data`;
export const getAll = `SELECT app.setting_get_all() AS data`;
export const upsert = `SELECT app.setting_upsert($1, $2, $3, $4) AS data`; // $1 = id (nullable)
