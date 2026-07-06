import { z } from "zod";

/* ── Report Period ── */
export const REPORT_PERIODS = ["daily", "weekly", "monthly"] as const;
export type ReportPeriod = (typeof REPORT_PERIODS)[number];

export const reportPeriodSchema = z.enum(REPORT_PERIODS);

/* ── Date Range Query ── */
export const dateRangeSchema = z.object({
  from: z.string().optional(), // ISO date string
  to: z.string().optional(),   // ISO date string
  period: reportPeriodSchema.optional().default("daily"),
});

export type DateRangeQuery = z.infer<typeof dateRangeSchema>;

/* ── Report Type ── */
export const REPORT_TYPES = [
  "sales",
  "revenue",
  "popular-cuisine",
  "expenses",
  "order-analytics",
  "overview",
] as const;
export type ReportType = (typeof REPORT_TYPES)[number];

export const reportTypeSchema = z.enum(REPORT_TYPES);

/* ── Expense CRUD ── */
export const createExpenseSchema = z.object({
  category: z.string().trim().min(1, "Category is required").max(50),
  description: z.string().trim().min(1, "Description is required").max(200),
  amount: z.number().positive("Amount must be positive"),
  date: z.string().optional(), // ISO date, defaults to now
});

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;

export const expenseQuerySchema = z.object({
  category: z.string().optional(),
  sortBy: z.enum(["date", "amount", "category", "createdAt"]).optional().default("date"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
  page: z.coerce.number().int().positive().optional().default(1),
  pageSize: z.coerce.number().int().positive().max(100).optional().default(50),
});

export type ExpenseQuery = z.infer<typeof expenseQuerySchema>;

/* ── Chart Data Types ── */
export interface SalesDataPoint {
  label: string; // date/hour label
  orders: number;
  revenue: number;
  avgOrderValue: number;
}

export interface PopularCuisineDataPoint {
  name: string; // category name
  quantity: number;
  revenue: number;
  percentage: number;
}

export interface ExpenseDataPoint {
  category: string;
  total: number;
  percentage: number;
}

export interface OrderAnalyticsDataPoint {
  status: string;
  count: number;
  percentage: number;
}

export interface PeakHourDataPoint {
  hour: number;
  orders: number;
  revenue: number;
}

/* ── Overview Summary ── */
export interface ReportOverview {
  totalRevenue: number;
  totalOrders: number;
  avgOrderValue: number;
  totalExpenses: number;
  netProfit: number;
  topCategory: string | null;
  peakHour: number | null;
  periodLabel: string;
}

/* ── Full Report Response ── */
export interface ReportResponse {
  overview: ReportOverview;
  sales: SalesDataPoint[];
  popularCuisine: PopularCuisineDataPoint[];
  expenses: ExpenseDataPoint[];
  orderStatus: OrderAnalyticsDataPoint[];
  peakHours: PeakHourDataPoint[];
}
