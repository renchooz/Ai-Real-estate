import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: Number(process.env.PORT) || 3005,
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/inquiry_db",
  jwtSecret: process.env.JWT_SECRET || "dev-secret-change-in-production",
  notificationServiceUrl: process.env.NOTIFICATION_SERVICE_URL || "http://127.0.0.1:3007",
  internalServiceKey: process.env.INTERNAL_SERVICE_KEY || "internal-dev-key",
};
