"use client";

import { useState, useEffect, useCallback, memo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { VALID_TRANSITIONS } from "@/lib/orders/schemas";
import { useOrderStore, startOrderPolling, stopOrderPolling, type OrderRecord } from "@/lib/store/order-store";

/* ── Helpers ── */

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; border: string; dot: string }> = {
  Pending:    { label: "Pending",    color: "text-amber-700 dark:text-amber-300", bg: "bg-amber-50 dark:bg-amber-900/20",   border: "border-amber-200 dark:border-amber-800",   dot: "bg-amber-500" },
  Preparing:  { label: "Cooking",    color: "text-blue-700 dark:text-blue-300",   bg: "bg-blue-50 dark:bg-blue-900/20",     border: "border-blue-200 dark:border-blue-800",     dot: "bg-blue-500" },
  Ready:      { label: "Ready",      color: "text-green-700 dark:text-green-300",  bg: "bg-green-50 dark:bg-green-900/20",   border: "border-green-200 dark:border-green-800",   dot: "bg-green-500" },
  Served:     { label: "Served",     color: "text-purple-700 dark:text-purple-300",bg: "bg-purple-50 dark:bg-purple-900/20",  border: "border-purple-200 dark:border-purple-800", dot: "bg-purple-500" },
  Paid:       { label: "Paid",       color: "text-zinc-700 dark:text-zinc-300",    bg: "bg-zinc-50 dark:bg-zinc-800/50",     border: "border-zinc-200 dark:border-zinc-700",     dot: "bg-zinc-500" },
  Cancelled:  { label: "Cancelled",  color: "text-red-700 dark:text-red-300",      bg: "bg-red-50 dark:bg-red-900/20",       border: "border-red-200 dark:border-red-800",       dot: "bg-red-500" },
};

function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

/** Elapsed time display — live-updating. */
function ElapsedTimer({ from, className }: { from: string; className?: string }) {
  const [elapsed, setElapsed] = useState("");

  useEffect(() => {
    function tick() {
      const diff = Date.now() - new Date(from).getTime();
      const mins = Math.floor(diff / 60_000);
      const secs = Math.floor((diff % 60_000) / 1000);
      if (mins < 1) {
        setElapsed(`${secs}s`);
      } else {
        setElapsed(`${mins}m ${secs}s`);
      }
    }
    tick();
    const interval = setInterval(tick, 1_000);
    return () => clearInterval(interval);
  }, [from]);

  return <span className={className}>{elapsed}</span>;
}

/** Compute a priority score (higher = more urgent). */
function priorityScore(order: OrderRecord): number {
  const age = Date.now() - new Date(order.createdAt).getTime();
  // Base priority from age: 1 point per minute waiting
  const agePoints = Math.floor(age / 60_000);
  // Bonus for larger orders (more items)
  const sizePoints = order.items.reduce((s, i) => s + i.quantity, 0) * 2;
  return agePoints + sizePoints;
}

