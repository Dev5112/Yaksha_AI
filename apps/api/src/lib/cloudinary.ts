import { v2 as cloudinarySDK } from "cloudinary";
import { env } from "../config/env";
import { logger } from "./logger";

const isConfigured = !!(
  env.CLOUDINARY_CLOUD_NAME &&
  env.CLOUDINARY_API_KEY &&
  env.CLOUDINARY_API_SECRET
);

if (isConfigured) {
  cloudinarySDK.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME!,
    api_key: env.CLOUDINARY_API_KEY!,
    api_secret: env.CLOUDINARY_API_SECRET!,
  });
  logger.info("✅ Cloudinary configured");
} else {
  logger.warn("Cloudinary env vars not set — file upload disabled");
}

export async function uploadBuffer(
  buffer: Buffer,
  options: {
    folder?: string;
    resourceType?: "image" | "raw" | "auto";
    publicId?: string;
  } = {}
): Promise<{ url: string; publicId: string }> {
  if (!isConfigured) {
    throw new Error("Cloudinary is not configured. Set CLOUDINARY_* env vars.");
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinarySDK.uploader.upload_stream(
      {
        folder: options.folder ?? "yaksha",
        resource_type: options.resourceType ?? "auto",
        public_id: options.publicId,
      },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error("Cloudinary upload failed"));
          return;
        }
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    uploadStream.end(buffer);
  });
}

export async function deleteAsset(publicId: string): Promise<void> {
  if (!isConfigured) return;
  await cloudinarySDK.uploader.destroy(publicId);
}

export const cloudinaryConfigured = isConfigured;
