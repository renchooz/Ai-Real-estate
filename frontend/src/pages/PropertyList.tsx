import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "@/api/client";
import { PropertyCard } from "@/components/PropertyCard";
import type { Property } from "@/types";

export function PropertyList() {
  const [params] = useSearchParams();
  const [items, setItems] = useState<Property[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const q = params.get("q") || "";
  const city = params.get("city") || "";
  const listingType = params.get("listingType") || "";
  const minPrice = params.get("minPrice") || "";
  const maxPrice = params.get("maxPrice") || "";

  useEffect(() => {
    setLoading(true);
    const sp = new URLSearchParams();
    sp.set("page", String(page));
    sp.set("limit", "12");
    if (q) sp.set("q", q);
    if (city) sp.set("city", city);
    if (listingType) sp.set("listingType", listingType);
    if (minPrice) sp.set("minPrice", minPrice);
    if (maxPrice) sp.set("maxPrice", maxPrice);

    api<{ items: Property[]; total: number }>(`/search?${sp.toString()}`)
      .then((d) => {
        setItems(d.items);
        setTotal(d.total);
      })
      .catch(() => {
        setItems([]);
        setTotal(0);
      })
      .finally(() => setLoading(false));
  }, [page, q, city, listingType, minPrice, maxPrice]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Property listings</h1>
      <div className="rounded-xl border border-slate-200 bg-white p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
        <FilterLink label="All" active={!listingType} to="/properties" />
        <FilterLink label="For sale" active={listingType === "sale"} to="/properties?listingType=sale" />
        <FilterLink label="For rent" active={listingType === "rent"} to="/properties?listingType=rent" />
        <span className="text-slate-500 flex items-center">{total} results</span>
      </div>
      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : items.length === 0 ? (
        <p className="text-slate-500">No properties match your filters.</p>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((p) => (
              <PropertyCard key={p.propertyId || p._id} property={normalizeSearchItem(p)} />
            ))}
          </div>
          <div className="flex justify-center gap-2 pt-4">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-4 py-2 rounded-lg border border-slate-200 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={items.length < 12}
              onClick={() => setPage((p) => p + 1)}
              className="px-4 py-2 rounded-lg border border-slate-200 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function normalizeSearchItem(p: Property & { propertyId?: string }): Property {
  const id = String(p.propertyId || p._id || "");
  return { ...p, _id: id, propertyId: id };
}

function FilterLink({
  label,
  active,
  to,
}: {
  label: string;
  active: boolean;
  to: string;
}) {
  return (
    <a
      href={to}
      className={`inline-flex justify-center rounded-lg px-3 py-2 font-medium ${
        active ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
      }`}
    >
      {label}
    </a>
  );
}
