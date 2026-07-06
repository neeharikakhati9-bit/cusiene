import { z } from "zod";

export const TABLE_STATUSES = ["Available", "Occupied", "Reserved", "Cleaning"] as const;
export type TableStatus = (typeof TABLE_STATUSES)[number];

export const createTableSchema = z.object({
  name: z.string().trim().min(1, "Table name is required").max(50),
  capacity: z.number().int().positive("Capacity must be positive").optional().default(4),
  status: z.enum(TABLE_STATUSES).optional().default("Available"),
});

export type CreateTableInput = z.infer<typeof createTableSchema>;

export const updateTableSchema = z.object({
  name: z.string().trim().min(1).max(50).optional(),
  capacity: z.number().int().positive().optional(),
  status: z.enum(TABLE_STATUSES).optional(),
});

export type UpdateTableInput = z.infer<typeof updateTableSchema>;

export const tableQuerySchema = z.object({
  search: z.string().optional().default(""),
  status: z.enum(TABLE_STATUSES).optional(),
  sortBy: z.enum(["name", "capacity", "status", "createdAt"]).optional().default("name"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("asc"),
  page: z.coerce.number().int().positive().optional().default(1),
  pageSize: z.coerce.number().int().positive().max(100).optional().default(50),
});

export type TableQuery = z.infer<typeof tableQuerySchema>;
