import { Router } from "express";
import { body, validationResult } from "express-validator";
import axios from "axios";
import { completeChat } from "../lib/llm";
import { estimatePrice } from "../lib/priceEstimate";
import { optionalAuth, requireAuth, AuthedRequest } from "../middleware/auth";
import { config } from "../config";

const router = Router();

router.post(
  "/chat",
  optionalAuth,
  [body("message").isString().notEmpty()],
  async (req: AuthedRequest, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }
    const { message } = req.body as { message: string };
    let context = "";
    if (req.user) {
      try {
        const { data } = await axios.get(`${config.userServiceUrl}/users/me`, {
          headers: { Authorization: req.headers.authorization },
          timeout: 3000,
        });
        context = `User preferences: ${JSON.stringify(data.preferences)}`;
      } catch {
        /* ignore */
      }
    }
    const reply = await completeChat(message, context);
    res.json({ reply });
  }
);

router.post("/estimate", [body("city").isString(), body("areaSqft").isFloat({ min: 1 }), body("bedrooms").isInt({ min: 0 }), body("listingType").isIn(["sale", "rent"])], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  const result = estimatePrice(req.body);
  res.json(result);
});

router.get("/recommendations", requireAuth(), async (req: AuthedRequest, res) => {
  try {
    const headers = { Authorization: req.headers.authorization! };
    const { data: profile } = await axios.get(`${config.userServiceUrl}/users/me`, { headers, timeout: 3000 });
    const prefs = profile.preferences || {};
    const city = prefs.cities?.[0];
    const params: Record<string, string> = { limit: "10", page: "1" };
    if (city) params.city = city;
    if (prefs.budgetMax) params.maxPrice = String(prefs.budgetMax);
    if (prefs.propertyTypes?.[0]) params.listingType = prefs.propertyTypes[0];

    const { data } = await axios.get(`${config.searchServiceUrl}/search`, { params, timeout: 5000 });
    res.json({
      source: "search_service",
      items: data.items || [],
      rationale: "Based on your saved preferences and recent platform listings.",
    });
  } catch (e) {
    res.json({
      source: "fallback",
      items: [],
      rationale: "Could not load personalized recommendations; try updating your profile preferences.",
      error: (e as Error).message,
    });
  }
});

export default router;
