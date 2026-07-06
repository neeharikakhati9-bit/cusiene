"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, Legend,
} from "recharts";

/* ── Types ── */
interface SalesDataPoint {
  label: string;
  orders: number;
  revenue: number;
  avgOrderValue: number;
}

interface PopularCuisineDataPoint {
  name: string;
  quantity: number;
  revenue: number;
  percentage: number;
}

interface ExpenseDataPoint {
  category: string;
  total: number;
  percentage: number;
}

interface OrderAnalyticsDataPoint {
  status: string;
  count: number;
  percentage: number;
}

interface PeakHourDataPoint {
  hour: number;
  orders: number;
  revenue: number;
}

interface ReportOverview {
  totalRevenue: number;
  totalOrders: number;
  avgOrderValue: number;
  totalExpenses: number;
  netProfit: number;
  topCategory: string | null;
  peakHour: number | null;
  periodLabel: string;
}

interface ReportResponse {
  overview: ReportOverview;
  sales: SalesDataPoint[];
  popularCuisine: PopularCuisineDataPoint[];
  expenses: ExpenseDataPoint[];
  orderStatus: OrderAnalyticsDataPoint[];
  peakHours: PeakHourDataPoint[];
}

/* ── Helpers ── */
function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

function formatNumber(n: number) {
  return new Intl.NumberFormat("en-US").format(n);
}

const CHART_COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899", "#14B8A6", "#F97316"];
const STATUS_COLORS: Record<string, string> = {
  Pending: "#F59E0B",
  Preparing: "#3B82F6",
  Ready: "#10B981",
  Served: "#8B5CF6",
  Paid: "#6B7280",
  Cancelled: "#EF4444",
};

