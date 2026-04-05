import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: Number(process.env.PORT) || 3003,
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/property_db",
  jwtSecret: process.env.JWT_SECRET || "dev-secret-change-in-production",
  searchServiceUrl: process.env.SEARCH_SERVICE_URL || "http://127.0.0.1:3004",
  internalSearchKey: process.env.INTERNAL_SEARCH_KEY || "internal-dev-key",
  internalServiceKey: process.env.INTERNAL_SERVICE_KEY || "internal-dev-key",
};
