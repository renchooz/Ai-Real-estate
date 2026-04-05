import { Link } from "react-router-dom";
import type { Property } from "@/types";
import { formatPropertyPrice } from "@/lib/formatPropertyPrice";

export function PropertyCard({ property }: { property: Property }) {
  const id = String(property.propertyId || property._id || "");
  const img =
    property.images?.[0] ||
    "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&q=80";

  return (
    <Link
      to={`/properties/${id}`}
      className="group block rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition"
    >
      <div className="aspect-[4/3] overflow-hidden bg-slate-100">
        <img
          src={img}
          alt=""
          className="h-full w-full object-cover group-hover:scale-[1.02] transition duration-300"
        />
      </div>
      <div className="p-4 space-y-1">
        <div className="flex justify-between items-start gap-2">
          <h3 className="font-semibold text-slate-900 line-clamp-1">{property.title}</h3>
          <span className="text-sm font-semibold text-brand-700 whitespace-nowrap">
            {formatPropertyPrice(property)}
          </span>
        </div>
        <p className="text-sm text-slate-500">
          {property.city} · {property.bedrooms} BHK · {property.areaSqft} sqft
        </p>
        <span className="inline-block text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 capitalize">
          {property.listingType}
        </span>
      </div>
    </Link>
  );
}
