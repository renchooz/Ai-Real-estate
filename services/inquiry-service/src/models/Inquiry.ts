import mongoose, { Schema, Document } from "mongoose";

export type InquiryStatus = "open" | "closed" | "scheduled";

export interface IInquiry extends Document {
  propertyId: mongoose.Types.ObjectId;
  fromUserId: string;
  toOwnerId: string;
  message: string;
  visitAt?: Date;
  status: InquiryStatus;
  createdAt: Date;
  updatedAt: Date;
}

const InquirySchema = new Schema<IInquiry>(
  {
    propertyId: { type: Schema.Types.ObjectId, required: true, index: true },
    fromUserId: { type: String, required: true, index: true },
    toOwnerId: { type: String, required: true, index: true },
    message: { type: String, required: true },
    visitAt: { type: Date },
    status: { type: String, enum: ["open", "closed", "scheduled"], default: "open" },
  },
  { timestamps: true }
);

export const Inquiry = mongoose.model<IInquiry>("Inquiry", InquirySchema);
