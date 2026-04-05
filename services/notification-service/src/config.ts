import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: Number(process.env.PORT) || 3007,
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/notification_db",
};
