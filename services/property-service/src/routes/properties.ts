import { Router } from "express";
import { body, param, query, validationResult } from "express-validator";
import { Property } from "../models/Property";
import { requireAuth, AuthedRequest } from "../middleware/auth";
import { syncPropertyToSearch, removePropertyFromSearch } from "../lib/searchSync";

const router = Router();

router.get(
  "/",
  [
    query("page").optional().isInt({ min: 1 }),
    query("limit").optional().isInt({ min: 1, max: 100 }),
    query("city").optional().isString(),
    query("listingType").optional().isIn(["sale", "rent"]),
    query("minPrice").optional().isFloat({ min: 0 }),
    query("maxPrice").optional().isFloat({ min: 0 }),
    query("featured").optional().isBoolean(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 12;
    const filter: Record<string, unknown> = { status: "active" };
    if (req.query.city) filter.city = new RegExp(String(req.query.city), "i");
    if (req.query.listingType) filter.listingType = req.query.listingType;
    if (req.query.minPrice || req.query.maxPrice) {
      filter.price = {} as Record<string, number>;
      if (req.query.minPrice) (filter.price as Record<string, number>).$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) (filter.price as Record<string, number>).$lte = Number(req.query.maxPrice);
    }
    if (req.query.featured === "true") filter.featured = true;

    const [items, total] = await Promise.all([
      Property.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Property.countDocuments(filter),
    ]);
    res.json({ items, total, page, limit, pages: Math.ceil(total / limit) });
  }
);

router.get("/featured", async (_req, res) => {
  const items = await Property.find({ status: "active", featured: true })
    .sort({ createdAt: -1 })
    .limit(8)
    .lean();
  res.json({ items });
});

router.get("/mine", requireAuth(), async (req: AuthedRequest, res) => {
  const items = await Property.find({ ownerId: req.user!.sub }).sort({ createdAt: -1 }).lean();
  res.json({ items });
});

router.get("/:id", [param("id").isMongoId()], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  const p = await Property.findById(req.params.id).lean();
  if (!p) {
    res.status(404).json({ message: "Not found" });
    return;
  }
  res.json(p);
});

router.post(
  "/",
  requireAuth(),
  [
    body("title").isString().notEmpty(),
    body("description").optional().isString(),
    body("price").isFloat({ min: 0 }),
    body("listingType").isIn(["sale", "rent"]),
    body("city").isString().notEmpty(),
    body("address").isString().notEmpty(),
    body("location.lat").isFloat(),
    body("location.lng").isFloat(),
    body("bedrooms").isInt({ min: 0 }),
    body("bathrooms").isInt({ min: 0 }),
    body("areaSqft").isFloat({ min: 0 }),
    body("images").optional().isArray(),
    body("status").optional().isIn(["draft", "active", "sold", "rented"]),
    body("featured").optional().isBoolean(),
  ],
  async (req: AuthedRequest, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }
    const body = req.body;
    const property = await Property.create({
      ownerId: req.user!.sub,
      title: body.title,
      description: body.description ?? "",
      price: body.price,
      listingType: body.listingType,
      city: body.city,
      address: body.address,
      location: body.location,
      bedrooms: body.bedrooms,
      bathrooms: body.bathrooms,
      areaSqft: body.areaSqft,
      images: body.images ?? [],
      status: body.status ?? "active",
      featured: Boolean(body.featured),
    });
    await syncPropertyToSearch(property);
    res.status(201).json(property);
  }
);

router.patch(
  "/:id",
  requireAuth(),
  [param("id").isMongoId()],
  async (req: AuthedRequest, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }
    const p = await Property.findById(req.params.id);
    if (!p) {
      res.status(404).json({ message: "Not found" });
      return;
    }
    if (p.ownerId !== req.user!.sub && req.user!.role !== "admin") {
      res.status(403).json({ message: "Forbidden" });
      return;
    }
    const allowed = [
      "title",
      "description",
      "price",
      "listingType",
      "city",
      "address",
      "location",
      "bedrooms",
      "bathrooms",
      "areaSqft",
      "images",
      "status",
      "featured",
    ] as const;
    for (const k of allowed) {
      if (k in req.body) (p as Record<string, unknown>)[k] = req.body[k];
    }
    await p.save();
    await syncPropertyToSearch(p);
    res.json(p);
  }
);

router.delete("/:id", requireAuth(), [param("id").isMongoId()], async (req: AuthedRequest, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  const p = await Property.findById(req.params.id);
  if (!p) {
    res.status(404).json({ message: "Not found" });
    return;
  }
  if (p.ownerId !== req.user!.sub && req.user!.role !== "admin") {
    res.status(403).json({ message: "Forbidden" });
    return;
  }
  const id = p.id;
  await p.deleteOne();
  await removePropertyFromSearch(id);
  res.json({ message: "Deleted" });
});

export default router;
