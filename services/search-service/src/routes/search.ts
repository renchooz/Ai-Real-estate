import { Router, Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { SearchableProperty } from "../models/SearchableProperty";
import { config } from "../config";

const router = Router();

function internalAuth(req: Request, res: Response, next: NextFunction) {
  const key = req.headers["x-internal-key"];
  if (key !== config.internalKey) {
    res.status(403).json({ message: "Forbidden" });
    return;
  }
  next();
}

router.post("/internal/index", internalAuth, async (req, res) => {
  const b = req.body;
  const propertyId = b.propertyId;
  if (!propertyId) {
    res.status(400).json({ message: "propertyId required" });
    return;
  }
  await SearchableProperty.findOneAndUpdate(
    { propertyId: new mongoose.Types.ObjectId(propertyId) },
    {
      propertyId: new mongoose.Types.ObjectId(propertyId),
      ownerId: b.ownerId,
      title: b.title,
      description: b.description ?? "",
      price: b.price,
      listingType: b.listingType,
      city: b.city,
      address: b.address,
      bedrooms: b.bedrooms,
      bathrooms: b.bathrooms,
      areaSqft: b.areaSqft,
      images: b.images ?? [],
      status: b.status ?? "active",
      featured: Boolean(b.featured),
    },
    { upsert: true, new: true }
  );
  res.json({ ok: true });
});

router.delete("/internal/index/:propertyId", internalAuth, async (req, res) => {
  await SearchableProperty.deleteOne({
    propertyId: new mongoose.Types.ObjectId(req.params.propertyId),
  });
  res.json({ ok: true });
});

router.get("/search", async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 12));
  const q = (req.query.q as string) || "";
  const city = req.query.city as string | undefined;
  const listingType = req.query.listingType as string | undefined;
  const minPrice = req.query.minPrice ? Number(req.query.minPrice) : undefined;
  const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : undefined;
  const bedrooms = req.query.bedrooms ? Number(req.query.bedrooms) : undefined;

  const filter: Record<string, unknown> = { status: "active" };
  if (city) filter.city = new RegExp(city, "i");
  if (listingType) filter.listingType = listingType;
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {} as Record<string, number>;
    if (minPrice !== undefined) (filter.price as Record<string, number>).$gte = minPrice;
    if (maxPrice !== undefined) (filter.price as Record<string, number>).$lte = maxPrice;
  }
  if (bedrooms !== undefined && !Number.isNaN(bedrooms)) filter.bedrooms = bedrooms;

  let mongoFilter: Record<string, unknown> = filter;
  if (q.trim()) {
    mongoFilter = {
      $and: [filter, { $text: { $search: q } }],
    };
  }

  const findQuery = SearchableProperty.find(mongoFilter)
    .skip((page - 1) * limit)
    .limit(limit);

  if (q.trim()) {
    findQuery.sort({ score: { $meta: "textScore" } });
  } else {
    findQuery.sort({ createdAt: -1 });
  }

  const [items, total] = await Promise.all([findQuery.lean(), SearchableProperty.countDocuments(mongoFilter)]);

  res.json({ items, total, page, limit, pages: Math.ceil(total / limit) || 0 });
});

export default router;
