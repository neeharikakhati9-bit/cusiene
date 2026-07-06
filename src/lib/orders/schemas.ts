import { z } from "zod";

export const ORDER_STATUSES = [
  "Pending",
  "Preparing",
  "Ready",
  "Served",
  "Paid",
  "Cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Valid forward transitions for the state machine. */
export const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  Pending: ["Preparing", "Cancelled"],
  Preparing: ["Ready", "Cancelled"],
  Ready: ["Served"],
  Served: ["Paid"],
  Paid: [],
  Cancelled: [],
};

/* ── Create ── */
export const orderItemSchema = z.object({
  productId: z.string().min(1, "Product is required"),
  quantity: z.number().int().positive("Quantity must be at least 1"),
});

export const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1, "At least one item is required"),
  tableId: z.string().optional().nullable(),
  customerName: z.string().trim().optional().default(""),
  notes: z.string().trim().optional().default(""),
  tax: z.number().nonnegative().optional().default(0),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

/* ── Update (status transition) ── */
export const updateOrderSchema = z.object({
  status: z.enum(["Preparing", "Ready", "Served", "Paid", "Cancelled"]),
  notes: z.string().optional(),
  customerName: z.string().optional(),
  tableId: z.string().optional().nullable(),
});

export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;

/* ── Query ── */
export const orderQuerySchema = z.object({
  search: z.string().optional().default(""),
  status: z.string().optional(), // "active" | "completed" | specific status
  tableId: z.string().optional(),
  sortBy: z.enum(["createdAt", "orderNumber", "status", "total", "updatedAt"]).optional().default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
  page: z.coerce.number().int().positive().optional().default(1),
  pageSize: z.coerce.number().int().positive().max(100).optional().default(50),
});

export type OrderQuery = z.infer<typeof orderQuerySchema>;
