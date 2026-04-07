import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import { prisma } from "../config/prisma.js";
import { emailService } from "./email.service.js";
import type { Plan } from "../../generated/prisma/index.js";

const BCRYPT_ROUNDS = 12;

export interface ITokenPayload {
  sub: string;
  email: string;
  plan: Plan;
}

export interface IRegisterInput {
  email: string;
  password: string;
  name?: string;
}

export interface ILoginInput {
  email: string;
  password: string;
}

export interface IUserPublic {
  id: string;
  email: string;
  name: string | null;
  plan: Plan;
  exports: number;
  createdAt: Date;
}

function signToken(payload: ITokenPayload): string {
  const secret = process.env["JWT_SECRET"];
  if (!secret) throw new Error("JWT_SECRET is not set");
  const expiresIn = (process.env["JWT_EXPIRES_IN"] ?? "7d") as jwt.SignOptions["expiresIn"];
  return jwt.sign(payload, secret, { expiresIn });
}

function toPublic(user: {
  id: string;
  email: string;
  name: string | null;
  plan: Plan;
  exports: number;
  createdAt: Date;
}): IUserPublic {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    plan: user.plan,
    exports: user.exports,
    createdAt: user.createdAt,
  };
}

export const authService = {
  async register(input: IRegisterInput): Promise<{ user: IUserPublic; token: string }> {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
      throw new Error("auth.error.email_taken");
    }

    const hashed = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
    const user = await prisma.user.create({
      data: {
        email: input.email,
        password: hashed,
        name: input.name ?? null,
      },
    });

    await emailService.sendWelcome(user.email, user.name ?? user.email).catch(() => {
      // Non-blocking — log in production monitoring
    });

    const token = signToken({ sub: user.id, email: user.email, plan: user.plan });
    return { user: toPublic(user), token };
  },

  async login(input: ILoginInput): Promise<{ user: IUserPublic; token: string }> {
    const user = await prisma.user.findUnique({ where: { email: input.email } });
    if (!user || !user.password) {
      throw new Error("auth.error.invalid_credentials");
    }

    const valid = await bcrypt.compare(input.password, user.password);
    if (!valid) {
      throw new Error("auth.error.invalid_credentials");
    }

    const token = signToken({ sub: user.id, email: user.email, plan: user.plan });
    return { user: toPublic(user), token };
  },

  async findById(id: string): Promise<IUserPublic | null> {
    const user = await prisma.user.findUnique({ where: { id } });
    return user ? toPublic(user) : null;
  },

  async findOrCreateGoogleUser(profile: {
    googleId: string;
    email: string;
    name?: string;
  }): Promise<{ user: IUserPublic; token: string }> {
    let user = await prisma.user.findUnique({ where: { googleId: profile.googleId } });

    if (!user) {
      const byEmail = await prisma.user.findUnique({ where: { email: profile.email } });
      if (byEmail) {
        user = await prisma.user.update({
          where: { id: byEmail.id },
          data: { googleId: profile.googleId },
        });
      } else {
        user = await prisma.user.create({
          data: {
            email: profile.email,
            googleId: profile.googleId,
            name: profile.name ?? null,
          },
        });
      }
    }

    const token = signToken({ sub: user.id, email: user.email, plan: user.plan });
    return { user: toPublic(user), token };
  },

  async requestPasswordReset(email: string): Promise<void> {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return; // Silent — prevent email enumeration

    const token = crypto.randomBytes(32).toString("hex");
    const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken: token, resetTokenExp: expiry },
    });

    await emailService.sendPasswordReset(user.email, token);
  },

  async confirmPasswordReset(token: string, newPassword: string): Promise<void> {
    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExp: { gt: new Date() },
      },
    });

    if (!user) {
      throw new Error("auth.error.invalid_reset_token");
    }

    const hashed = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashed, resetToken: null, resetTokenExp: null },
    });
  },

  verifyToken(token: string): ITokenPayload {
    const secret = process.env["JWT_SECRET"];
    if (!secret) throw new Error("JWT_SECRET is not set");
    return jwt.verify(token, secret) as ITokenPayload;
  },
};
