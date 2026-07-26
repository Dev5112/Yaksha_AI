import multer from "multer";
import { AppError } from "./errorHandler";

// Use memory storage — we'll pipe directly to Cloudinary
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
    files: 5,
  },
  fileFilter: (_req, file, cb) => {
    const allowedImageTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    const allowedDocTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
    ];

    if (
      [...allowedImageTypes, ...allowedDocTypes].includes(file.mimetype)
    ) {
      cb(null, true);
    } else {
      cb(
        new AppError(
          400,
          `File type ${file.mimetype} not allowed`
        )
      );
    }
  },
});

// Specific upload handlers
export const uploadImage = upload.single("image");
export const uploadImages = upload.array("images", 5);
export const uploadDocument = upload.single("document");
