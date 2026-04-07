import type { Request, Response } from "express";
import { authService } from "../services/auth.service.js";

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env["NODE_ENV"] === "production",
  sameSite: "lax" as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

export const authController = {
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { user, token } = await authService.register(req.body as {
        email: string;
        password: string;
        name?: string;
      });
      res.cookie("token", token, COOKIE_OPTIONS);
      res.status(201).json({ success: true, data: { user, token } });
    } catch (err) {
      const message = err instanceof Error ? err.message : "auth.error.register_failed";
      const status = message === "auth.error.email_taken" ? 409 : 400;
      res.status(status).json({ success: false, error: message });
    }
  },

  async login(req: Request, res: Response): Promise<void> {
    try {
      const { user, token } = await authService.login(req.body as {
        email: string;
        password: string;
      });
      res.cookie("token", token, COOKIE_OPTIONS);
      res.json({ success: true, data: { user, token } });
    } catch (err) {
      const message = err instanceof Error ? err.message : "auth.error.login_failed";
      res.status(401).json({ success: false, error: message });
    }
  },

  async me(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, error: "auth.error.unauthorized" });
        return;
      }
      const user = await authService.findById(req.user.id);
      if (!user) {
        res.status(404).json({ success: false, error: "auth.error.user_not_found" });
        return;
      }
      res.json({ success: true, data: { user } });
    } catch {
      res.status(500).json({ success: false, error: "auth.error.server_error" });
    }
  },

  logout(_req: Request, res: Response): void {
    res.clearCookie("token");
    res.json({ success: true, data: null });
  },

  googleCallback(req: Request, res: Response): void {
    const token = req.user?.token;
    if (!token) {
      res.redirect(`${process.env["FRONTEND_URL"]}/login?error=oauth_failed`);
      return;
    }
    res.cookie("token", token, COOKIE_OPTIONS);
    res.redirect(`${process.env["FRONTEND_URL"]}/dashboard`);
  },

  async requestPasswordReset(req: Request, res: Response): Promise<void> {
    try {
      await authService.requestPasswordReset((req.body as { email: string }).email);
      res.json({ success: true, data: null });
    } catch {
      res.status(500).json({ success: false, error: "auth.error.server_error" });
    }
  },

  async confirmPasswordReset(req: Request, res: Response): Promise<void> {
    try {
      await authService.confirmPasswordReset(
        (req.body as { token: string; password: string }).token,
        (req.body as { token: string; password: string }).password
      );
      res.json({ success: true, data: null });
    } catch (err) {
      const message = err instanceof Error ? err.message : "auth.error.reset_failed";
      res.status(400).json({ success: false, error: message });
    }
  },
};
