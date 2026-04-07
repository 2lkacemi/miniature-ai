import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { validateEnv } from "./config/env.js";
import { authRouter } from "./routes/auth.routes.js";

validateEnv();

const app = express();
const PORT = process.env["PORT"] ?? 3001;

app.use(
  cors({
    origin: process.env["FRONTEND_URL"] ?? "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRouter);

app.get("/health", (_req, res) => {
  res.json({ success: true, data: { status: "ok" } });
});

app.listen(PORT, () => {
  console.log(`[server] running on port ${PORT}`);
});

export default app;