import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: Number(process.env.PORT) || 3006,
  jwtSecret: process.env.JWT_SECRET || "dev-secret-change-in-production",
  openaiApiKey: process.env.OPENAI_API_KEY || "",
  searchServiceUrl: process.env.SEARCH_SERVICE_URL || "http://127.0.0.1:3004",
  userServiceUrl: process.env.USER_SERVICE_URL || "http://127.0.0.1:3002",
  propertyServiceUrl: process.env.PROPERTY_SERVICE_URL || "http://127.0.0.1:3003",
};
