import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { api } from "@/api/client";
import { useAuthStore } from "@/store/authStore";

interface StatsResponse {
  stats: Record<string, number>;
  charts: {
    activityTrend: { month: string; listings: number; inquiries: number }[];
    note?: string;
  };
}

export function AdminDashboard() {
  const token = useAuthStore((s) => s.accessToken);
  const [data, setData] = useState<StatsResponse | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    api<StatsResponse>("/admin/stats", { token })
      .then(setData)
      .catch((e) => setError((e as Error).message));
  }, [token]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!data) return <p className="text-slate-500">Loading analytics…</p>;

  const rows = Object.entries(data.stats);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-slate-900">Admin analytics</h1>
      <p className="text-sm text-slate-500">{data.charts.note}</p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {rows.map(([key, value]) => (
          <div key={key} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs uppercase tracking-wide text-slate-500">{key}</p>
            <p className="text-3xl font-semibold text-brand-800 mt-1">{value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-lg mb-4">Activity trend (mock + live)</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.charts.activityTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="listings" stroke="#0369a1" name="Listings" />
              <Line type="monotone" dataKey="inquiries" stroke="#f97316" name="Inquiries" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