/* ── Stat Card ── */
function StatCard({ label, value, change, icon, color }: { label: string; value: string; change?: string; icon: React.ReactNode; color: string }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md dark:border-zinc-700 dark:bg-zinc-900">
      <div className="flex items-center justify-between">
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${color} bg-opacity-10`}>
          {icon}
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold text-zinc-900 dark:text-zinc-50">{value}</p>
      <p className="mt-0.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">{label}</p>
      {change && <p className="mt-1 text-xs font-medium text-green-600 dark:text-green-400">{change}</p>}
    </div>
  );
}

/* ── Period Selector ── */
function PeriodSelector({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const periods = [
    { value: "daily", label: "Daily" },
    { value: "weekly", label: "Weekly" },
    { value: "monthly", label: "Monthly" },
  ];
  return (
    <div className="flex overflow-hidden rounded-lg border border-zinc-300 dark:border-zinc-600">
      {periods.map((p) => (
        <button
          key={p.value}
          onClick={() => onChange(p.value)}
          className={`px-3 py-1.5 text-xs font-medium transition-colors ${
            value === p.value
              ? "bg-blue-600 text-white"
              : "bg-white text-zinc-600 hover:bg-zinc-50 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
          }`}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}

/* ── Loading Skeleton ── */
function AnalyticsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-72 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800" />
        <div className="h-72 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800" />
      </div>
    </div>
  );
}

/* ── Custom Tooltip ── */
function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload) return null;
  return (
    <div className="rounded-lg border border-zinc-200 bg-white/90 p-3 shadow-lg backdrop-blur-sm dark:border-zinc-700 dark:bg-zinc-900/90">
      <p className="mb-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">{label}</p>
      {payload.map((entry: any, i: number) => (
        <p key={i} className="text-sm font-semibold" style={{ color: entry.color }}>
          {entry.name}: {entry.name === "Revenue" || entry.name === "Profit" || entry.name === "Expenses" ? formatCurrency(entry.value) : formatNumber(entry.value)}
        </p>
      ))}
    </div>
  );
}

/* ── Hour Label ── */
function hourLabel(hour: number) {
  if (hour === 0) return "12AM";
  if (hour < 12) return `${hour}AM`;
  if (hour === 12) return "12PM";
  return `${hour - 12}PM`;
}

/* ── Main Analytics Page ── */
export function AnalyticsPage() {
  const [data, setData] = useState<ReportResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("daily");
  const [activeTab, setActiveTab] = useState<"overview" | "orders" | "items">("overview");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/reports?period=${period}`);
      const json = await res.json();
      setData(json);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading && !data) {
    return (
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Analytics</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Loading reports...</p>
        </div>
        <AnalyticsSkeleton />
      </div>
    );
  }

  const overview = data?.overview;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Analytics Dashboard</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {overview?.periodLabel || "Select a period"}
          </p>
        </div>
        <PeriodSelector value={period} onChange={setPeriod} />
      </div>

      {/* Overview Stats */}
      {overview && (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total Revenue"
            value={formatCurrency(overview.totalRevenue)}
            icon={
              <svg className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            color="bg-green-100 dark:bg-green-900/30"
          />
          <StatCard
            label="Total Orders"
            value={formatNumber(overview.totalOrders)}
            icon={
              <svg className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
              </svg>
            }
            color="bg-blue-100 dark:bg-blue-900/30"
          />
          <StatCard
            label="Avg Order Value"
            value={formatCurrency(overview.avgOrderValue)}
            icon={
              <svg className="h-5 w-5 text-amber-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
              </svg>
            }
            color="bg-amber-100 dark:bg-amber-900/30"
          />
          <StatCard
            label="Net Profit"
            value={formatCurrency(overview.netProfit)}
            icon={
              <svg className={`h-5 w-5 ${overview.netProfit >= 0 ? "text-emerald-600" : "text-red-600"}`} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
              </svg>
            }
            color={overview.netProfit >= 0 ? "bg-emerald-100 dark:bg-emerald-900/30" : "bg-red-100 dark:bg-red-900/30"}
          />
        </div>
      )}

      {/* Quick Insights */}
      {overview && (
        <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Top Category</p>
            <p className="mt-1 text-lg font-bold text-zinc-900 dark:text-zinc-50">
              {overview.topCategory || <span className="text-zinc-400">N/A</span>}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Peak Hour</p>
            <p className="mt-1 text-lg font-bold text-zinc-900 dark:text-zinc-50">
              {overview.peakHour !== null ? hourLabel(overview.peakHour) : <span className="text-zinc-400">N/A</span>}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Total Expenses</p>
            <p className="mt-1 text-lg font-bold text-red-600 dark:text-red-400">{formatCurrency(overview.totalExpenses)}</p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6 flex gap-2">
        {[
          { key: "overview" as const, label: "Revenue & Sales" },
          { key: "orders" as const, label: "Order Analytics" },
          { key: "items" as const, label: "Popular Items" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? "bg-blue-600 text-white"
                : "border border-zinc-300 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-400 dark:hover:bg-zinc-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Revenue Chart */}
              <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
                <h3 className="mb-4 text-sm font-semibold text-zinc-700 dark:text-zinc-300">Revenue Trend</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={data?.sales || []}>
                    <defs>
                      <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#9CA3AF" }} interval="preserveStartEnd" />
                    <YAxis tick={{ fontSize: 11, fill: "#9CA3AF" }} tickFormatter={(v) => `$${v}`} />
                    <Tooltip content={<ChartTooltip />} />
                    <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#3B82F6" strokeWidth={2} fill="url(#revenueGradient)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Orders + Avg Order Value */}
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
                  <h3 className="mb-4 text-sm font-semibold text-zinc-700 dark:text-zinc-300">Orders Over Time</h3>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={data?.sales || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                      <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#9CA3AF" }} interval="preserveStartEnd" />
                      <YAxis tick={{ fontSize: 11, fill: "#9CA3AF" }} allowDecimals={false} />
                      <Tooltip content={<ChartTooltip />} />
                      <Bar dataKey="orders" name="Orders" fill="#10B981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
                  <h3 className="mb-4 text-sm font-semibold text-zinc-700 dark:text-zinc-300">Avg Order Value</h3>
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={data?.sales || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                      <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#9CA3AF" }} interval="preserveStartEnd" />
                      <YAxis tick={{ fontSize: 11, fill: "#9CA3AF" }} tickFormatter={(v) => `$${v}`} />
                      <Tooltip content={<ChartTooltip />} />
                      <Line type="monotone" dataKey="avgOrderValue" name="Avg Value" stroke="#8B5CF6" strokeWidth={2} dot={{ fill: "#8B5CF6", r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Peak Hours */}
              {data?.peakHours && data.peakHours.length > 0 && (
                <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
                  <h3 className="mb-4 text-sm font-semibold text-zinc-700 dark:text-zinc-300">Peak Hours (Order Volume)</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={data.peakHours.map((h) => ({ ...h, label: hourLabel(h.hour) }))}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                      <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#9CA3AF" }} />
                      <YAxis tick={{ fontSize: 11, fill: "#9CA3AF" }} allowDecimals={false} />
                      <Tooltip content={<ChartTooltip />} />
                      <Bar dataKey="orders" name="Orders" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}

          {activeTab === "orders" && (
            <div className="space-y-6">
              {/* Order Status Pie */}
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
                  <h3 className="mb-4 text-sm font-semibold text-zinc-700 dark:text-zinc-300">Order Status Breakdown</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={data?.orderStatus || []}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={3}
                        dataKey="count"
                        nameKey="status"
                        label={({ name, percent }: any) => `${name} (${(percent * 100).toFixed(1)}%)`}
                        labelLine={true}
                      >
                        {(data?.orderStatus || []).map((entry, index) => (
                          <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [formatNumber(Number(value)), "Orders"]} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="mt-3 flex flex-wrap justify-center gap-3">
                    {(data?.orderStatus || []).map((s) => (
                      <div key={s.status} className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[s.status] }} />
                        <span className="text-xs text-zinc-600 dark:text-zinc-400">{s.status}: {s.count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Peak Hours Revenue */}
                <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
                  <h3 className="mb-4 text-sm font-semibold text-zinc-700 dark:text-zinc-300">Revenue by Hour</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={(data?.peakHours || []).map((h) => ({ ...h, label: hourLabel(h.hour) }))}>
                      <defs>
                        <linearGradient id="hourRevenueGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                      <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#9CA3AF" }} />
                      <YAxis tick={{ fontSize: 11, fill: "#9CA3AF" }} tickFormatter={(v) => `$${v}`} />
                      <Tooltip content={<ChartTooltip />} />
                      <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#10B981" strokeWidth={2} fill="url(#hourRevenueGradient)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {activeTab === "items" && (
            <div className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-2">
                {/* Popular Items (by quantity) */}
                <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
                  <h3 className="mb-4 text-sm font-semibold text-zinc-700 dark:text-zinc-300">Items Sold by Category</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={data?.popularCuisine || []} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                      <XAxis type="number" tick={{ fontSize: 11, fill: "#9CA3AF" }} allowDecimals={false} />
                      <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "#9CA3AF" }} width={100} />
                      <Tooltip content={<ChartTooltip />} />
                      <Bar dataKey="quantity" name="Sold" fill="#3B82F6" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Revenue by Category */}
                <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
                  <h3 className="mb-4 text-sm font-semibold text-zinc-700 dark:text-zinc-300">Revenue by Category</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={data?.popularCuisine || []}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="revenue"
                        nameKey="name"
                        label={({ name, payload }: any) => `${name} (${payload?.percentage || 0}%)`}
                        labelLine={true}
                      >
                        {(data?.popularCuisine || []).map((entry, index) => (
                          <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [formatCurrency(Number(value)), "Revenue"]} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Category Details Table */}
              <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
                <div className="px-6 py-4">
                  <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Category Details</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-t border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800/50">
                        <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">Category</th>
                        <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500">Items Sold</th>
                        <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500">Revenue</th>
                        <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500">% of Sales</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(data?.popularCuisine || []).map((item, i) => (
                        <tr key={item.name} className="border-b border-zinc-100 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800/50">
                          <td className="px-6 py-3">
                            <div className="flex items-center gap-2">
                              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} />
                              <span className="font-medium text-zinc-900 dark:text-zinc-100">{item.name}</span>
                            </div>
                          </td>
                          <td className="px-6 py-3 text-right font-medium text-zinc-900 dark:text-zinc-100">{formatNumber(item.quantity)}</td>
                          <td className="px-6 py-3 text-right font-medium text-zinc-900 dark:text-zinc-100">{formatCurrency(item.revenue)}</td>
                          <td className="px-6 py-3 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <div className="h-2 w-16 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                                <div className="h-full rounded-full bg-blue-500" style={{ width: `${item.percentage}%` }} />
                              </div>
                              <span className="text-xs font-medium text-zinc-500">{item.percentage}%</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
