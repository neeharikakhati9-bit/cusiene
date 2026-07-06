import { prisma } from "@/lib/db";
import type { Category } from "@/generated/client";
import type { CreateCategoryInput, UpdateCategoryInput, CategoryQuery } from "./schemas";
import { Prisma } from "@/generated/client";
import { NotFoundError } from "@/lib/errors";

export type CategoryRecord = Pick<
  Category,
  "id" | "name" | "image" | "active" | "sortOrder" | "createdAt" | "updatedAt"
>;

/* ── List with search, sort, pagination ── */
export async function listCategories(query: CategoryQuery) {
  const { search, sortBy, sortOrder, page, pageSize } = query;

  const where: Prisma.CategoryWhereInput = {};
  if (search) {
    where.name = { contains: search };
  }

  const [items, total] = await Promise.all([
    prisma.category.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.category.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

/* ── Get by id ── */
export async function getCategory(id: string): Promise<CategoryRecord | null> {
  return prisma.category.findUnique({ where: { id } });
}

/* ── Create ── */
export async function createCategory(
  input: CreateCategoryInput
): Promise<CategoryRecord> {
  return prisma.category.create({
    data: {
      name: input.name,
      image: input.image || null,
      active: input.active ?? true,
      sortOrder: input.sortOrder ?? 0,
    },
  });
}

/* ── Update ── */
export async function updateCategory(
  id: string,
  input: UpdateCategoryInput
): Promise<CategoryRecord> {
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError("Category not found");
  }

  return prisma.category.update({
    where: { id },
    data: {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.image !== undefined && { image: input.image }),
      ...(input.active !== undefined && { active: input.active }),
      ...(input.sortOrder !== undefined && { sortOrder: input.sortOrder }),
    },
  });
}

/* ── Delete ── */
export async function deleteCategory(id: string): Promise<void> {
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError("Category not found");
  }

  await prisma.category.delete({ where: { id } });
}


