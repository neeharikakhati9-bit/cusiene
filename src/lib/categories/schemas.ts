import { z } from "zod";

/**
 * Schema for creating a new category.
 * - name: required, 1–50 chars, trimmed
 * - image: optional URL string
 * - active: optional, defaults to true
 * - sortOrder: optional non-negative integer, defaults to 0
 */
export const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(50, "Name must be at most 50 characters"),
  image: z.string().url("Invalid image URL").optional().or(z.literal("")),
  active: z.boolean().optional().default(true),
  sortOrder: z.number().int().nonnegative().optional().default(0),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;

/**
 * Schema for updating an existing category.
 * All fields optional — only provided fields will be updated.
 */
export const updateCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(50, "Name must be at most 50 characters")
    .optional(),
  image: z.string().url("Invalid image URL").optional().nullable(),
  active: z.boolean().optional(),
  sortOrder: z.number().int().nonnegative().optional(),
});

export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;

/**
 * Schema for query parameters when listing categories.
 */
export const categoryQuerySchema = z.object({
  search: z.string().optional().default(""),
  sortBy: z.enum(["name", "active", "sortOrder", "createdAt"]).optional().default("sortOrder"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("asc"),
  page: z.coerce.number().int().positive().optional().default(1),
  pageSize: z.coerce.number().int().positive().max(100).optional().default(20),
});

export type CategoryQuery = z.infer<typeof categoryQuerySchema>;
