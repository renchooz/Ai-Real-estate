import { Request, Response, NextFunction } from "express";
import { verifyToken, decodeBearer } from "@re-platform/shared";
import { config } from "../config";

export interface AuthedRequest extends Request {
  user?: { sub: string; email: string; role: "user" | "admin" };
}

export function optionalAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = decodeBearer(req.headers.authorization);
  if (!token) {
    next();
    return;
  }
  try {
    req.user = verifyToken(token, config.jwtSecret);
  } catch {
    /* ignore */
  }
  next();
}

export function requireAuth() {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    const token = decodeBearer(req.headers.authorization);
    if (!token) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    try {
      req.user = verifyToken(token, config.jwtSecret);
      next();
    } catch {
      res.status(401).json({ message: "Invalid or expired token" });
    }
  };
}
