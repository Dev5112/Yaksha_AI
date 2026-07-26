import mongoose from "mongoose";
import { env } from "./env";
import { logger } from "../lib/logger";

let isConnected = false;

export async function connectDB(): Promise<void> {
  if (isConnected) return;

  try {
    let uri = env.MONGODB_URI;
    
    // Auto-fallback to memory server if user hasn't configured a real URI
    if (uri.includes("<cluster>") || uri.includes("<user>")) {
      logger.warn("Using mongodb-memory-server fallback because MONGODB_URI is unconfigured.");
      const { MongoMemoryServer } = await import("mongodb-memory-server");
      const mongoServer = await MongoMemoryServer.create({ binary: { version: "7.0.14" } });
      uri = mongoServer.getUri();
      
      // Keep track of the server to stop it on disconnect
      (global as any).__MONGO_SERVER__ = mongoServer;
    }

    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
    });
    isConnected = true;
    logger.info("✅ MongoDB connected");
  } catch (error) {
    logger.warn("Primary MongoDB connection failed. Attempting mongodb-memory-server fallback...");
    try {
      const { MongoMemoryServer } = await import("mongodb-memory-server");
      const mongoServer = await MongoMemoryServer.create({ binary: { version: "7.0.14" } });
      const fallbackUri = mongoServer.getUri();
      (global as any).__MONGO_SERVER__ = mongoServer;
      await mongoose.connect(fallbackUri);
      isConnected = true;
      logger.info("✅ MongoDB connected (in-memory fallback)");
    } catch (fallbackErr) {
      logger.error({ err: fallbackErr }, "❌ MongoDB connection failed");
      process.exit(1);
    }
  }

  // Auto-seed if database is empty
  try {
    const { User } = await import("../models/User");
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      logger.info("Database is empty. Running auto-seed...");
      const { runSeed } = await import("../scripts/seed");
      await runSeed();
    }
  } catch (seedErr) {
    logger.warn({ err: seedErr }, "Auto-seed failed or skipped");
  }

  mongoose.connection.on("disconnected", () => {
    logger.warn("MongoDB disconnected");
    isConnected = false;
  });

  mongoose.connection.on("error", (err) => {
    logger.error({ err }, "MongoDB error");
  });
}

export async function disconnectDB(): Promise<void> {
  if (!isConnected) return;
  await mongoose.disconnect();
  isConnected = false;
  
  if ((global as any).__MONGO_SERVER__) {
    await (global as any).__MONGO_SERVER__.stop();
  }
  
  logger.info("MongoDB disconnected");
}
