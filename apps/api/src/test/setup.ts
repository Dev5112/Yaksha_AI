// Vitest global test setup
// Set all required env vars BEFORE any module imports that call process.exit()
// Must match the field names in src/config/env.ts EXACTLY

process.env.NODE_ENV = "test";
process.env.PORT = "4001";
process.env.MONGODB_URI = "mongodb://localhost:27017/yaksha_test";

// JWT (field names from env.ts)
process.env.JWT_ACCESS_SECRET = "test-jwt-access-secret-minimum-32chars!!";
process.env.JWT_REFRESH_SECRET = "test-refresh-secret-minimum-32chars!!!!";
process.env.JWT_ACCESS_EXPIRES_IN = "15m";
process.env.JWT_REFRESH_EXPIRES_IN = "7d";

// AI keys (required by env.ts schema)
process.env.ANTHROPIC_API_KEY = "test-anthropic-api-key";
process.env.OPENAI_API_KEY = "test-openai-api-key";

// Optional
process.env.FRONTEND_URL = "http://localhost:5173";
process.env.REDIS_URL = "";
process.env.EMAIL_PROVIDER = "console";
