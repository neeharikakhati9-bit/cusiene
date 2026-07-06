import { z } from "zod";

export const createProductSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name must be at most 100 characters"),
  description: z.string().optional().default(""),
  image: z.string().url("Invalid image URL").optional().or(z.literal("")),
  price: z.number().positive("Price must be positive"),
  available: z.boolean().optional().default(true),
  stock: z.number().int().nonnegative().optional().default(0),
  categoryId: z.string().min(1, "Category is required"),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;

export const updateProductSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100).optional(),
  description: z.string().optional(),
  image: z.string().url("Invalid image URL").optional().nullable(),
  price: z.number().positive("Price must be positive").optional(),
  available: z.boolean().optional(),
  stock: z.number().int().nonnegative().optional(),
  categoryId: z.string().min(1, "Category is required").optional(),
});

export type UpdateProductInput = z.infer<typeof updateProductSchema>;

export const productQuerySchema = z.object({
  search: z.string().optional().default(""),
  categoryId: z.string().optional(),
  available: z.coerce.boolean().optional(),
  sortBy: z.enum(["name", "price", "available", "stock", "createdAt", "rating"]).optional().default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
  page: z.coerce.number().int().positive().optional().default(1),
  pageSize: z.coerce.number().int().positive().max(100).optional().default(20),
});

export type ProductQuery = z.infer<typeof productQuerySchema>;
