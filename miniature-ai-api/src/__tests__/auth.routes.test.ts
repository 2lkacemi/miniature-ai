import { jest } from "@jest/globals";

process.env["JWT_SECRET"] = "test-secret-key-that-is-at-least-32-chars-long";
process.env["JWT_EXPIRES_IN"] = "7d";
process.env["NODE_ENV"] = "test";
process.env["FRONTEND_URL"] = "http://localhost:3000";

// --- Mocks ---
const mockRegister = jest.fn();
const mockLogin = jest.fn();
const mockFindById = jest.fn();
const mockRequestPasswordReset = jest.fn();
const mockConfirmPasswordReset = jest.fn();
const mockVerifyToken = jest.fn();

await jest.unstable_mockModule("../services/auth.service.js", () => ({
  authService: {
    register: mockRegister,
    login: mockLogin,
    findById: mockFindById,
    requestPasswordReset: mockRequestPasswordReset,
    confirmPasswordReset: mockConfirmPasswordReset,
    verifyToken: mockVerifyToken,
    findOrCreateGoogleUser: jest.fn(),
  },
}));

await jest.unstable_mockModule("../config/prisma.js", () => ({
  prisma: {},
}));

const express = (await import("express")).default;
const cookieParser = (await import("cookie-parser")).default;
const request = (await import("supertest")).default;
const { authRouter } = await import("../routes/auth.routes.js");

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authRouter);

const mockUserPublic = {
  id: "cuid123",
  email: "test@example.com",
  name: "Test User",
  plan: "FREE" as const,
  exports: 0,
  createdAt: new Date("2024-01-01"),
};

describe("POST /api/auth/register", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns 201 with user and token on success", async () => {
    mockRegister.mockResolvedValueOnce({ user: mockUserPublic, token: "jwt-token" });

    const res = await request(app).post("/api/auth/register").send({
      email: "test@example.com",
      password: "Password123!",
      name: "Test User",
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBe("jwt-token");
  });

  it("returns 400 on invalid email", async () => {
    const res = await request(app).post("/api/auth/register").send({
      email: "not-an-email",
      password: "Password123!",
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("returns 400 on short password", async () => {
    const res = await request(app).post("/api/auth/register").send({
      email: "test@example.com",
      password: "short",
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("returns 409 when email already taken", async () => {
    mockRegister.mockRejectedValueOnce(new Error("auth.error.email_taken"));

    const res = await request(app).post("/api/auth/register").send({
      email: "test@example.com",
      password: "Password123!",
    });
    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });
});

describe("POST /api/auth/login", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns 200 with token on valid credentials", async () => {
    mockLogin.mockResolvedValueOnce({ user: mockUserPublic, token: "jwt-token" });

    const res = await request(app).post("/api/auth/login").send({
      email: "test@example.com",
      password: "Password123!",
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBe("jwt-token");
  });

  it("returns 401 on invalid credentials", async () => {
    mockLogin.mockRejectedValueOnce(new Error("auth.error.invalid_credentials"));

    const res = await request(app).post("/api/auth/login").send({
      email: "test@example.com",
      password: "WrongPassword",
    });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it("returns 400 on missing password", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "test@example.com",
    });
    expect(res.status).toBe(400);
  });
});

describe("GET /api/auth/me", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns 401 without token", async () => {
    const res = await request(app).get("/api/auth/me");
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it("returns user profile with valid token", async () => {
    mockVerifyToken.mockReturnValueOnce({
      sub: "cuid123",
      email: "test@example.com",
      plan: "FREE",
    });
    mockFindById.mockResolvedValueOnce(mockUserPublic);

    const res = await request(app)
      .get("/api/auth/me")
      .set("Authorization", "Bearer valid-token");

    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe("test@example.com");
  });

  it("returns 401 with invalid token", async () => {
    mockVerifyToken.mockImplementationOnce(() => {
      throw new Error("invalid token");
    });

    const res = await request(app)
      .get("/api/auth/me")
      .set("Authorization", "Bearer bad-token");

    expect(res.status).toBe(401);
  });
});

describe("POST /api/auth/logout", () => {
  it("returns 200 and clears cookie", async () => {
    const res = await request(app).post("/api/auth/logout");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

describe("POST /api/auth/reset-password/request", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns 200 regardless of whether email exists", async () => {
    mockRequestPasswordReset.mockResolvedValueOnce(undefined);

    const res = await request(app)
      .post("/api/auth/reset-password/request")
      .send({ email: "any@example.com" });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it("returns 400 on invalid email", async () => {
    const res = await request(app)
      .post("/api/auth/reset-password/request")
      .send({ email: "not-an-email" });

    expect(res.status).toBe(400);
  });
});

describe("POST /api/auth/reset-password/confirm", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns 200 on valid token + password", async () => {
    mockConfirmPasswordReset.mockResolvedValueOnce(undefined);

    const res = await request(app)
      .post("/api/auth/reset-password/confirm")
      .send({ token: "valid-token", password: "NewPassword123!" });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it("returns 400 on invalid token", async () => {
    mockConfirmPasswordReset.mockRejectedValueOnce(
      new Error("auth.error.invalid_reset_token")
    );

    const res = await request(app)
      .post("/api/auth/reset-password/confirm")
      .send({ token: "bad-token", password: "NewPassword123!" });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
