import { Router } from "express";
import { body, param, validationResult } from "express-validator";
import mongoose from "mongoose";
import axios from "axios";
import { Inquiry } from "../models/Inquiry";
import { requireAuth, AuthedRequest } from "../middleware/auth";
import { sendInquiryEmail } from "../lib/notify";
import { config } from "../config";

const router = Router();
const PROPERTY_URL = process.env.PROPERTY_SERVICE_URL || "http://127.0.0.1:3003";

router.post(
  "/",
  requireAuth(),
  [
    body("propertyId").isMongoId(),
    body("message").isString().notEmpty(),
    body("visitAt").optional().isISO8601(),
  ],
  async (req: AuthedRequest, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }
    const { propertyId, message, visitAt } = req.body as {
      propertyId: string;
      message: string;
      visitAt?: string;
    };
    const { data: property } = await axios.get(`${PROPERTY_URL}/properties/${propertyId}`).catch(() => ({
      data: null,
    }));
    if (!property) {
      res.status(404).json({ message: "Property not found" });
      return;
    }
    const toOwnerId = property.ownerId as string;
    if (toOwnerId === req.user!.sub) {
      res.status(400).json({ message: "Cannot inquire on your own listing" });
      return;
    }
    const inquiry = await Inquiry.create({
      propertyId: new mongoose.Types.ObjectId(propertyId),
      fromUserId: req.user!.sub,
      toOwnerId,
      message,
      visitAt: visitAt ? new Date(visitAt) : undefined,
      status: visitAt ? "scheduled" : "open",
    });
    await sendInquiryEmail(
      `owner-${toOwnerId}@example.com`,
      `New inquiry for ${property.title}`,
      `From user ${req.user!.email}: ${message}`
    );
    res.status(201).json(inquiry);
  }
);

router.get("/mine", requireAuth(), async (req: AuthedRequest, res) => {
  const sent = await Inquiry.find({ fromUserId: req.user!.sub }).sort({ createdAt: -1 }).lean();
  const received = await Inquiry.find({ toOwnerId: req.user!.sub }).sort({ createdAt: -1 }).lean();
  res.json({ sent, received });
});

router.get(
  "/:id",
  requireAuth(),
  [param("id").isMongoId()],
  async (req: AuthedRequest, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }
    const inquiry = await Inquiry.findById(req.params.id).lean();
    if (!inquiry) {
      res.status(404).json({ message: "Not found" });
      return;
    }
    if (
      inquiry.fromUserId !== req.user!.sub &&
      inquiry.toOwnerId !== req.user!.sub &&
      req.user!.role !== "admin"
    ) {
      res.status(403).json({ message: "Forbidden" });
      return;
    }
    res.json(inquiry);
  }
);

router.patch(
  "/:id/status",
  requireAuth(),
  [param("id").isMongoId(), body("status").isIn(["open", "closed", "scheduled"])],
  async (req: AuthedRequest, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }
    const inquiry = await Inquiry.findById(req.params.id);
    if (!inquiry) {
      res.status(404).json({ message: "Not found" });
      return;
    }
    if (inquiry.toOwnerId !== req.user!.sub && req.user!.role !== "admin") {
      res.status(403).json({ message: "Forbidden" });
      return;
    }
    inquiry.status = req.body.status;
    await inquiry.save();
    res.json(inquiry);
  }
);

export default router;
