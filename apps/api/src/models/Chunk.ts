import mongoose, { Document, Schema, Types } from "mongoose";

export interface IChunk extends Document {
  documentId: Types.ObjectId;
  text: string;
  embedding: number[];
  metadata: {
    page?: number;
    chunkIndex: number;
    charStart?: number;
    charEnd?: number;
  };
  organizationId?: Types.ObjectId;
  workspaceId?: Types.ObjectId;
  createdAt: Date;
}

const ChunkSchema = new Schema<IChunk>(
  {
    documentId: { type: Schema.Types.ObjectId, ref: "Document", required: true },
    text: { type: String, required: true },
    embedding: { type: [Number], required: true },
    metadata: {
      page: Number,
      chunkIndex: { type: Number, required: true },
      charStart: Number,
      charEnd: Number,
    },
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization" },
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

ChunkSchema.index({ documentId: 1, "metadata.chunkIndex": 1 });

// NOTE: The Atlas Vector Search index must be created manually in the Atlas UI
// or via the Atlas CLI/API with the following definition:
// {
//   "fields": [{
//     "type": "vector",
//     "path": "embedding",
//     "numDimensions": 1536,
//     "similarity": "cosine"
//   }]
// }
// Index name: "vector_index"

export const Chunk = mongoose.model<IChunk>("Chunk", ChunkSchema);
