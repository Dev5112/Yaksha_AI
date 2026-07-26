import { Router } from "express";
import {
  getCategoriesHandler,
  createCategoryHandler,
  deleteCategoryHandler,
  listFAQsHandler,
  getFAQHandler,
  createFAQHandler,
  updateFAQHandler,
  deleteFAQHandler,
  voteFAQHandler,
  bookmarkFAQHandler,
} from "./faq.controller";
import { authenticate, optionalAuth, requireAdmin, requireModerator } from "../../middleware/auth";

const router = Router();

// Categories
router.get("/categories", getCategoriesHandler);
router.post("/categories", authenticate, requireAdmin, createCategoryHandler);
router.delete("/categories/:id", authenticate, requireAdmin, deleteCategoryHandler);

// FAQs — public read, auth write
router.get("/", optionalAuth, listFAQsHandler);
router.get("/:id", optionalAuth, getFAQHandler);
router.post("/", authenticate, createFAQHandler);
router.put("/:id", authenticate, updateFAQHandler);
router.delete("/:id", authenticate, deleteFAQHandler);

// Actions
router.post("/:id/vote", authenticate, voteFAQHandler);
router.post("/:id/bookmark", authenticate, bookmarkFAQHandler);

export default router;
