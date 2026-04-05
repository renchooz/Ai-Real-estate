import { useEffect, useState } from "react";
import { api } from "@/api/client";
import { useAuthStore } from "@/store/authStore";
import { PropertyCard } from "@/components/PropertyCard";
import type { Property, UserProfile } from "@/types";

export function Dashboard() {
  const token = useAuthStore((s) => s.accessToken);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [mine, setMine] = useState<Property[]>([]);
  const [saved, setSaved] = useState<Property[]>([]);
  const [inquiries, setInquiries] = useState<{ sent: unknown[]; received: unknown[] } | null>(null);

  useEffect(() => {
    if (!token) return;
    api<UserProfile>("/users/me", { token })
      .then(setProfile)
      .catch(() => {});
    api<{ items: Property[] }>("/properties/mine", { token })
      .then((d) => setMine(d.items))
      .catch(() => setMine([]));
    api<{ sent: unknown[]; received: unknown[] }>("/inquiries/mine", { token })
      .then(setInquiries)
      .catch(() => setInquiries({ sent: [], received: [] }));
  }, [token]);

  useEffect(() => {
    if (!token || !profile?.savedPropertyIds?.length) {
      setSaved([]);
      return;
    }
    Promise.all(
      profile.savedPropertyIds.map((id) =>
        api<Property>(`/properties/${id}`, { token }).catch(() => null)
      )
    ).then((list) => setSaved(list.filter(Boolean) as Property[]));
  }, [token, profile?.savedPropertyIds]);

  async function savePrefs(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!token) return;
    const fd = new FormData(e.currentTarget);
    const cities = String(fd.get("cities") || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const budgetMax = fd.get("budgetMax") ? Number(fd.get("budgetMax")) : undefined;
    const listingType = String(fd.get("listingType") || "") as "sale" | "rent" | "";
    const name = String(fd.get("name") || "");
    const phone = String(fd.get("phone") || "");
    await api("/users/me", {
      method: "PATCH",
      token,
      body: JSON.stringify({
        name,
        phone,
        preferences: {
          cities,
          budgetMax,
          propertyTypes: listingType ? [listingType] : [],
        },
      }),
    });
    const p = await api<UserProfile>("/users/me", { token });
    setProfile(p);
  }

  return (
    <div className="space-y-10">
      <h1 className="text-2xl font-bold text-slate-900">Your dashboard</h1>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-semibold text-lg mb-4">Profile & preferences</h2>
        {profile && (
          <form onSubmit={savePrefs} className="grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block text-slate-600">Name</label>
              <input
                name="name"
                defaultValue={profile.name}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-slate-600">Phone</label>
              <input
                name="phone"
                defaultValue={profile.phone || ""}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-slate-600">Preferred cities (comma-separated)</label>
              <input
                name="cities"
                defaultValue={profile.preferences?.cities?.join(", ") || ""}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-slate-600">Max budget (INR)</label>
              <input
                name="budgetMax"
                type="number"
                defaultValue={profile.preferences?.budgetMax || ""}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-slate-600">Listing type focus</label>
              <select
                name="listingType"
                defaultValue={profile.preferences?.propertyTypes?.[0] || ""}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
              >
                <option value="">Any</option>
                <option value="sale">Sale</option>
                <option value="rent">Rent</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="rounded-lg bg-brand-600 text-white px-4 py-2 text-sm font-medium"
              >
                Save profile
              </button>
            </div>
          </form>
        )}
      </section>

      <section>
        <h2 className="font-semibold text-lg mb-4">My listings</h2>
        {mine.length === 0 ? (
          <p className="text-slate-500">No listings yet. Use the form below to publish.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {mine.map((p) => (
              <PropertyCard key={p._id} property={p} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-semibold text-lg mb-4">Saved properties</h2>
        {saved.length === 0 ? (
          <p className="text-slate-500">Save properties from the listing page (coming soon on detail).</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {saved.map((p) => (
              <PropertyCard key={p._id} property={p} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-semibold text-lg mb-4">Inquiries</h2>
        {inquiries && (
          <div className="grid md:grid-cols-2 gap-6 text-sm">
            <div className="rounded-xl border border-slate-200 p-4">
              <h3 className="font-medium mb-2">Sent ({inquiries.sent.length})</h3>
              <ul className="space-y-2 text-slate-600">
                {inquiries.sent.map((x, i) => (
                  <li key={i}>
                    {String((x as Record<string, unknown>).message ?? "").slice(0, 80)}…
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-slate-200 p-4">
              <h3 className="font-medium mb-2">Received ({inquiries.received.length})</h3>
              <ul className="space-y-2 text-slate-600">
                {inquiries.received.map((x, i) => (
                  <li key={i}>
                    {String((x as Record<string, unknown>).message ?? "").slice(0, 80)}…
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>

      <NewListingForm />
    </div>
  );
}

function NewListingForm() {
  const token = useAuthStore((s) => s.accessToken);
  const [msg, setMsg] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!token) return;
    const fd = new FormData(e.currentTarget);
    const body = {
      title: String(fd.get("title")),
      description: String(fd.get("description")),
      price: Number(fd.get("price")),
      listingType: fd.get("listingType") as "sale" | "rent",
      city: String(fd.get("city")),
      address: String(fd.get("address")),
      location: { lat: Number(fd.get("lat")), lng: Number(fd.get("lng")) },
      bedrooms: Number(fd.get("bedrooms")),
      bathrooms: Number(fd.get("bathrooms")),
      areaSqft: Number(fd.get("areaSqft")),
      images: String(fd.get("images") || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      featured: fd.get("featured") === "on",
    };
    await api("/properties", { method: "POST", body: JSON.stringify(body), token });
    setMsg("Listing created.");
    e.currentTarget.reset();
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6">
      <h2 className="font-semibold text-lg mb-4">Create listing</h2>
      <form onSubmit={onSubmit} className="grid sm:grid-cols-2 gap-4 text-sm max-w-3xl">
        <input name="title" required placeholder="Title" className="rounded-lg border px-3 py-2 sm:col-span-2" />
        <textarea
          name="description"
          placeholder="Description"
          className="rounded-lg border px-3 py-2 sm:col-span-2"
          rows={3}
        />
        <div>
          <label className="block text-slate-600 mb-1">Price (full ₹ amount)</label>
          <input
            name="price"
            type="number"
            required
            min={1}
            step={1}
            placeholder="e.g. 4500000"
            className="w-full rounded-lg border px-3 py-2"
          />
          <p className="text-xs text-slate-500 mt-1">Enter rupees, not lakhs (4500000 = ₹45 lakh).</p>
        </div>
        <div>
          <label className="block text-slate-600 mb-1">Listing type</label>
          <select name="listingType" required className="w-full rounded-lg border px-3 py-2">
            <option value="sale">Sale</option>
            <option value="rent">Rent</option>
          </select>
        </div>
        <input name="city" required placeholder="City" className="rounded-lg border px-3 py-2" />
        <input name="address" required placeholder="Address" className="rounded-lg border px-3 py-2" />
        <div>
          <label className="block text-slate-600 mb-1">Latitude</label>
          <input
            name="lat"
            type="number"
            step="any"
            required
            placeholder="e.g. 19.076"
            className="w-full rounded-lg border px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-slate-600 mb-1">Longitude</label>
          <input
            name="lng"
            type="number"
            step="any"
            required
            placeholder="e.g. 72.8777"
            className="w-full rounded-lg border px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-slate-600 mb-1">Bedrooms</label>
          <input
            name="bedrooms"
            type="number"
            required
            min={0}
            placeholder="e.g. 2"
            className="w-full rounded-lg border px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-slate-600 mb-1">Bathrooms</label>
          <input
            name="bathrooms"
            type="number"
            required
            min={0}
            placeholder="e.g. 2"
            className="w-full rounded-lg border px-3 py-2"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-slate-600 mb-1">Area (sq ft)</label>
          <input
            name="areaSqft"
            type="number"
            required
            min={1}
            placeholder="e.g. 900"
            className="w-full rounded-lg border px-3 py-2"
          />
        </div>
        <input
          name="images"
          placeholder="Image URLs (comma-separated)"
          className="rounded-lg border px-3 py-2 sm:col-span-2"
        />
        <label className="flex items-center gap-2 sm:col-span-2">
          <input type="checkbox" name="featured" /> Featured
        </label>
        <button type="submit" className="rounded-lg bg-brand-600 text-white py-2 font-medium sm:col-span-2">
          Publish
        </button>
        {msg && <p className="text-green-600 sm:col-span-2">{msg}</p>}
      </form>
    </section>
  );
}
