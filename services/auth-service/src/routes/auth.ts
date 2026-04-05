import { Router, Request, Response, NextFunction } from "express";
import { body, validationResult } from "express-validator";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import {
  signAccessToken,
  signRefreshToken,
  verifyToken,
  decodeBearer,
} from "@re-platform/shared";
import jwt from "jsonwebtoken";
import { User } from "../models/User";
import { RefreshToken } from "../models/RefreshToken";
import { config } from "../config";

const router = Router();

function sendValidationError(res: Response, req: Request) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: "Validation failed", errors: errors.array() });
    return true;
  }
  return false;
}

router.post(
  "/register",
  [
    body("email").isEmail().normalizeEmail(),
    body("password").isLength({ min: 8 }),
    body("role").optional().isIn(["user", "admin"]),
  ],
  async (req: Request, res: Response) => {
    if (sendValidationError(res, req)) return;
    const { email, password, role } = req.body as {
      email: string;
      password: string;
      role?: "user" | "admin";
    };
    const existing = await User.findOne({ email });
    if (existing) {
      res.status(409).json({ message: "Email already registered" });
      return;
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      email,
      passwordHash,
      role: role === "admin" ? "admin" : "user",
    });
    const accessToken = signAccessToken(
      { sub: user.id, email: user.email, role: user.role },
      config.jwtSecret,
      config.accessExpires
    );
    const tokenId = uuidv4();
    const refreshToken = signRefreshToken({ sub: user.id }, config.jwtRefreshSecret, config.refreshExpires);
    const decoded = jwt.decode(refreshToken) as { exp: number };
    await RefreshToken.create({
      userId: user._id,
      tokenId,
      expiresAt: new Date(decoded.exp * 1000),
    });
    res.status(201).json({
      user: { id: user.id, email: user.email, role: user.role },
      accessToken,
      refreshToken,
    });
  }
);

router.post(
  "/login",
  [body("email").isEmail().normalizeEmail(), body("password").notEmpty()],
  async (req: Request, res: Response) => {
    if (sendValidationError(res, req)) return;
    const { email, password } = req.body as { email: string; password: string };
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      res.status(401).json({ message: "Invalid credentials" });
      return;
    }
    const accessToken = signAccessToken(
      { sub: user.id, email: user.email, role: user.role },
      config.jwtSecret,
      config.accessExpires
    );
    const tokenId = uuidv4();
    const refreshToken = signRefreshToken({ sub: user.id }, config.jwtRefreshSecret, config.refreshExpires);
    const decoded = jwt.decode(refreshToken) as { exp: number };
    await RefreshToken.create({
      userId: user._id,
      tokenId,
      expiresAt: new Date(decoded.exp * 1000),
    });
    res.json({
      user: { id: user.id, email: user.email, role: user.role },
      accessToken,
      refreshToken,
    });
  }
);

router.post("/refresh", async (req: Request, res: Response) => {
  const refreshToken = req.body?.refreshToken as string | undefined;
  if (!refreshToken) {
    res.status(400).json({ message: "refreshToken required" });
    return;
  }
  try {
    const payload = jwt.verify(refreshToken, config.jwtRefreshSecret) as { sub: string };
    const user = await User.findById(payload.sub);
    if (!user) {
      res.status(401).json({ message: "Invalid refresh token" });
      return;
    }
    const accessToken = signAccessToken(
      { sub: user.id, email: user.email, role: user.role },
      config.jwtSecret,
      config.accessExpires
    );
    res.json({ accessToken });
  } catch {
    res.status(401).json({ message: "Invalid refresh token" });
  }
});

router.post("/logout", async (req: Request, res: Response) => {
  const refreshToken = req.body?.refreshToken as string | undefined;
  if (refreshToken) {
    try {
      const payload = jwt.verify(refreshToken, config.jwtRefreshSecret) as { sub: string; jti?: string };
      await RefreshToken.deleteMany({ userId: payload.sub });
    } catch {
      /* ignore */
    }
  }
  res.json({ message: "Logged out" });
});

export function authMiddleware(requiredRoles?: ("user" | "admin")[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const token = decodeBearer(req.headers.authorization);
    if (!token) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    try {
      const payload = verifyToken(token, config.jwtSecret);
      (req as Request & { user?: typeof payload }).user = payload;
      if (requiredRoles?.length && !requiredRoles.includes(payload.role)) {
        res.status(403).json({ message: "Forbidden" });
        return;
      }
      next();
    } catch {
      res.status(401).json({ message: "Invalid or expired token" });
    }
  };
}

router.get("/me", authMiddleware(), (req: Request, res: Response) => {
  const u = (req as Request & { user: { sub: string; email: string; role: string } }).user;
  res.json({ id: u.sub, email: u.email, role: u.role });
});

export default router;
