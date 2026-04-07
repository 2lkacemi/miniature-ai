import type { Plan } from "../../generated/prisma/index.js";

declare global {
  namespace Express {
    interface User {
      id: string;
      email: string;
      plan: Plan;
      token?: string;
    }
  }
}

export {};
