import { Types } from "mongoose";
import { FAQ } from "../../models/FAQ";
import { Category } from "../../models/Category";
import { AppError } from "../../middleware/errorHandler";
import type {
  CreateFAQInput,
  UpdateFAQInput,
  FAQSearchInput,
  CreateCategoryInput,
} from "./faq.schema";

// ── Categories ───────────────────────────────────────────────
export async function listCategories() {
  return Category.find().sort({ name: 1 }).lean();
}

export async function createCategory(data: CreateCategoryInput) {
  const exists = await Category.findOne({ slug: data.slug });
  if (exists) throw new AppError(409, "Category slug already exists");
  return Category.create(data);
}

export async function deleteCategory(id: string) {
  const cat = await Category.findByIdAndDelete(id);
  if (!cat) throw new AppError(404, "Category not found");
}

// ── FAQs ─────────────────────────────────────────────────────
export async function listFAQs(params: FAQSearchInput, userId?: string) {
  const { q, categoryId, tags, page, limit, sortBy, order } = params;
  const filter: Record<string, unknown> = {};

  if (q) {
    filter.$text = { $search: q };
  }
  if (categoryId) {
    filter.categoryId = new Types.ObjectId(categoryId);
  }
  if (tags && tags.length > 0) {
    filter.tags = { $in: tags };
  }
  if (params.workspaceId) {
    filter.workspaceId = new Types.ObjectId(params.workspaceId);
  }

  const sortOrder = order === "asc" ? 1 : -1;
  const sortField = sortBy === "votes" ? "votes" : sortBy;

  const [data, total] = await Promise.all([
    FAQ.find(filter)
      .populate("categoryId", "name slug")
      .populate("authorId", "name avatarUrl")
      .sort({ [sortField]: sortOrder })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    FAQ.countDocuments(filter),
  ]);

  return {
    data: data.map((faq) => ({
      ...faq,
      id: faq._id.toString(),
      userVote: userId
        ? (faq.votedBy.find(
            (v) => v.userId.toString() === userId
          )?.value ?? 0)
        : undefined,
      isBookmarked: userId
        ? faq.bookmarkedBy.some((id) => id.toString() === userId)
        : undefined,
    })),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getFAQById(id: string, userId?: string) {
  const faq = await FAQ.findById(id)
    .populate("categoryId", "name slug")
    .populate("authorId", "name avatarUrl")
    .lean();

  if (!faq) throw new AppError(404, "FAQ not found");

  return {
    ...faq,
    id: faq._id.toString(),
    userVote: userId
      ? (faq.votedBy.find((v) => v.userId.toString() === userId)?.value ?? 0)
      : undefined,
    isBookmarked: userId
      ? faq.bookmarkedBy.some((id) => id.toString() === userId)
      : undefined,
  };
}

export async function createFAQ(data: CreateFAQInput, authorId: string) {
  const faq = await FAQ.create({
    ...data,
    authorId: new Types.ObjectId(authorId),
    categoryId: data.categoryId
      ? new Types.ObjectId(data.categoryId)
      : undefined,
    organizationId: data.organizationId ? new Types.ObjectId(data.organizationId) : undefined,
    workspaceId: data.workspaceId ? new Types.ObjectId(data.workspaceId) : undefined,
  });
  return faq;
}

export async function updateFAQ(
  id: string,
  data: UpdateFAQInput,
  userId: string,
  isModOrAdmin: boolean
) {
  const faq = await FAQ.findById(id);
  if (!faq) throw new AppError(404, "FAQ not found");

  if (faq.authorId.toString() !== userId && !isModOrAdmin) {
    throw new AppError(403, "Not authorized to edit this FAQ");
  }

  Object.assign(faq, data);
  return faq.save();
}

export async function deleteFAQ(
  id: string,
  userId: string,
  isModOrAdmin: boolean
) {
  const faq = await FAQ.findById(id);
  if (!faq) throw new AppError(404, "FAQ not found");

  if (faq.authorId.toString() !== userId && !isModOrAdmin) {
    throw new AppError(403, "Not authorized to delete this FAQ");
  }

  await faq.deleteOne();
}

export async function voteFAQ(
  faqId: string,
  userId: string,
  value: 1 | -1 | 0
) {
  const faq = await FAQ.findById(faqId);
  if (!faq) throw new AppError(404, "FAQ not found");

  const existing = faq.votedBy.find((v) => v.userId.toString() === userId);
  const prevValue = existing?.value ?? 0;

  if (value === 0) {
    faq.votedBy = faq.votedBy.filter((v) => v.userId.toString() !== userId);
    faq.votes -= prevValue;
  } else if (existing) {
    faq.votes -= prevValue;
    faq.votes += value;
    existing.value = value;
  } else {
    faq.votedBy.push({ userId: new Types.ObjectId(userId), value });
    faq.votes += value;
  }

  return faq.save();
}

export async function toggleBookmark(faqId: string, userId: string) {
  const faq = await FAQ.findById(faqId);
  if (!faq) throw new AppError(404, "FAQ not found");

  const uid = new Types.ObjectId(userId);
  const idx = faq.bookmarkedBy.findIndex((id) => id.toString() === userId);

  if (idx === -1) {
    faq.bookmarkedBy.push(uid);
    faq.bookmarkCount += 1;
  } else {
    faq.bookmarkedBy.splice(idx, 1);
    faq.bookmarkCount -= 1;
  }

  await faq.save();
  return { bookmarked: idx === -1 };
}
