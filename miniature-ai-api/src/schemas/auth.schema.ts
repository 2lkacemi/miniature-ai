import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email("auth.error.invalid_email"),
  password: z
    .string()
    .min(8, "auth.error.password_too_short")
    .max(128, "auth.error.password_too_long"),
  name: z.string().max(100).optional(),
});

export const loginSchema = z.object({
  email: z.string().email("auth.error.invalid_email"),
  password: z.string().min(1, "auth.error.password_required"),
});

export const resetRequestSchema = z.object({
  email: z.string().email("auth.error.invalid_email"),
});

export const resetConfirmSchema = z.object({
  token: z.string().min(1, "auth.error.token_required"),
  password: z
    .string()
    .min(8, "auth.error.password_too_short")
    .max(128, "auth.error.password_too_long"),
});
