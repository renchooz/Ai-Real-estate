import { Router } from "express";
import axios from "axios";
import { requireAdmin, AuthedRequest } from "../middleware/auth";
import { config } from "../config";

const router = Router();
const headers = () => ({ "x-internal-key": config.internalKey });

router.get("/stats", requireAdmin, async (_req: AuthedRequest, res) => {
  const endpoints = [
    { key: "registeredUsers", url: `${config.authUrl}/internal/metrics/users` },
    { key: "userProfiles", url: `${config.userUrl}/internal/metrics/profiles` },
    { key: "properties", url: `${config.propertyUrl}/internal/metrics/properties` },
    { key: "searchIndex", url: `${config.searchUrl}/internal/metrics/indexed` },
    { key: "inquiries", url: `${config.inquiryUrl}/internal/metrics/inquiries` },
  ];

  const stats: Record<string, number> = {};
  await Promise.all(
    endpoints.map(async ({ key, url }) => {
      try {
        const { data } = await axios.get(url, { headers: headers(), timeout: 5000 });
        stats[key] = data.count ?? 0;
      } catch {
        stats[key] = 0;
      }
    })
  );

  const mockSeries = [
    { month: "Jan", listings: 12, inquiries: 40 },
    { month: "Feb", listings: 18, inquiries: 52 },
    { month: "Mar", listings: 22, inquiries: 61 },
    { month: "Apr", listings: 28, inquiries: 70 },
  ];

  res.json({
    stats,
    charts: {
      activityTrend: mockSeries,
      note: "Trend series includes illustrative mock data; headline counts are live from services when reachable.",
    },
  });
});

export default router;
