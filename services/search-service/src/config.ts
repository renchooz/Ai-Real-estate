import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: Number(process.env.PORT) || 3004,
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/search_db",
  internalKey: process.env.INTERNAL_SEARCH_KEY || "internal-dev-key",
  internalServiceKey: process.env.INTERNAL_SERVICE_KEY || "internal-dev-key",
};
