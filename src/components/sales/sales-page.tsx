"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, ComposedChart, Line, Area, Legend,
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

const EXPENSE_COLORS = ["#EF4444", "#F59E0B", "#3B82F6", "#8B5CF6", "#10B981", "#EC4899"];
const PROFIT_COLOR = "#10B981";
const REVENUE_COLOR = "#3B82F6";
const EXPENSE_COLOR = "#EF4444";

/* ── Stat Card ── */
function StatCard({ label, value, trend, icon, color, trendColor = "text-green-600" }: {
  label: string; value: string; trend?: string; icon: React.ReactNode; color: string; trendColor?: string;
}) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm transition-all hover:shadow-md dark:border-zinc-700 dark:bg-zinc-900">
      <div className="flex items-center justify-between">
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${color}`}>
          {icon}
        </div>
        {trend && <span className={`text-xs font-semibold ${trendColor}`}>{trend}</span>}
      </div>
      <p className="mt-3 text-2xl font-bold text-zinc-900 dark:text-zinc-50">{value}</p>
      <p className="mt-0.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">{label}</p>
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

/* ── Custom Tooltip ── */
function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload) return null;
  return (
    <div className="rounded-lg border border-zinc-200 bg-white/90 p-3 shadow-lg backdrop-blur-sm dark:border-zinc-700 dark:bg-zinc-900/90">
      <p className="mb-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">{label}</p>
      {payload.map((entry: any, i: number) => (
        <p key={i} className="text-sm font-semibold" style={{ color: entry.color }}>
          {entry.name}: {formatCurrency(entry.value)}
        </p>
      ))}
    </div>
  );
}

/* ── Expense Modal ── */
function ExpenseModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState(0);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const EXPENSE_CATEGORIES = ["Ingredients", "Utilities", "Staff", "Equipment", "Marketing", "Rent", "Supplies", "Other"];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!category || !description || amount <= 0) {
      setError("Please fill in all required fields");
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, description, amount, date }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to create expense");
      }
      onCreated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose} onKeyDown={(e) => { if (e.key === "Escape") onClose(); }} role="dialog" aria-modal="true" aria-labelledby="expense-modal-title">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-lg dark:border-zinc-700 dark:bg-zinc-900" onClick={(e) => e.stopPropagation()}>
        <h2 id="expense-modal-title" className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Add Expense</h2>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-400" role="alert">{error}</div>}

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100">
              <option value="">Select category</option>
              {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Description</label>
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100" placeholder="Monthly rent, ingredient purchase..." />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Amount ($)</label>
              <input type="number" step="0.01" min="0" value={amount} onChange={(e) => setAmount(parseFloat(e.target.value) || 0)} className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100" />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100" />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-500 disabled:opacity-60">
              {saving ? "Adding..." : "Add Expense"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Main Sales Page ── */
export function SalesPage() {
  const [data, setData] = useState<ReportResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("daily");
  const [showExpenseModal, setShowExpenseModal] = useState(false);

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
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Sales Report</h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Loading sales data...</p>
          </div>
        </div>
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800" />
            ))}
          </div>
          <div className="h-80 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800" />
        </div>
      </div>
    );
  }

  const overview = data?.overview;
  const profitMargin = overview && overview.totalRevenue > 0
    ? ((overview.netProfit / overview.totalRevenue) * 100).toFixed(1)
    : "0.0";

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Sales Report</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {overview?.periodLabel || "Select a period"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowExpenseModal(true)}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-zinc-300 px-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Expense
          </button>
          <PeriodSelector value={period} onChange={setPeriod} />
        </div>
      </div>

      {/* Overview Stats */}
      {overview && (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total Revenue"
            value={formatCurrency(overview.totalRevenue)}
            icon={
              <svg className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
              </svg>
            }
            color="bg-blue-100 dark:bg-blue-900/30"
          />
          <StatCard
            label="Total Expenses"
            value={formatCurrency(overview.totalExpenses)}
            icon={
              <svg className="h-5 w-5 text-red-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            color="bg-red-100 dark:bg-red-900/30"
          />
          <StatCard
            label="Net Profit"
            value={formatCurrency(overview.netProfit)}
            trend={`${profitMargin}% margin`}
            icon={
              <svg className="h-5 w-5 text-emerald-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            color="bg-emerald-100 dark:bg-emerald-900/30"
            trendColor={overview.netProfit >= 0 ? "text-emerald-600" : "text-red-600"}
          />
          <StatCard
            label="Total Orders"
            value={formatNumber(overview.totalOrders)}
            icon={
              <svg className="h-5 w-5 text-amber-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
              </svg>
            }
            color="bg-amber-100 dark:bg-amber-900/30"
          />
        </div>
      )}

      {/* Revenue vs Expenses Chart */}
      {data?.sales && data.sales.length > 0 && (
        <div className="mb-6 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
          <h3 className="mb-4 text-sm font-semibold text-zinc-700 dark:text-zinc-300">Revenue vs Expenses</h3>
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={data.sales}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#9CA3AF" }} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 11, fill: "#9CA3AF" }} tickFormatter={(v) => `$${v}`} />
              <Tooltip content={<ChartTooltip />} />
              <Legend />
              <Bar dataKey="revenue" name="Revenue" fill={REVENUE_COLOR} radius={[4, 4, 0, 0]} />
              <Line type="monotone" dataKey="avgOrderValue" name="Avg Order Value" stroke="#F59E0B" strokeWidth={2} strokeDasharray="5 5" dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Expense Breakdown */}
      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        {/* Expense Pie */}
        {data?.expenses && data.expenses.length > 0 && (
          <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
            <h3 className="mb-4 text-sm font-semibold text-zinc-700 dark:text-zinc-300">Expense Breakdown</h3>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={data.expenses}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={95}
                  paddingAngle={3}
                  dataKey="total"
                  nameKey="category"
                  label={({ name, payload }: any) => `${name} (${payload?.percentage || 0}%)`}
                  labelLine={true}
                >
                  {data.expenses.map((_, index) => (
                    <Cell key={index} fill={EXPENSE_COLORS[index % EXPENSE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [formatCurrency(Number(value)), "Amount"]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Profit Summary */}
        {overview && (
          <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
            <h3 className="mb-4 text-sm font-semibold text-zinc-700 dark:text-zinc-300">Profit Summary</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-lg bg-blue-50 p-4 dark:bg-blue-900/10">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Revenue</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Total income from orders</p>
                  </div>
                </div>
                <span className="text-lg font-bold text-blue-700 dark:text-blue-300">{formatCurrency(overview.totalRevenue)}</span>
              </div>

              <div className="flex items-center justify-between rounded-lg bg-red-50 p-4 dark:bg-red-900/10">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Expenses</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Total costs and overhead</p>
                  </div>
                </div>
                <span className="text-lg font-bold text-red-700 dark:text-red-300">{formatCurrency(overview.totalExpenses)}</span>
              </div>

              <div className="flex items-center justify-between rounded-lg bg-emerald-50 p-4 dark:bg-emerald-900/10">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Net Profit</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{profitMargin}% profit margin</p>
                  </div>
                </div>
                <span className={`text-lg font-bold ${overview.netProfit >= 0 ? "text-emerald-700 dark:text-emerald-300" : "text-red-700 dark:text-red-300"}`}>
                  {formatCurrency(overview.netProfit)}
                </span>
              </div>

              {/* Profit Bar */}
              <div className="pt-2">
                <div className="flex justify-between text-xs text-zinc-500 mb-1">
                  <span>0%</span>
                  <span>100%</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      overview.netProfit >= 0 ? "bg-emerald-500" : "bg-red-500"
                    }`}
                    style={{ width: `${Math.min(100, Math.max(5, 50 + parseFloat(profitMargin) * 2))}%` }}
                  />
                </div>
                <p className="mt-1 text-right text-xs text-zinc-400">
                  {profitMargin}% profit margin
                  {overview.topCategory && ` · Top: ${overview.topCategory}`}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Expense Details Table */}
      {data?.expenses && data.expenses.length > 0 && (
        <div className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
          <div className="px-6 py-4">
            <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Expense Details</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-t border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800/50">
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">Category</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500">Amount</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500">% of Total</th>
                </tr>
              </thead>
              <tbody>
                {data.expenses.map((exp, i) => (
                  <tr key={exp.category} className="border-b border-zinc-100 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800/50">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: EXPENSE_COLORS[i % EXPENSE_COLORS.length] }} />
                        <span className="font-medium text-zinc-900 dark:text-zinc-100">{exp.category}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-right font-medium text-red-600 dark:text-red-400">{formatCurrency(exp.total)}</td>
                    <td className="px-6 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="h-2 w-16 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                          <div className="h-full rounded-full bg-red-500" style={{ width: `${exp.percentage}%` }} />
                        </div>
                        <span className="text-xs font-medium text-zinc-500">{exp.percentage}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Expense Modal */}
      {showExpenseModal && <ExpenseModal onClose={() => setShowExpenseModal(false)} onCreated={fetchData} />}
    </div>
  );
}
