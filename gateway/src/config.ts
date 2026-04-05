import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: Number(process.env.PORT) || 3000,
  services: {
    auth: process.env.AUTH_SERVICE_URL || "http://127.0.0.1:3001",
    user: process.env.USER_SERVICE_URL || "http://127.0.0.1:3002",
    property: process.env.PROPERTY_SERVICE_URL || "http://127.0.0.1:3003",
    search: process.env.SEARCH_SERVICE_URL || "http://127.0.0.1:3004",
    inquiry: process.env.INQUIRY_SERVICE_URL || "http://127.0.0.1:3005",
    ai: process.env.AI_SERVICE_URL || "http://127.0.0.1:3006",
    notification: process.env.NOTIFICATION_SERVICE_URL || "http://127.0.0.1:3007",
    admin: process.env.ADMIN_SERVICE_URL || "http://127.0.0.1:3008",
  },
};
