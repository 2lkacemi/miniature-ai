import { jest } from "@jest/globals";

process.env["JWT_SECRET"] = "test-secret-key-that-is-at-least-32-chars-long";
process.env["JWT_EXPIRES_IN"] = "7d";

// --- Mocks ---
const mockFindUnique = jest.fn();
const mockFindFirst = jest.fn();
const mockCreate = jest.fn();
const mockUpdate = jest.fn();

await jest.unstable_mockModule("../config/prisma.js", () => ({
  prisma: {
    user: {
      findUnique: mockFindUnique,
      findFirst: mockFindFirst,
      create: mockCreate,
      update: mockUpdate,
    },
  },
}));

await jest.unstable_mockModule("../services/email.service.js", () => ({
  emailService: {
    sendWelcome: jest.fn().mockResolvedValue(undefined),
    sendPasswordReset: jest.fn().mockResolvedValue(undefined),
  },
}));

const { authService } = await import("../services/auth.service.js");

const mockUser = {
  id: "cuid123",
  email: "test@example.com",
  password: "$2b$12$hashedpassword",
  googleId: null,
  name: "Test User",
  plan: "FREE" as const,
  exports: 0,
  resetToken: null,
  resetTokenExp: null,
  createdAt: new Date("2024-01-01"),
  updatedAt: new Date("2024-01-01"),
};

describe("authService.register", () => {
  beforeEach(() => jest.clearAllMocks());

  it("creates a new user and returns token", async () => {
    mockFindUnique.mockResolvedValueOnce(null);
    mockCreate.mockResolvedValueOnce(mockUser);

    const result = await authService.register({
      email: "test@example.com",
      password: "Password123!",
      name: "Test User",
    });

    expect(result.user.email).toBe("test@example.com");
    expect(result.token).toBeTruthy();
    expect(mockCreate).toHaveBeenCalledTimes(1);
  });

  it("throws when email already taken", async () => {
    mockFindUnique.mockResolvedValueOnce(mockUser);

    await expect(
      authService.register({ email: "test@example.com", password: "Password123!" })
    ).rejects.toThrow("auth.error.email_taken");
  });
});

describe("authService.login", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns user and token on valid credentials", async () => {
    const bcrypt = await import("bcryptjs");
    const hashed = await bcrypt.hash("Password123!", 12);
    mockFindUnique.mockResolvedValueOnce({ ...mockUser, password: hashed });

    const result = await authService.login({
      email: "test@example.com",
      password: "Password123!",
    });

    expect(result.user.email).toBe("test@example.com");
    expect(result.token).toBeTruthy();
  });

  it("throws on wrong password", async () => {
    mockFindUnique.mockResolvedValueOnce(mockUser);

    await expect(
      authService.login({ email: "test@example.com", password: "WrongPassword" })
    ).rejects.toThrow("auth.error.invalid_credentials");
  });

  it("throws when user not found", async () => {
    mockFindUnique.mockResolvedValueOnce(null);

    await expect(
      authService.login({ email: "ghost@example.com", password: "Password123!" })
    ).rejects.toThrow("auth.error.invalid_credentials");
  });

  it("throws when user has no password (OAuth user)", async () => {
    mockFindUnique.mockResolvedValueOnce({ ...mockUser, password: null });

    await expect(
      authService.login({ email: "test@example.com", password: "Password123!" })
    ).rejects.toThrow("auth.error.invalid_credentials");
  });
});

describe("authService.verifyToken", () => {
  it("verifies a valid token", async () => {
    mockFindUnique.mockResolvedValueOnce(null);
    mockCreate.mockResolvedValueOnce(mockUser);

    const { token } = await authService.register({
      email: "test@example.com",
      password: "Password123!",
    });

    const payload = authService.verifyToken(token);
    expect(payload.email).toBe("test@example.com");
    expect(payload.sub).toBe("cuid123");
  });

  it("throws on invalid token", () => {
    expect(() => authService.verifyToken("not-a-valid-token")).toThrow();
  });
});

describe("authService.requestPasswordReset", () => {
  beforeEach(() => jest.clearAllMocks());

  it("silently succeeds when user not found (prevents enumeration)", async () => {
    mockFindUnique.mockResolvedValueOnce(null);
    await expect(
      authService.requestPasswordReset("ghost@example.com")
    ).resolves.toBeUndefined();
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("sets reset token for existing user", async () => {
    mockFindUnique.mockResolvedValueOnce(mockUser);
    mockUpdate.mockResolvedValueOnce(mockUser);

    await authService.requestPasswordReset("test@example.com");
    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "cuid123" },
        data: expect.objectContaining({ resetToken: expect.any(String) }),
      })
    );
  });
});

describe("authService.confirmPasswordReset", () => {
  beforeEach(() => jest.clearAllMocks());

  it("throws on invalid or expired token", async () => {
    mockFindFirst.mockResolvedValueOnce(null);
    await expect(
      authService.confirmPasswordReset("bad-token", "NewPassword123!")
    ).rejects.toThrow("auth.error.invalid_reset_token");
  });

  it("updates password on valid token", async () => {
    mockFindFirst.mockResolvedValueOnce(mockUser);
    mockUpdate.mockResolvedValueOnce(mockUser);

    await authService.confirmPasswordReset("valid-token", "NewPassword123!");
    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ resetToken: null, resetTokenExp: null }),
      })
    );
  });
});
