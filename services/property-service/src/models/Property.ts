import mongoose, { Schema, Document } from "mongoose";

export type ListingType = "sale" | "rent";
export type PropertyStatus = "draft" | "active" | "sold" | "rented";

export interface IProperty extends Document {
  ownerId: string;
  title: string;
  description: string;
  price: number;
  listingType: ListingType;
  city: string;
  address: string;
  location: { lat: number; lng: number };
  bedrooms: number;
  bathrooms: number;
  areaSqft: number;
  images: string[];
  status: PropertyStatus;
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PropertySchema = new Schema<IProperty>(
  {
    ownerId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    listingType: { type: String, enum: ["sale", "rent"], required: true },
    city: { type: String, required: true, index: true },
    address: { type: String, required: true },
    location: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    bedrooms: { type: Number, required: true, min: 0 },
    bathrooms: { type: Number, required: true, min: 0 },
    areaSqft: { type: Number, required: true, min: 0 },
    images: { type: [String], default: [] },
    status: {
      type: String,
      enum: ["draft", "active", "sold", "rented"],
      default: "active",
      index: true,
    },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

PropertySchema.index({ title: "text", description: "text", city: "text" });

export const Property = mongoose.model<IProperty>("Property", PropertySchema);
