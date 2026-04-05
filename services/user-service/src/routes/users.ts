import mongoose from "mongoose";
import { Router } from "express";
import { body, param, validationResult } from "express-validator";
import { UserProfile } from "../models/UserProfile";
import type { IUserProfile } from "../models/UserProfile";
import { requireAuth, AuthedRequest } from "../middleware/auth";

const router = Router();

router.get("/me", requireAuth(), async (req: AuthedRequest, res) => {
  const userId = req.user!.sub;
  let profile = await UserProfile.findOne({ userId });
  if (!profile) {
    profile = await UserProfile.create({
      userId,
      name: "",
      preferences: { cities: [], propertyTypes: [] },
    });
  }
  res.json(profile);
});

router.patch(
  "/me",
  requireAuth(),
  [
    body("name").optional().isString(),
    body("phone").optional().isString(),
    body("avatarUrl").optional().isString(),
    body("preferences").optional().isObject(),
  ],
  async (req: AuthedRequest, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }
    const userId = req.user!.sub;
    const updates = req.body as Partial<{
      name: string;
      phone: string;
      avatarUrl: string;
      preferences: IUserProfile["preferences"];
    }>;
    const profile = await UserProfile.findOneAndUpdate(
      { userId },
      { $set: updates },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.json(profile);
  }
);

router.get(
  "/:id",
  requireAuth(["admin"]),
  [param("id").isString()],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }
    const p = await UserProfile.findOne({ userId: req.params.id });
    if (!p) {
      res.status(404).json({ message: "Not found" });
      return;
    }
    res.json(p);
  }
);

router.post(
  "/me/saved/:propertyId",
  requireAuth(),
  [param("propertyId").isMongoId()],
  async (req: AuthedRequest, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }
    const userId = req.user!.sub;
    const { propertyId } = req.params;
    const profile = await UserProfile.findOneAndUpdate(
      { userId },
      { $addToSet: { savedPropertyIds: new mongoose.Types.ObjectId(propertyId) } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.json(profile);
  }
);

router.delete(
  "/me/saved/:propertyId",
  requireAuth(),
  [param("propertyId").isMongoId()],
  async (req: AuthedRequest, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }
    const userId = req.user!.sub;
    const { propertyId } = req.params;
    const profile = await UserProfile.findOneAndUpdate(
      { userId },
      { $pull: { savedPropertyIds: new mongoose.Types.ObjectId(propertyId) } },
      { new: true }
    );
    res.json(profile);
  }
);

export default router;
