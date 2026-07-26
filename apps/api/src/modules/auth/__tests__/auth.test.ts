import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import mongoose from "mongoose";
import { signupService, loginService } from "../auth.service";

// Mock external dependencies that require real credentials
vi.mock("../../../lib/emailProvider", () => ({
  emailProvider: {
    send: vi.fn().mockResolvedValue(undefined),
  },
}));

let mongoAvailable = false;

describe("Auth Service", () => {
  beforeAll(async () => {
    const uri =
      process.env.MONGODB_URI ?? "mongodb://localhost:27017/yaksha_test";
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
      await mongoose.connection.collection("users").deleteMany({
        email: { $in: ["test@yaksha.ai", "test2@yaksha.ai"] },
      });
      mongoAvailable = true;
    } catch {
      console.warn("⚠️  MongoDB not available — skipping auth integration tests");
    }
  }, 10000);

  afterAll(async () => {
    if (mongoAvailable) {
      await mongoose.connection.collection("users").deleteMany({
        email: { $in: ["test@yaksha.ai", "test2@yaksha.ai"] },
      });
      await mongoose.disconnect();
    }
  });

  it("should sign up a new user", async () => {
    if (!mongoAvailable) return;

    const { user, accessToken, refreshToken } = await signupService({
      name: "Test User",
      email: "test@yaksha.ai",
      password: "SecurePass1",
    });

    expect(user.email).toBe("test@yaksha.ai");
    expect(user.name).toBe("Test User");
    expect(accessToken).toBeTruthy();
    expect(refreshToken).toBeTruthy();
  });

  it("should reject duplicate email signup", async () => {
    if (!mongoAvailable) return;

    await expect(
      signupService({
        name: "Duplicate",
        email: "test@yaksha.ai",
        password: "SecurePass1",
      })
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  it("should log in with correct credentials", async () => {
    if (!mongoAvailable) return;

    const { user, accessToken } = await loginService({
      email: "test@yaksha.ai",
      password: "SecurePass1",
    });
    expect(user.email).toBe("test@yaksha.ai");
    expect(accessToken).toBeTruthy();
  });

  it("should reject wrong password", async () => {
    if (!mongoAvailable) return;

    await expect(
      loginService({ email: "test@yaksha.ai", password: "WrongPass1" })
    ).rejects.toMatchObject({ statusCode: 401 });
  });

  it("should reject non-existent user login", async () => {
    if (!mongoAvailable) return;

    await expect(
      loginService({ email: "noone@yaksha.ai", password: "AnyPass1" })
    ).rejects.toMatchObject({ statusCode: 401 });
  });
});
