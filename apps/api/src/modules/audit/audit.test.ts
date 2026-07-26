import { describe, it, expect, beforeAll, afterAll } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { AuditLog } from "../../models/AuditLog";
import { logAction, listAuditLogs } from "./audit.service";

describe("Audit Service", () => {
  let mongoServer: MongoMemoryServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri);
  }, 60000);

  afterAll(async () => {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it("should create an audit log", async () => {
    const log = await logAction({
      actorId: "user123",
      actorType: "user",
      action: "UPDATE",
      targetId: "faq123",
      targetType: "FAQ",
      beforeState: { title: "Old Title" },
      afterState: { title: "New Title" },
    });

    expect(log).toBeDefined();
    expect(log.actorId).toBe("user123");
    expect(log.action).toBe("UPDATE");
  });

  it("should list audit logs with pagination", async () => {
    await logAction({
      actorId: "admin456",
      actorType: "system",
      action: "DELETE",
      targetId: "user789",
      targetType: "User",
    });

    const result = await listAuditLogs({ page: 1, limit: 10 });
    expect(result.data.length).toBeGreaterThanOrEqual(2); // From this and previous test
    expect(result.total).toBeGreaterThanOrEqual(2);
  });

  it("should filter audit logs by action", async () => {
    const result = await listAuditLogs({ page: 1, limit: 10, action: "DELETE" });
    expect(result.data.length).toBe(1);
    expect(result.data[0].action).toBe("DELETE");
    expect(result.data[0].actorId).toBe("admin456");
  });
});
