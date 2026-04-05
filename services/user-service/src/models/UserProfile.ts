import mongoose, { Schema, Document } from "mongoose";

export interface IUserProfile extends Document {
  userId: string;
  name: string;
  phone?: string;
  avatarUrl?: string;
  preferences: {
    cities: string[];
    budgetMin?: number;
    budgetMax?: number;
    propertyTypes: string[];
  };
  savedPropertyIds: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const UserProfileSchema = new Schema<IUserProfile>(
  {
    userId: { type: String, required: true, unique: true, index: true },
    name: { type: String, default: "" },
    phone: { type: String },
    avatarUrl: { type: String },
    preferences: {
      cities: { type: [String], default: [] },
      budgetMin: { type: Number },
      budgetMax: { type: Number },
      propertyTypes: { type: [String], default: [] },
    },
    savedPropertyIds: [{ type: Schema.Types.ObjectId }],
  },
  { timestamps: true }
);

export const UserProfile = mongoose.model<IUserProfile>("UserProfile", UserProfileSchema);