function priorityLabel(score: number): { label: string; className: string } {
  if (score >= 30) return { label: "High", className: "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20" };
  if (score >= 15) return { label: "Medium", className: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20" };
  return { label: "Normal", className: "text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-800/50" };
}

/* ── Kitchen Order Card ── */
const KitchenCard = memo(function KitchenCard({
  order,
  onStatusChange,
  onSelect,
}: {
  order: OrderRecord;
  onStatusChange: (id: string, status: string) => void;
  onSelect: (o: OrderRecord) => void;
}) {
  const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.Pending;
  const transitions = (VALID_TRANSITIONS as Record<string, string[]>)[order.status] || [];
  const priority = priorityScore(order);
  const pLabel = priorityLabel(priority);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: -10 }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
      className={`rounded-xl border-2 bg-white p-4 shadow-sm transition-shadow hover:shadow-md dark:bg-zinc-900 ${
        order.status === "Pending" && priority >= 30
          ? "border-red-300 dark:border-red-700 ring-1 ring-red-200 dark:ring-red-800"
          : cfg.border
      }`}
      role="button"
      tabIndex={0}
      aria-label={`Order #${order.orderNumber} - ${order.items.length} items`}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(order); } }}
    >
      {/* Header row */}
      <div className="mb-2 flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg font-extrabold text-zinc-900 dark:text-zinc-50">#{order.orderNumber}</span>
          {order.table && (
            <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
              {order.table.name}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${pLabel.className}`}>
            {pLabel.label}
          </span>
          <span className={`h-2 w-2 rounded-full ${cfg.dot}`} />
        </div>
      </div>

      {/* Timer + Customer */}
      <div className="mb-2 flex items-center gap-3 text-xs">
        <span className="inline-flex items-center gap-1 font-mono font-bold text-zinc-800 dark:text-zinc-200">
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <ElapsedTimer from={order.createdAt} />
        </span>
        {order.customerName && (
          <span className="text-zinc-400 dark:text-zinc-500">{order.customerName}</span>
        )}
        <span className="text-zinc-400 dark:text-zinc-500">{formatTime(order.createdAt)}</span>
      </div>

      {/* Items */}
      <div className="mb-3 space-y-1">
        {order.items.map((item) => (
          <div key={item.id} className="flex items-center justify-between text-sm">
            <span className="text-zinc-700 dark:text-zinc-300">
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">{item.quantity}×</span> {item.name}
            </span>
          </div>
        ))}
      </div>

      {/* Notes */}
      {order.notes && (
        <div className="mb-2 rounded-lg bg-zinc-50 px-2.5 py-1.5 text-xs italic text-zinc-500 dark:bg-zinc-800/50 dark:text-zinc-400">
          📝 {order.notes}
        </div>
      )}

      {/* Total */}
      <div className="mb-3 border-t border-zinc-100 pt-2 text-right text-sm font-bold text-zinc-900 dark:border-zinc-800 dark:text-zinc-50">
        {formatCurrency(order.total)}
      </div>

      {/* Actions */}
      {transitions.length > 0 && (
        <div className="flex flex-wrap gap-1.5" onClick={(e) => e.stopPropagation()}>
          {transitions
            .filter((s) => s !== "Cancelled") // kitchen never cancels
            .map((next) => {
              const ncfg = STATUS_CONFIG[next] || STATUS_CONFIG.Pending;
              const label =
                next === "Preparing" ? "Accept"
                : next === "Ready" ? "Complete"
                : next === "Served" ? "Serve"
                : next === "Paid" ? "Mark Paid"
                : next;
              return (
                <button
                  key={next}
                  onClick={() => onStatusChange(order.id, next)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all active:scale-95 ${ncfg.bg} ${ncfg.color} hover:opacity-80`}
                >
                  {label}
                </button>
              );
            })}
        </div>
      )}
    </motion.div>
  );
});

