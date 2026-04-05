import { Router } from "express";
import { body, validationResult } from "express-validator";
import { v4 as uuidv4 } from "uuid";
import { NotificationLog } from "../models/NotificationLog";

const router = Router();

router.post(
  "/",
  [body("to").isString().notEmpty(), body("subject").isString(), body("body").isString(), body("channel").optional().isString()],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }
    const { to, subject, body: text, channel } = req.body as {
      to: string;
      subject: string;
      body: string;
      channel?: string;
    };
    const id = uuidv4();
    await NotificationLog.create({ to, subject, body: text, channel: channel || "email" });
    console.log(`[EMAIL SIMULATION id=${id}] To: ${to} | ${subject}\n${text}\n---`);
    res.status(202).json({ queued: true, id, message: "Notification logged (email simulation)" });
  }
);

router.get("/logs", async (req, res) => {
  const limit = Math.min(100, Number(req.query.limit) || 50);
  const logs = await NotificationLog.find().sort({ createdAt: -1 }).limit(limit).lean();
  res.json({ logs });
});

export default router;
