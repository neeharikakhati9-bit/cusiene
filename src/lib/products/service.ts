import { prisma } from "@/lib/db";
import type { Product } from "@/generated/client";
import { Prisma } from "@/generated/client";
import type { CreateProductInput, UpdateProductInput, ProductQuery } from "./schemas";
import { NotFoundError } from "@/lib/errors";

export type ProductRecord = Product;

/* ── List with search, category filter, sort, pagination ── */
export async function listProducts(query: ProductQuery) {
  const { search, categoryId, available, sortBy, sortOrder, page, pageSize } = query;

  const where: Prisma.ProductWhereInput = {};

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { description: { contains: search } },
    ];
  }
  if (categoryId) {
    where.categoryId = categoryId;
  }
  if (available !== undefined) {
    where.available = available;
  }

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { category: { select: { id: true, name: true } } },
    }),
    prisma.product.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getAllProducts() {
  return prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: { category: { select: { id: true, name: true } } },
  });
}

/* ── Get by id ── */
export async function getProduct(id: string) {
  return prisma.product.findUnique({
    where: { id },
    include: { category: { select: { id: true, name: true } } },
  });
}

/* ── Create ── */
export async function createProduct(input: CreateProductInput) {
  const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
  if (!category) {
    throw new NotFoundError("Category not found");
  }

  return prisma.product.create({
    data: {
      name: input.name,
      description: input.description || null,
      image: input.image || null,
      price: input.price,
      available: input.available ?? true,
      stock: input.stock ?? 0,
      categoryId: input.categoryId,
    },
    include: { category: { select: { id: true, name: true } } },
  });
}

/* ── Update ── */
export async function updateProduct(id: string, input: UpdateProductInput) {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError("Product not found");
  }

  if (input.categoryId) {
    const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
    if (!category) {
      throw new NotFoundError("Category not found");
    }
  }

  return prisma.product.update({
    where: { id },
    data: {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.description !== undefined && { description: input.description }),
      ...(input.image !== undefined && { image: input.image }),
      ...(input.price !== undefined && { price: input.price }),
      ...(input.available !== undefined && { available: input.available }),
      ...(input.stock !== undefined && { stock: input.stock }),
      ...(input.categoryId !== undefined && { categoryId: input.categoryId }),
    },
    include: { category: { select: { id: true, name: true } } },
  });
}

/* ── Delete ── */
export async function deleteProduct(id: string): Promise<void> {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError("Product not found");
  }

  await prisma.product.delete({ where: { id } });
}