/* ── Kitchen Column ── */
function KitchenColumn({
  title,
  status,
  orders,
  color,
  icon,
  onStatusChange,
  onSelect,
}: {
  title: string;
  status: string;
  orders: OrderRecord[];
  color: string;
  icon: React.ReactNode;
  onStatusChange: (id: string, status: string) => void;
  onSelect: (o: OrderRecord) => void;
}) {
  // Sort: highest priority first (for Pending/Preparing)
  const sorted = [...orders].sort((a, b) => priorityScore(b) - priorityScore(a));

  return (
    <div className="flex flex-col rounded-xl border border-zinc-200 bg-zinc-50/50 dark:border-zinc-700 dark:bg-zinc-800/20">
      {/* Column header */}
      <div className={`flex items-center justify-between rounded-t-xl border-b px-4 py-3 ${color === "amber" ? "bg-amber-50 dark:bg-amber-900/10" : color === "blue" ? "bg-blue-50 dark:bg-blue-900/10" : color === "green" ? "bg-green-50 dark:bg-green-900/10" : "bg-zinc-50 dark:bg-zinc-800/30"}`}>
        <div className="flex items-center gap-2">
          {icon}
          <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">{title}</h3>
        </div>
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-zinc-700 shadow-sm dark:bg-zinc-800 dark:text-zinc-300">
          {orders.length}
        </span>
      </div>

      {/* Cards */}
      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        <AnimatePresence mode="popLayout">
          {sorted.map((o) => (
            <KitchenCard key={o.id} order={o} onStatusChange={onStatusChange} onSelect={onSelect} />
          ))}
        </AnimatePresence>
        {orders.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="mb-2 text-3xl opacity-20 dark:opacity-10">
              {status === "Pending" ? "📋" : status === "Preparing" ? "🍳" : status === "Ready" ? "✅" : "📦"}
            </div>
            <p className="text-xs text-zinc-400 dark:text-zinc-600">No {title.toLowerCase()}</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Completed Orders Strip ── */
function CompletedStrip({ orders }: { orders: OrderRecord[] }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayCompleted = orders.filter((o) => {
    const d = new Date(o.updatedAt);
    return d >= today && (o.status === "Paid" || o.status === "Cancelled");
  });

  if (todayCompleted.length === 0) return null;

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900">
      <h3 className="mb-3 text-sm font-semibold text-zinc-600 dark:text-zinc-400">
        Today's Completed · {todayCompleted.length} order{todayCompleted.length !== 1 ? "s" : ""}
      </h3>
      <div className="flex flex-wrap gap-2">
        {todayCompleted.slice(0, 20).map((o) => (
          <span
            key={o.id}
            className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
          >
            #{o.orderNumber}
            <span className="text-zinc-400 dark:text-zinc-500">
              {formatCurrency(o.total)}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ── Main Kitchen Dashboard ── */
export function KitchenPage() {
  const { activeOrders, orderHistory, updateOrderStatus } = useOrderStore();
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);

  // Show brief loading state until first poll completes
  useEffect(() => {
    const timer = setTimeout(() => setInitialLoading(false), 3_000);
    return () => clearTimeout(timer);
  }, []);

  // Start polling on mount, stop on unmount
  useEffect(() => {
    startOrderPolling();
    useOrderStore.getState().fetchOrderHistory();
    const histTimer = setInterval(() => {
      useOrderStore.getState().fetchOrderHistory();
    }, 30_000); // refresh history every 30s
    return () => {
      stopOrderPolling();
      clearInterval(histTimer);
    };
  }, []);

  const handleStatusChange = useCallback(async (id: string, status: string) => {
    await updateOrderStatus(id, status);
  }, [updateOrderStatus]);

  // Separate orders into kitchen-relevant buckets
  const incoming = activeOrders.filter((o) => o.status === "Pending");
  const cooking = activeOrders.filter((o) => o.status === "Preparing");
  const ready = activeOrders.filter((o) => o.status === "Ready");
  const totalActive = activeOrders.length;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Kitchen Dashboard</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {totalActive > 0 ? `${totalActive} active order${totalActive === 1 ? "" : "s"} · ` : ""}
            <span className="font-medium text-amber-600 dark:text-amber-400">{incoming.length} incoming</span>
            {" · "}
            <span className="font-medium text-blue-600 dark:text-blue-400">{cooking.length} cooking</span>
            {" · "}
            <span className="font-medium text-green-600 dark:text-green-400">{ready.length} ready</span>
          </p>
        </div>
      </div>

      {/* Loading state */}
      {initialLoading ? (
        <div className="grid h-[calc(100vh-16rem)] grid-cols-1 gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse rounded-xl border border-zinc-200 bg-zinc-50/50 p-4 dark:border-zinc-700 dark:bg-zinc-800/20">
              <div className="mb-4 h-6 w-24 rounded bg-zinc-200 dark:bg-zinc-700" />
              <div className="space-y-3">
                {[1, 2].map((j) => (
                  <div key={j} className="h-32 rounded-xl bg-zinc-100 dark:bg-zinc-800" />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
      <div className="grid h-[calc(100vh-16rem)] grid-cols-1 gap-4 md:grid-cols-3">
        {/* Incoming */}
        <KitchenColumn
          title="Incoming"
          status="Pending"
          orders={incoming}
          color="amber"
          onStatusChange={handleStatusChange}
          onSelect={setSelectedOrder}
          icon={
            <svg className="h-4 w-4 text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />

        {/* Cooking */}
        <KitchenColumn
          title="Cooking"
          status="Preparing"
          orders={cooking}
          color="blue"
          onStatusChange={handleStatusChange}
          onSelect={setSelectedOrder}
          icon={
            <svg className="h-4 w-4 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42" />
            </svg>
          }
        />

        {/* Ready */}
        <KitchenColumn
          title="Ready"
          status="Ready"
          orders={ready}
          color="green"
          onStatusChange={handleStatusChange}
          onSelect={setSelectedOrder}
          icon={
            <svg className="h-4 w-4 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </div>
      )}

      {/* Completed strip */}
      <div className="mt-4">
        <CompletedStrip orders={[...activeOrders, ...orderHistory]} />
      </div>

      {/* Order Detail Modal (reuse simple version) */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => setSelectedOrder(null)} onKeyDown={(e) => { if (e.key === "Escape") setSelectedOrder(null); }} role="dialog" aria-modal="true" aria-labelledby="kitchen-order-title">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-lg dark:border-zinc-700 dark:bg-zinc-900" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h2 id="kitchen-order-title" className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Order #{selectedOrder.orderNumber}</h2>
                {selectedOrder.table && <p className="text-sm text-zinc-500 dark:text-zinc-400">{selectedOrder.table.name}</p>}
              </div>
              <button autoFocus onClick={() => setSelectedOrder(null)} className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800" aria-label="Close order details">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="mb-3 space-y-2">
              {selectedOrder.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-lg bg-zinc-50 px-3 py-2 dark:bg-zinc-800/50">
                  <span className="text-sm text-zinc-700 dark:text-zinc-300">
                    <span className="font-semibold">{item.quantity}×</span> {item.name}
                  </span>
                  <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{formatCurrency(item.subtotal)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-zinc-200 pt-2 text-right text-base font-bold dark:border-zinc-700">
              Total: {formatCurrency(selectedOrder.total)}
            </div>
            <button
              onClick={() => setSelectedOrder(null)}
              className="mt-4 w-full rounded-lg bg-zinc-800 py-2 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-700 dark:hover:bg-zinc-600"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
