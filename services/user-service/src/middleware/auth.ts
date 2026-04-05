import { Request, Response, NextFunction } from "express";
import { verifyToken, decodeBearer } from "@re-platform/shared";
import { config } from "../config";

export interface AuthedRequest extends Request {
  user?: { sub: string; email: string; role: "user" | "admin" };
}

export function requireAuth(roles?: ("user" | "admin")[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    const token = decodeBearer(req.headers.authorization);
    if (!token) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    try {
      const payload = verifyToken(token, config.jwtSecret);
      req.user = payload;
      if (roles?.length && !roles.includes(payload.role)) {
        res.status(403).json({ message: "Forbidden" });
        return;
      }
      next();
    } catch {
      res.status(401).json({ message: "Invalid or expired token" });
    }
  };
}
