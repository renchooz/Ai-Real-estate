import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "@/api/client";
import { useAuthStore } from "@/store/authStore";
import type { Property } from "@/types";
import { formatPropertyPrice } from "@/lib/formatPropertyPrice";

export function PropertyDetail() {
  const { id } = useParams();
  const [p, setP] = useState<Property | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [visitAt, setVisitAt] = useState("");
  const [sent, setSent] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const accessToken = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (!id) return;
    api<Property>(`/properties/${id}`)
      .then(setP)
      .catch((e) => setError((e as Error).message));
  }, [id]);

  async function saveProperty() {
    if (!id || !accessToken) return;
    await api(`/users/me/saved/${id}`, { method: "POST", token: accessToken });
    setSavedOk(true);
  }

  async function submitInquiry(e: React.FormEvent) {
    e.preventDefault();
    if (!id || !accessToken) return;
    setSent(false);
    await api("/inquiries", {
      method: "POST",
      body: JSON.stringify({
        propertyId: id,
        message,
        ...(visitAt ? { visitAt: new Date(visitAt).toISOString() } : {}),
      }),
      token: accessToken,
    });
    setSent(true);
    setMessage("");
    setVisitAt("");
  }

  if (error) return <p className="text-red-600">{error}</p>;
  if (!p) return <p className="text-slate-500">Loading…</p>;

  const isOwner = user?.id === p.ownerId;

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-4">
        <div className="aspect-video rounded-xl overflow-hidden bg-slate-100">
          <img
            src={
              p.images?.[0] ||
              "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1200&q=80"
            }
            alt=""
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(p.images || []).slice(1, 5).map((url, i) => (
            <img key={i} src={url} alt="" className="h-20 w-28 object-cover rounded-lg" />
          ))}
        </div>
        <h1 className="text-2xl font-bold text-slate-900">{p.title}</h1>
        <p className="text-slate-600 whitespace-pre-wrap">{p.description || "No description."}</p>
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <div>
            <dt className="text-slate-500">City</dt>
            <dd className="font-medium">{p.city}</dd>
          </div>
          <div>
            <dt className="text-slate-500">BHK</dt>
            <dd className="font-medium">{p.bedrooms}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Area</dt>
            <dd className="font-medium">{p.areaSqft} sqft</dd>
          </div>
          <div>
            <dt className="text-slate-500">Type</dt>
            <dd className="font-medium capitalize">{p.listingType}</dd>
          </div>
        </dl>
      </div>
      <aside className="space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-3xl font-bold text-brand-800">{formatPropertyPrice(p)}</p>
          <p className="text-sm text-slate-500 mt-1">{p.address}</p>
          {!isOwner && accessToken && (
            <div className="mt-4">
              <button
                type="button"
                onClick={saveProperty}
                className="text-sm font-medium text-brand-700 hover:underline"
              >
                Save to favorites
              </button>
              {savedOk && <span className="ml-2 text-green-600 text-sm">Saved</span>}
            </div>
          )}
          {!isOwner && accessToken && (
            <form onSubmit={submitInquiry} className="mt-6 space-y-3">
              <h3 className="font-semibold text-slate-900">Contact owner</h3>
              <textarea
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                rows={4}
                placeholder="Your message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <input
                type="datetime-local"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                value={visitAt}
                onChange={(e) => setVisitAt(e.target.value)}
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-brand-600 text-white py-2.5 text-sm font-medium hover:bg-brand-700"
              >
                Send inquiry
              </button>
              {sent && <p className="text-green-600 text-sm">Inquiry sent.</p>}
            </form>
          )}
          {!accessToken && (
            <p className="mt-4 text-sm text-slate-600">
              <Link to="/login" className="text-brand-700 font-medium">
                Log in
              </Link>{" "}
              to contact the owner.
            </p>
          )}
          {isOwner && (
            <p className="mt-4 text-sm text-slate-500">This is your listing.</p>
          )}
        </div>
      </aside>
    </div>
  );
}
