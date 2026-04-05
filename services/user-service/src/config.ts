import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: Number(process.env.PORT) || 3002,
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/user_db",
  jwtSecret: process.env.JWT_SECRET || "dev-secret-change-in-production",
  internalServiceKey: process.env.INTERNAL_SERVICE_KEY || "internal-dev-key",
};
