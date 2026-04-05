import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/api/client";
import { PropertyCard } from "@/components/PropertyCard";
import type { Property } from "@/types";

export function Home() {
  const [featured, setFeatured] = useState<Property[]>([]);
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");

  useEffect(() => {
    api<{ items: Property[] }>("/properties/featured")
      .then((d) => setFeatured(d.items))
      .catch(() => setFeatured([]));
  }, []);

  const searchParams = new URLSearchParams();
  if (q) searchParams.set("q", q);
  if (city) searchParams.set("city", city);

  return (
    <div className="space-y-12">
      <section className="rounded-2xl bg-gradient-to-br from-brand-900 via-brand-700 to-sky-600 text-white px-6 py-12 sm:px-12 sm:py-16 shadow-xl">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight max-w-2xl">
          Find your next home with AI-assisted search
        </h1>
        <p className="mt-4 text-brand-100 max-w-xl">
          Browse verified listings, save favorites, schedule visits — powered by a modular microservices
          backend.
        </p>
        <form
          className="mt-8 flex flex-col sm:flex-row gap-3 max-w-2xl"
          onSubmit={(e) => {
            e.preventDefault();
            window.location.href = `/properties?${searchParams.toString()}`;
          }}
        >
          <input
            className="flex-1 rounded-lg px-4 py-3 text-slate-900"
            placeholder="Keyword (e.g. sea view)"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <input
            className="sm:w-48 rounded-lg px-4 py-3 text-slate-900"
            placeholder="City"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <button
            type="submit"
            className="rounded-lg bg-white text-brand-800 font-semibold px-6 py-3 hover:bg-brand-50"
          >
            Search
          </button>
        </form>
      </section>

      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-slate-900">Featured listings</h2>
          <Link to="/properties" className="text-sm font-medium text-brand-700 hover:underline">
            View all
          </Link>
        </div>
        {featured.length === 0 ? (
          <p className="text-slate-500">No featured listings yet. Create one from your dashboard.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {featured.map((p) => (
              <PropertyCard key={p._id} property={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
