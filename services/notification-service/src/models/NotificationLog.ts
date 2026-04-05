import mongoose, { Schema, Document } from "mongoose";

export interface INotificationLog extends Document {
  to: string;
  subject: string;
  body: string;
  channel: string;
  createdAt: Date;
}

const NotificationLogSchema = new Schema<INotificationLog>(
  {
    to: { type: String, required: true },
    subject: { type: String, required: true },
    body: { type: String, required: true },
    channel: { type: String, default: "email" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const NotificationLog = mongoose.model<INotificationLog>("NotificationLog", NotificationLogSchema);
