import { prisma } from "@/lib/db";
import { Prisma } from "@/generated/client";
import type {
  DateRangeQuery,
  CreateExpenseInput,
  ExpenseQuery,
  SalesDataPoint,
  PopularCuisineDataPoint,
  ExpenseDataPoint,
  OrderAnalyticsDataPoint,
  PeakHourDataPoint,
  ReportOverview,
  ReportResponse,
} from "./schemas";

/* ── Helpers ── */

/** Parse date range from query params, defaulting to last 30 days */
function parseDateRange(query: DateRangeQuery): { from: Date; to: Date } {
  const to = query.to ? new Date(query.to) : new Date();
  const from = query.from
    ? new Date(query.from)
    : new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);
  return { from, to };
}

/** Format a date for chart labels based on period */
function formatDateLabel(date: Date, period: string): string {
  if (period === "hourly") {
    return date.toLocaleTimeString("en-US", { hour: "2-digit", hour12: false });
  }
  if (period === "daily") {
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }
  if (period === "weekly") {
    const weekStart = new Date(date);
    weekStart.setDate(date.getDate() - date.getDay());
    return weekStart.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }
  // monthly
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

/** Bucket a date into a key for grouping */
function bucketKey(date: Date, period: string): string {
  if (period === "daily") {
    return date.toISOString().split("T")[0];
  }
  if (period === "weekly") {
    const d = new Date(date);
    d.setDate(d.getDate() - d.getDay());
    return d.toISOString().split("T")[0];
  }
  // monthly
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

/* ── Sales Report ── */
export async function getSalesReport(query: DateRangeQuery): Promise<SalesDataPoint[]> {
  const { from, to } = parseDateRange(query);
  const period = query.period ?? "daily";

  const orders = await prisma.order.findMany({
    where: {
      status: "Paid",
      createdAt: { gte: from, lte: to },
    },
    select: {
      total: true,
      createdAt: true,
    },
    orderBy: { createdAt: "asc" },
  });

  // Group by bucket
  const buckets = new Map<string, { orders: number; revenue: number }>();
  for (const order of orders) {
    const key = bucketKey(order.createdAt, period);
    const existing = buckets.get(key) ?? { orders: 0, revenue: 0 };
    existing.orders += 1;
    existing.revenue += order.total;
    buckets.set(key, existing);
  }

  // Convert to array
  const result: SalesDataPoint[] = [];
  for (const [key, data] of buckets) {
    result.push({
      label: formatDateLabel(new Date(key + "T12:00:00Z"), period),
      orders: data.orders,
      revenue: Math.round(data.revenue * 100) / 100,
      avgOrderValue: data.orders > 0 ? Math.round((data.revenue / data.orders) * 100) / 100 : 0,
    });
  }

  return result;
}

/* ── Popular Cuisine Report ── */
export async function getPopularCuisineReport(query: DateRangeQuery): Promise<PopularCuisineDataPoint[]> {
  const { from, to } = parseDateRange(query);

  const items = await prisma.orderItem.findMany({
    where: {
      order: {
        status: "Paid",
        createdAt: { gte: from, lte: to },
      },
    },
    select: {
      quantity: true,
      subtotal: true,
      product: {
        select: {
          category: {
            select: { name: true },
          },
        },
      },
    },
  });

  // Group by category
  const categoryMap = new Map<string, { quantity: number; revenue: number }>();
  for (const item of items) {
    const catName = item.product.category.name;
    const existing = categoryMap.get(catName) ?? { quantity: 0, revenue: 0 };
    existing.quantity += item.quantity;
    existing.revenue += item.subtotal;
    categoryMap.set(catName, existing);
  }

  const totalQuantity = [...categoryMap.values()].reduce((s, v) => s + v.quantity, 0);

  const result: PopularCuisineDataPoint[] = [];
  for (const [name, data] of categoryMap) {
    result.push({
      name,
      quantity: data.quantity,
      revenue: Math.round(data.revenue * 100) / 100,
      percentage: totalQuantity > 0 ? Math.round((data.quantity / totalQuantity) * 10000) / 100 : 0,
    });
  }

  return result.sort((a, b) => b.quantity - a.quantity);
}

/* ── Expense Report ── */
export async function getExpenseReport(query: DateRangeQuery): Promise<ExpenseDataPoint[]> {
  const { from, to } = parseDateRange(query);

  const expenses = await prisma.expense.findMany({
    where: {
      date: { gte: from, lte: to },
    },
    select: {
      amount: true,
      category: true,
    },
  });

  // Group by category
  const categoryMap = new Map<string, number>();
  for (const exp of expenses) {
    categoryMap.set(exp.category, (categoryMap.get(exp.category) ?? 0) + exp.amount);
  }

  const total = [...categoryMap.values()].reduce((s, v) => s + v, 0);

  const result: ExpenseDataPoint[] = [];
  for (const [category, catTotal] of categoryMap) {
    result.push({
      category,
      total: Math.round(catTotal * 100) / 100,
      percentage: total > 0 ? Math.round((catTotal / total) * 10000) / 100 : 0,
    });
  }

  return result.sort((a, b) => b.total - a.total);
}

/* ── Order Analytics Report ── */
export async function getOrderAnalyticsReport(query: DateRangeQuery): Promise<{
  statusBreakdown: OrderAnalyticsDataPoint[];
  peakHours: PeakHourDataPoint[];
}> {
  const { from, to } = parseDateRange(query);

  const orders = await prisma.order.findMany({
    where: {
      createdAt: { gte: from, lte: to },
    },
    select: {
      status: true,
      total: true,
      createdAt: true,
    },
  });

  // Status breakdown
  const statusMap = new Map<string, number>();
  for (const order of orders) {
    statusMap.set(order.status, (statusMap.get(order.status) ?? 0) + 1);
  }
  const totalOrders = orders.length;

  const statusBreakdown: OrderAnalyticsDataPoint[] = [];
  for (const [status, count] of statusMap) {
    statusBreakdown.push({
      status,
      count,
      percentage: totalOrders > 0 ? Math.round((count / totalOrders) * 10000) / 100 : 0,
    });
  }
  statusBreakdown.sort((a, b) => b.count - a.count);

  // Peak hours
  const hourMap = new Map<number, { orders: number; revenue: number }>();
  for (let h = 0; h < 24; h++) {
    hourMap.set(h, { orders: 0, revenue: 0 });
  }
  for (const order of orders) {
    const hour = order.createdAt.getHours();
    const existing = hourMap.get(hour)!;
    existing.orders += 1;
    existing.revenue += order.total;
  }

  const peakHours: PeakHourDataPoint[] = [];
  for (const [hour, data] of hourMap) {
    peakHours.push({
      hour,
      orders: data.orders,
      revenue: Math.round(data.revenue * 100) / 100,
    });
  }

  return { statusBreakdown, peakHours };
}

/* ── Full Report ── */
export async function getFullReport(query: DateRangeQuery): Promise<ReportResponse> {
  const { from, to } = parseDateRange(query);
  const period = query.period ?? "daily";

  // Run all queries in parallel
  const [sales, popularCuisine, expenses, orderAnalytics, revenueAgg, expenseAgg] =
    await Promise.all([
      getSalesReport(query),
      getPopularCuisineReport(query),
      getExpenseReport(query),
      getOrderAnalyticsReport(query),
      // Revenue totals
      prisma.order.aggregate({
        where: { status: "Paid", createdAt: { gte: from, lte: to } },
        _sum: { total: true },
        _count: true,
        _avg: { total: true },
      }),
      // Expense totals
      prisma.expense.aggregate({
        where: { date: { gte: from, lte: to } },
        _sum: { amount: true },
      }),
    ]);

  const totalRevenue = revenueAgg._sum.total ?? 0;
  const totalOrders = revenueAgg._count;
  const avgOrderValue = revenueAgg._avg.total ?? 0;
  const totalExpenses = expenseAgg._sum.amount ?? 0;
  const netProfit = totalRevenue - totalExpenses;
  const topCategory = popularCuisine.length > 0 ? popularCuisine[0].name : null;
  const peakHourData = orderAnalytics.peakHours;
  const peakHour =
    peakHourData.length > 0
      ? peakHourData.reduce((max, h) => (h.orders > max.orders ? h : max), peakHourData[0])
          .hour
      : null;

  const periodLabel =
    period === "daily"
      ? `${from.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${to.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`
      : period === "weekly"
        ? `Week of ${from.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`
        : from.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return {
    overview: {
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalOrders,
      avgOrderValue: Math.round(avgOrderValue * 100) / 100,
      totalExpenses: Math.round(totalExpenses * 100) / 100,
      netProfit: Math.round(netProfit * 100) / 100,
      topCategory,
      peakHour,
      periodLabel,
    },
    sales,
    popularCuisine,
    expenses,
    orderStatus: orderAnalytics.statusBreakdown,
    peakHours: orderAnalytics.peakHours,
  };
}

/* ── Expense CRUD ── */

export async function listExpenses(query: ExpenseQuery) {
  const { category, sortBy, sortOrder, page, pageSize } = query;

  const where: Prisma.ExpenseWhereInput = {};
  if (category) {
    where.category = category;
  }

  const [items, total] = await Promise.all([
    prisma.expense.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.expense.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function createExpense(input: CreateExpenseInput) {
  return prisma.expense.create({
    data: {
      category: input.category,
      description: input.description,
      amount: input.amount,
      date: input.date ? new Date(input.date) : new Date(),
    },
  });
}

export async function deleteExpense(id: string): Promise<void> {
  const existing = await prisma.expense.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Expense not found");
  }
  await prisma.expense.delete({ where: { id } });
}
