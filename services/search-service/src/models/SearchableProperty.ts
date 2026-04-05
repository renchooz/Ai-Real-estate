import mongoose, { Schema, Document } from "mongoose";

export interface ISearchableProperty extends Document {
  propertyId: mongoose.Types.ObjectId;
  ownerId: string;
  title: string;
  description: string;
  price: number;
  listingType: "sale" | "rent";
  city: string;
  address: string;
  bedrooms: number;
  bathrooms: number;
  areaSqft: number;
  images: string[];
  status: string;
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SearchablePropertySchema = new Schema<ISearchableProperty>(
  {
    propertyId: { type: Schema.Types.ObjectId, required: true, unique: true, index: true },
    ownerId: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true },
    listingType: { type: String, enum: ["sale", "rent"], required: true },
    city: { type: String, required: true, index: true },
    address: { type: String, required: true },
    bedrooms: { type: Number, required: true },
    bathrooms: { type: Number, required: true },
    areaSqft: { type: Number, required: true },
    images: { type: [String], default: [] },
    status: { type: String, default: "active", index: true },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

SearchablePropertySchema.index({ title: "text", description: "text", city: "text", address: "text" });

export const SearchableProperty = mongoose.model<ISearchableProperty>(
  "SearchableProperty",
  SearchablePropertySchema
);
