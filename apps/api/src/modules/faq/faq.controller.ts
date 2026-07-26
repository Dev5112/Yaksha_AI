import type { Request, Response, NextFunction } from "express";
import {
  listCategories,
  createCategory,
  deleteCategory,
  listFAQs,
  getFAQById,
  createFAQ,
  updateFAQ,
  deleteFAQ,
  voteFAQ,
  toggleBookmark,
} from "./faq.service";
import {
  faqSearchSchema,
  createFAQSchema,
  updateFAQSchema,
  createCategorySchema,
  voteSchema,
} from "./faq.schema";
import { UserRole } from "@yaksha/shared";

// ── Categories ───────────────────────────────────────────────
export async function getCategoriesHandler(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const categories = await listCategories();
    res.json(categories);
  } catch (err) {
    next(err);
  }
}

export async function createCategoryHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = createCategorySchema.parse(req.body);
    const category = await createCategory(data);
    res.status(201).json(category);
  } catch (err) {
    next(err);
  }
}

export async function deleteCategoryHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    await deleteCategory(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// ── FAQs ─────────────────────────────────────────────────────
export async function listFAQsHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const params = faqSearchSchema.parse(req.query);
    if (req.workspaceId) params.workspaceId = req.workspaceId;
    const result = await listFAQs(params, req.user?.userId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getFAQHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const faq = await getFAQById(req.params.id, req.user?.userId);
    res.json(faq);
  } catch (err) {
    next(err);
  }
}

export async function createFAQHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = createFAQSchema.parse(req.body);
    if (req.organizationId) data.organizationId = req.organizationId;
    if (req.workspaceId) data.workspaceId = req.workspaceId;
    const faq = await createFAQ(data, req.user!.userId);
    res.status(201).json(faq);
  } catch (err) {
    next(err);
  }
}

export async function updateFAQHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = updateFAQSchema.parse(req.body);
    const isModOrAdmin = [UserRole.MODERATOR, UserRole.ADMIN].includes(
      req.user!.role
    );
    const faq = await updateFAQ(req.params.id, data, req.user!.userId, isModOrAdmin);
    res.json(faq);
  } catch (err) {
    next(err);
  }
}

export async function deleteFAQHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const isModOrAdmin = [UserRole.MODERATOR, UserRole.ADMIN].includes(
      req.user!.role
    );
    await deleteFAQ(req.params.id, req.user!.userId, isModOrAdmin);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function voteFAQHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { value } = voteSchema.parse(req.body);
    const faq = await voteFAQ(req.params.id, req.user!.userId, value);
    res.json({ votes: faq.votes, userVote: value });
  } catch (err) {
    next(err);
  }
}

export async function bookmarkFAQHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const result = await toggleBookmark(req.params.id, req.user!.userId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
