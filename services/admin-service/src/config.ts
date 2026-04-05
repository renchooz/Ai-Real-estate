import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: Number(process.env.PORT) || 3008,
  jwtSecret: process.env.JWT_SECRET || "dev-secret-change-in-production",
  internalKey: process.env.INTERNAL_SERVICE_KEY || "internal-dev-key",
  authUrl: process.env.AUTH_SERVICE_URL || "http://127.0.0.1:3001",
  userUrl: process.env.USER_SERVICE_URL || "http://127.0.0.1:3002",
  propertyUrl: process.env.PROPERTY_SERVICE_URL || "http://127.0.0.1:3003",
  searchUrl: process.env.SEARCH_SERVICE_URL || "http://127.0.0.1:3004",
  inquiryUrl: process.env.INQUIRY_SERVICE_URL || "http://127.0.0.1:3005",
};
