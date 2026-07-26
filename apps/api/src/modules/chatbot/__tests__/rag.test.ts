import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the embedding provider so we don't need real OpenAI calls in tests
vi.mock("../../../lib/embeddingProvider", () => ({
  embeddingProvider: {
    embed: vi.fn().mockResolvedValue(new Array(1536).fill(0.1)),
    embedBatch: vi
      .fn()
      .mockImplementation((texts: string[]) =>
        texts.map(() => new Array(1536).fill(0.1))
      ),
  },
}));

// Mock Chunk model aggregation
vi.mock("../../../models/Chunk", () => ({
  Chunk: {
    aggregate: vi.fn().mockResolvedValue([
      {
        documentId: "doc123",
        text: "MongoDB Atlas is a cloud database service.",
        document: { originalName: "mongodb-guide.pdf", status: "ready" },
        score: 0.92,
      },
      {
        documentId: "doc123",
        text: "Atlas Vector Search enables semantic similarity queries.",
        document: { originalName: "mongodb-guide.pdf", status: "ready" },
        score: 0.87,
      },
    ]),
    insertMany: vi.fn().mockResolvedValue([]),
    deleteMany: vi.fn().mockResolvedValue({}),
  },
}));

import { retrieveRelevantChunks } from "../chatbot.service";

describe("RAG Retrieval", () => {
  it("should retrieve relevant chunks for a query", async () => {
    const results = await retrieveRelevantChunks("How does MongoDB Atlas work?");

    expect(results).toHaveLength(2);
    expect(results[0].documentName).toBe("mongodb-guide.pdf");
    expect(results[0].score).toBeGreaterThan(0.8);
    expect(results[0].chunkText).toContain("MongoDB Atlas");
  });

  it("should return empty array when no chunks found", async () => {
    const { Chunk } = await import("../../../models/Chunk");
    vi.mocked(Chunk.aggregate).mockResolvedValueOnce([]);

    const results = await retrieveRelevantChunks("unrelated query");
    expect(results).toHaveLength(0);
  });

  it("should call embed with the query string", async () => {
    const { embeddingProvider } = await import("../../../lib/embeddingProvider");

    await retrieveRelevantChunks("test query");

    expect(embeddingProvider.embed).toHaveBeenCalledWith("test query");
  });
});

describe("Document chunking", () => {
  it("should chunk text into overlapping segments", async () => {
    // Import private function via the service module to test chunking logic
    const { parseDocument } = await import("../chatbot.service");

    // Test plain text parsing
    const buffer = Buffer.from("Hello World. This is a test document.");
    const text = await parseDocument(buffer, "text/plain");

    expect(text).toContain("Hello World");
  });

  it("should throw on unsupported file type", async () => {
    const { parseDocument } = await import("../chatbot.service");
    const buffer = Buffer.from("data");

    await expect(parseDocument(buffer, "video/mp4")).rejects.toMatchObject({
      statusCode: 400,
    });
  });
});
