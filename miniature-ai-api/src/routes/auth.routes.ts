import { Router } from "express";
import type { Request, Response } from "express";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { authController } from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { loginRateLimit, registerRateLimit } from "../middleware/rate-limit.middleware.js";
import {
  registerSchema,
  loginSchema,
  resetRequestSchema,
  resetConfirmSchema,
} from "../schemas/auth.schema.js";
import { authService } from "../services/auth.service.js";

// Configure Google OAuth strategy if credentials are provided
if (
  process.env["GOOGLE_CLIENT_ID"] &&
  process.env["GOOGLE_CLIENT_SECRET"] &&
  process.env["GOOGLE_CALLBACK_URL"]
) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env["GOOGLE_CLIENT_ID"],
        clientSecret: process.env["GOOGLE_CLIENT_SECRET"],
        callbackURL: process.env["GOOGLE_CALLBACK_URL"],
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value;
          if (!email) return done(new Error("auth.error.no_email_from_google"));

          const { token } = await authService.findOrCreateGoogleUser({
            googleId: profile.id,
            email,
            name: profile.displayName,
          });
          done(null, { id: profile.id, email, plan: "FREE", token });
        } catch (err) {
          done(err as Error);
        }
      }
    )
  );
}

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user as Express.User));

export const authRouter = Router();

// Email auth
authRouter.post(
  "/register",
  registerRateLimit,
  validate(registerSchema),
  authController.register
);

authRouter.post(
  "/login",
  loginRateLimit,
  validate(loginSchema),
  authController.login
);

authRouter.get("/me", requireAuth, authController.me);

authRouter.post("/logout", authController.logout);

// Google OAuth
authRouter.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"], session: false })
);

authRouter.get(
  "/google/cb",
  passport.authenticate("google", { session: false, failureRedirect: "/login" }),
  (req: Request, res: Response) => {
    authController.googleCallback(req, res);
  }
);

// Password reset
authRouter.post(
  "/reset-password/request",
  loginRateLimit,
  validate(resetRequestSchema),
  authController.requestPasswordReset
);

authRouter.post(
  "/reset-password/confirm",
  validate(resetConfirmSchema),
  authController.confirmPasswordReset
);
