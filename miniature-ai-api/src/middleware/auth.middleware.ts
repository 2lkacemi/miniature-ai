import type { Request, Response, NextFunction } from "express";
import { authService } from "../services/auth.service.js";

export type IAuthRequest = Request;

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers["authorization"];
  const token =
    (authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null) ??
    (req.cookies as Record<string, string | undefined>)["token"];

  if (!token) {
    res.status(401).json({ success: false, error: "auth.error.unauthorized" });
    return;
  }

  try {
    const payload = authService.verifyToken(token);
    req.user = { id: payload.sub, email: payload.email, plan: payload.plan };
    next();
  } catch {
    res.status(401).json({ success: false, error: "auth.error.invalid_token" });
  }
}
