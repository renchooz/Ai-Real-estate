import axios from "axios";
import { config } from "../config";
import type { IProperty } from "../models/Property";

export async function syncPropertyToSearch(property: IProperty): Promise<void> {
  try {
    await axios.post(
      `${config.searchServiceUrl}/internal/index`,
      {
        propertyId: property.id,
        ownerId: property.ownerId,
        title: property.title,
        description: property.description,
        price: property.price,
        listingType: property.listingType,
        city: property.city,
        address: property.address,
        bedrooms: property.bedrooms,
        bathrooms: property.bathrooms,
        areaSqft: property.areaSqft,
        images: property.images,
        status: property.status,
        featured: property.featured,
      },
      {
        headers: { "x-internal-key": config.internalSearchKey },
        timeout: 5000,
      }
    );
  } catch (e) {
    console.warn("search sync failed (non-fatal):", (e as Error).message);
  }
}

export async function removePropertyFromSearch(propertyId: string): Promise<void> {
  try {
    await axios.delete(`${config.searchServiceUrl}/internal/index/${propertyId}`, {
      headers: { "x-internal-key": config.internalSearchKey },
      timeout: 5000,
    });
  } catch (e) {
    console.warn("search remove failed (non-fatal):", (e as Error).message);
  }
}
