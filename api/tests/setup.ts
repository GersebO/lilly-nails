// Entorno fijo de pruebas: dotenv no pisa variables ya definidas, así api/.env
// (la base publicada) nunca se usa desde las pruebas.
process.env.NODE_ENV = "test";
process.env.DB_HOST = "127.0.0.1";
process.env.DB_PORT = "5436"; // base desechable; las pruebas con BD real requieren TEST_DB=1
process.env.DB_NAME = "lilly_test";
process.env.DB_USER = "lilly_test";
process.env.DB_PASSWORD = "test-password";
process.env.DB_SSL = "false";
process.env.TRUST_PROXY = "1";
process.env.CORS_ALLOWED_ORIGINS = "http://localhost:3030";
process.env.RATE_LIMIT_WINDOW_MS = "900000";
process.env.RATE_LIMIT_MAX_REQUESTS = "1000";
process.env.JWT_ACCESS_SECRET = "test-access-secret-min-32-characters";
process.env.JWT_REFRESH_SECRET = "test-refresh-secret-min-32-characters";
