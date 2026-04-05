export interface User {
  id: string;
  email: string;
  role: "user" | "admin";
}

export interface Property {
  _id: string;
  ownerId?: string;
  title: string;
  description: string;
  price: number;
  listingType: "sale" | "rent";
  city: string;
  address: string;
  location: { lat: number; lng: number };
  bedrooms: number;
  bathrooms: number;
  areaSqft: number;
  images: string[];
  status: string;
  featured?: boolean;
  propertyId?: string;
  createdAt?: string;
}

export interface UserProfile {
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
  savedPropertyIds: string[];
}
