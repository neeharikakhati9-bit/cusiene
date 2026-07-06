"use client";

import { useState, useEffect, useCallback, memo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "motion/react";
import { createOrderSchema, ORDER_STATUSES, VALID_TRANSITIONS, type OrderStatus, type CreateOrderInput } from "@/lib/orders/schemas";
import { useCartStore } from "@/lib/store/cart-store";
import { useOrderStore, startOrderPolling, stopOrderPolling, type OrderRecord } from "@/lib/store/order-store";

/* ── Helpers ── */

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; border: string; dot: string }> = {
  Pending:    { label: "Pending",    color: "text-amber-700 dark:text-amber-300", bg: "bg-amber-50 dark:bg-amber-900/20",   border: "border-amber-200 dark:border-amber-800",   dot: "bg-amber-500" },
  Preparing:  { label: "Preparing",  color: "text-blue-700 dark:text-blue-300",   bg: "bg-blue-50 dark:bg-blue-900/20",     border: "border-blue-200 dark:border-blue-800",     dot: "bg-blue-500" },
  Ready:      { label: "Ready",      color: "text-green-700 dark:text-green-300",  bg: "bg-green-50 dark:bg-green-900/20",   border: "border-green-200 dark:border-green-800",   dot: "bg-green-500" },
  Served:     { label: "Served",     color: "text-purple-700 dark:text-purple-300",bg: "bg-purple-50 dark:bg-purple-900/20",  border: "border-purple-200 dark:border-purple-800", dot: "bg-purple-500" },
  Paid:       { label: "Paid",       color: "text-zinc-700 dark:text-zinc-300",    bg: "bg-zinc-50 dark:bg-zinc-800/50",     border: "border-zinc-200 dark:border-zinc-700",     dot: "bg-zinc-500" },
  Cancelled:  { label: "Cancelled",  color: "text-red-700 dark:text-red-300",      bg: "bg-red-50 dark:bg-red-900/20",       border: "border-red-200 dark:border-red-800",       dot: "bg-red-500" },
};

function StatusBadge({ status, size = "sm" }: { status: string; size?: "sm" | "lg" }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.Pending;
  const s = size === "lg" ? "px-3 py-1 text-sm" : "px-2 py-0.5 text-xs";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-medium ${s} ${cfg.bg} ${cfg.color}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

/* ── Order Card ── */
const OrderCard = memo(function OrderCard({ order, onStatusChange, onSelect }: { order: OrderRecord; onStatusChange: (id: string, status: string) => void; onSelect: (o: OrderRecord) => void }) {
  const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.Pending;
  const transitions = (VALID_TRANSITIONS as Record<string, string[]>)[order.status] || [];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className={`cursor-pointer rounded-xl border-2 bg-white p-4 shadow-sm transition-shadow hover:shadow-md dark:bg-zinc-900 ${cfg.border}`}
      onClick={() => onSelect(order)}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(order); } }}
      role="button"
      tabIndex={0}
      aria-label={`Order #${order.orderNumber} - ${formatCurrency(order.total)}`}
    >
      {/* Header */}
      <div className="mb-2 flex items-start justify-between">
        <div>
          <span className="text-lg font-bold text-zinc-900 dark:text-zinc-50">#{order.orderNumber}</span>
          {order.table && <span className="ml-2 text-sm text-zinc-500 dark:text-zinc-400">{order.table.name}</span>}
        </div>
        <StatusBadge status={order.status} />
      </div>

      {/* Customer / Time */}
      <div className="mb-2 flex items-center gap-2 text-xs text-zinc-400 dark:text-zinc-500">
        {order.customerName && <span>{order.customerName}</span>}
        <span>{formatTime(order.createdAt)}</span>
        <span className="font-mono">{order.items.length} item{order.items.length !== 1 ? "s" : ""}</span>
      </div>

      {/* Items preview */}
      <div className="mb-3 text-sm text-zinc-600 dark:text-zinc-400">
        {order.items.slice(0, 3).map((item) => (
          <span key={item.id} className="mr-2 inline-block">
            {item.quantity}× {item.name}
          </span>
        ))}
        {order.items.length > 3 && <span className="text-xs text-zinc-400">+{order.items.length - 3} more</span>}
      </div>

      {/* Total */}
      <div className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">{formatCurrency(order.total)}</div>

      {/* Action buttons */}
      {transitions.length > 0 && (
        <div className="flex flex-wrap gap-1.5" onClick={(e) => e.stopPropagation()}>
          {transitions.map((next) => {
            const ncfg = STATUS_CONFIG[next] || STATUS_CONFIG.Pending;
            return (
              <button
                key={next}
                onClick={() => onStatusChange(order.id, next)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${ncfg.bg} ${ncfg.color} hover:opacity-80`}
              >
                {next === "Cancelled" ? "Cancel" : next}
              </button>
            );
          })}
        </div>
      )}
    </motion.div>
  );
});

/* ── Active Orders Board ── */
function ActiveOrdersBoard({ orders, onStatusChange, onSelect }: { orders: OrderRecord[]; onStatusChange: (id: string, status: string) => void; onSelect: (o: OrderRecord) => void }) {
  const columns = ["Pending", "Preparing", "Ready", "Served"];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {columns.map((status) => {
        const colOrders = orders.filter((o) => o.status === status);
        const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.Pending;
        return (
          <div key={status} className="rounded-xl border border-zinc-200 bg-zinc-50/50 p-3 dark:border-zinc-700 dark:bg-zinc-800/30">
            <div className="mb-3 flex items-center justify-between">
              <h3 className={`text-sm font-semibold ${cfg.color}`}>{cfg.label}</h3>
              <span className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-xs font-medium ${cfg.bg} ${cfg.color}`}>
                {colOrders.length}
              </span>
            </div>
            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {colOrders.map((o) => (
                  <OrderCard key={o.id} order={o} onStatusChange={onStatusChange} onSelect={onSelect} />
                ))}
              </AnimatePresence>
              {colOrders.length === 0 && (
                <p className="py-8 text-center text-xs text-zinc-400 dark:text-zinc-500">No orders</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ── Order Detail Modal ── */
function OrderDetailModal({ order, onClose, onStatusChange }: { order: OrderRecord; onClose: () => void; onStatusChange: (id: string, status: string) => void }) {
  const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.Pending;
  const transitions = (VALID_TRANSITIONS as Record<string, string[]>)[order.status] || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose} onKeyDown={(e) => { if (e.key === "Escape") onClose(); }} role="dialog" aria-modal="true" aria-label={`Order #${order.orderNumber}`}>
      <div className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Order #{order.orderNumber}</h2>
            <div className="mt-1 flex items-center gap-2">
              <StatusBadge status={order.status} size="lg" />
              {order.table && <span className="text-sm text-zinc-500 dark:text-zinc-400">{order.table.name}</span>}
            </div>
          </div>
          <button autoFocus onClick={onClose} className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800" aria-label="Close order details">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Order info */}
        <div className="mb-4 grid grid-cols-2 gap-3 text-sm">
          <div>
            <span className="text-zinc-500 dark:text-zinc-400">Customer</span>
            <p className="font-medium text-zinc-900 dark:text-zinc-100">{order.customerName || "Walk-in"}</p>
          </div>
          <div>
            <span className="text-zinc-500 dark:text-zinc-400">Time</span>
            <p className="font-medium text-zinc-900 dark:text-zinc-100">{new Date(order.createdAt).toLocaleString()}</p>
          </div>
          {order.notes && (
            <div className="col-span-2">
              <span className="text-zinc-500 dark:text-zinc-400">Notes</span>
              <p className="font-medium text-zinc-900 dark:text-zinc-100">{order.notes}</p>
            </div>
          )}
        </div>

        {/* Items */}
        <div className="mb-4">
          <h3 className="mb-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300">Items</h3>
          <div className="space-y-2">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-lg bg-zinc-50 px-3 py-2 dark:bg-zinc-800/50">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{item.quantity}×</span>
                  <span className="text-sm text-zinc-700 dark:text-zinc-300">{item.name}</span>
                </div>
                <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{formatCurrency(item.subtotal)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Totals */}
        <div className="mb-4 border-t border-zinc-200 pt-3 dark:border-zinc-700">
          <div className="flex justify-between text-sm text-zinc-500 dark:text-zinc-400">
            <span>Subtotal</span>
            <span>{formatCurrency(order.subtotal)}</span>
          </div>
          {order.tax > 0 && (
            <div className="flex justify-between text-sm text-zinc-500 dark:text-zinc-400">
              <span>Tax</span>
              <span>{formatCurrency(order.tax)}</span>
            </div>
          )}
          <div className="mt-1 flex justify-between text-base font-bold text-zinc-900 dark:text-zinc-50">
            <span>Total</span>
            <span>{formatCurrency(order.total)}</span>
          </div>
        </div>

        {/* Actions */}
        {transitions.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {transitions.map((next) => {
              const ncfg = STATUS_CONFIG[next] || STATUS_CONFIG.Pending;
              return (
                <button
                  key={next}
                  autoFocus
                  onClick={() => { onStatusChange(order.id, next); onClose(); }}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${next === "Cancelled" ? "bg-red-600 text-white hover:bg-red-500" : `${ncfg.bg} ${ncfg.color} hover:opacity-80`}`}
                >
                  {next === "Cancelled" ? "Cancel Order" : `Mark as ${next}`}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── New Order Modal (with Cart Store) ── */
function NewOrderModal({ tables, products, onClose, onCreated }: { tables: { id: string; name: string }[]; products: { id: string; name: string; price: number }[]; onClose: () => void; onCreated: () => void }) {
  const cart = useCartStore();
  const orderStore = useOrderStore();
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const filteredProducts = products.filter(
    (p) => p.name.toLowerCase().includes(search.toLowerCase())
  );

  async function handleSubmit() {
    if (cart.items.length === 0) {
      setError("Add at least one item to the order");
      return;
    }
    setError(null);
    setCreating(true);
    try {
      const result = await orderStore.createOrder({
        items: cart.items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        tableId: cart.tableId,
        customerName: cart.customerName || undefined,
        notes: cart.notes || undefined,
        tax: cart.tax,
      });
      if (result) {
        cart.clearCart();
        onCreated();
        onClose();
      } else if (orderStore.error) {
        setError(orderStore.error);
      }
    } catch {
      setError("Failed to create order");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose} onKeyDown={(e) => { if (e.key === "Escape") onClose(); }} role="dialog" aria-modal="true" aria-labelledby="new-order-title">
      <div className="w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white p-6 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <h2 id="new-order-title" className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">New Order</h2>          {error && (
          <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-400" role="alert">{error}</div>
        )}

        {/* Order details */}
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="order-table" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Table</label>
            <select
              id="order-table"
              value={cart.tableId || ""}
              onChange={(e) => cart.setTableId(e.target.value || null)}
              className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            >
              <option value="">Walk-in / To-go</option>
              {tables.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="order-customer" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Customer</label>
            <input
              id="order-customer"
              type="text" value={cart.customerName}
              onChange={(e) => cart.setCustomerName(e.target.value)}
              placeholder="Walk-in"
              className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </div>
          <div>
            <label htmlFor="order-tax" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Tax ($)</label>
            <input
              id="order-tax"
              type="number" min={0} step={0.01}
              value={cart.tax}
              onChange={(e) => cart.setTax(parseFloat(e.target.value) || 0)}
              className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="order-notes" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Notes</label>
            <input
              id="order-notes"
              type="text" value={cart.notes}
              onChange={(e) => cart.setNotes(e.target.value)}
              placeholder="Any special instructions..."
              className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </div>
        </div>

        {/* Product search + add */}
        <div className="mt-4">
          <label htmlFor="order-product-search" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Add Items</label>
          <input
            id="order-product-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
          />
          <div className="mt-2 max-h-40 overflow-y-auto rounded-lg border border-zinc-200 dark:border-zinc-700">
            {filteredProducts.length === 0 ? (
              <p className="p-3 text-sm text-zinc-400 dark:text-zinc-500">No products found</p>
            ) : (
              filteredProducts.map((p) => (
                <button
                  key={p.id}
                  onClick={() => cart.addItem(p)}
                  className="flex w-full items-center justify-between px-3 py-2 text-sm transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800"
                >
                  <span className="text-zinc-700 dark:text-zinc-300">{p.name}</span>
                  <span className="text-zinc-500 dark:text-zinc-400">{formatCurrency(p.price)}</span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Cart items */}
        {cart.items.length > 0 && (
          <div className="mt-4">
            <h3 className="mb-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              Order Items ({cart.itemCount()} items)
            </h3>
            <div className="space-y-2">
              {cart.items.map((item) => (
                <div key={item.productId} className="flex items-center justify-between rounded-lg bg-zinc-50 px-3 py-2 dark:bg-zinc-800/50">
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-zinc-700 dark:text-zinc-300">{item.name}</span>
                    <span className="text-xs text-zinc-400">{formatCurrency(item.price)} ea</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => cart.updateQuantity(item.productId, item.quantity - 1)}
                        className="flex h-6 w-6 items-center justify-center rounded text-xs text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                      >
                        −
                      </button>
                      <span className="w-6 text-center text-sm font-medium text-zinc-900 dark:text-zinc-100">{item.quantity}</span>
                      <button
                        onClick={() => cart.updateQuantity(item.productId, item.quantity + 1)}
                        className="flex h-6 w-6 items-center justify-center rounded text-xs text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                      >
                        +
                      </button>
                    </div>
                    <span className="w-16 text-right text-sm font-medium text-zinc-900 dark:text-zinc-100">{formatCurrency(item.price * item.quantity)}</span>
                    <button
                      onClick={() => cart.removeItem(item.productId)}
                      className="ml-1 text-zinc-400 hover:text-red-500"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between border-t border-zinc-200 pt-2 text-sm font-semibold dark:border-zinc-700">
              <span className="text-zinc-500 dark:text-zinc-400">Subtotal</span>
              <span className="text-zinc-900 dark:text-zinc-100">{formatCurrency(cart.subtotal())}</span>
            </div>
            {cart.tax > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-zinc-500 dark:text-zinc-400">Tax</span>
                <span className="text-zinc-900 dark:text-zinc-100">{formatCurrency(cart.tax)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-zinc-200 pt-1 text-base font-bold dark:border-zinc-700">
              <span className="text-zinc-900 dark:text-zinc-50">Total</span>
              <span className="text-zinc-900 dark:text-zinc-50">{formatCurrency(cart.total())}</span>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="mt-5 flex justify-end gap-3">
          <button onClick={() => { onClose(); }} className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={creating || cart.items.length === 0}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 disabled:opacity-60"
          >
            {creating ? "Creating..." : `Place Order (${formatCurrency(cart.total())})`}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Order History Table ── */
function OrderHistory({ orders, isLoading, onSelect }: { orders: OrderRecord[]; isLoading: boolean; onSelect: (o: OrderRecord) => void }) {
  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800" />
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return <p className="py-12 text-center text-sm text-zinc-400 dark:text-zinc-500">No completed orders yet.</p>;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800/50">
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-zinc-500 dark:text-zinc-400">#</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-zinc-500 dark:text-zinc-400">Status</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-zinc-500 dark:text-zinc-400">Table</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-zinc-500 dark:text-zinc-400">Customer</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-zinc-500 dark:text-zinc-400">Items</th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-zinc-500 dark:text-zinc-400">Total</th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-zinc-500 dark:text-zinc-400">Time</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr
              key={o.id}
              onClick={() => onSelect(o)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(o); } }}
              tabIndex={0}
              role="button"
              aria-label={`View order #${o.orderNumber}`}
              className="cursor-pointer border-b border-zinc-100 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800/50"
            >
              <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">#{o.orderNumber}</td>
              <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
              <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400">{o.table?.name || "—"}</td>
              <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400">{o.customerName || "Walk-in"}</td>
              <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400">{o.items.length}</td>
              <td className="px-4 py-3 text-right font-medium text-zinc-900 dark:text-zinc-100">{formatCurrency(o.total)}</td>
              <td className="px-4 py-3 text-right text-xs text-zinc-400 dark:text-zinc-500">{new Date(o.updatedAt).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── Main Page ── */
export function OrdersPage() {
  const { activeOrders, orderHistory, isLoading: histLoading, updateOrderStatus } = useOrderStore();
  const [view, setView] = useState<"board" | "history">("board");
  const [showNewOrder, setShowNewOrder] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [tables, setTables] = useState<{ id: string; name: string }[]>([]);
  const [products, setProducts] = useState<{ id: string; name: string; price: number }[]>([]);

  // Start polling on mount, stop on unmount
  useEffect(() => {
    startOrderPolling();
    return () => stopOrderPolling();
  }, []);

  // Fetch tables + products for new order modal
  useEffect(() => {
    fetch("/api/tables?pageSize=100").then((r) => r.json()).then((d) => setTables(d.items || [])).catch(() => {});
    fetch("/api/products?pageSize=100&available=true").then((r) => r.json()).then((d) => setProducts(d.items?.map((p: { id: string; name: string; price: number }) => ({ id: p.id, name: p.name, price: p.price })) || [])).catch(() => {});
  }, []);

  const handleStatusChange = useCallback(async (id: string, status: string) => {
    await updateOrderStatus(id, status);
  }, [updateOrderStatus]);

  const activeCount = activeOrders.length;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Orders</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {activeCount > 0 ? `${activeCount} active order${activeCount === 1 ? "" : "s"}` : "No active orders"}
          </p>
        </div>
        <button
          onClick={() => setShowNewOrder(true)}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-blue-500 active:scale-[0.98]"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          New Order
        </button>
      </div>

      {/* View toggle */}
      <div className="mb-6 flex gap-2">
        <button
          onClick={() => setView("board")}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${view === "board" ? "bg-blue-600 text-white" : "border border-zinc-300 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-400 dark:hover:bg-zinc-800"}`}
        >
          Active Board ({activeCount})
        </button>
        <button
          onClick={() => { setView("history"); useOrderStore.getState().fetchOrderHistory(); }}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${view === "history" ? "bg-blue-600 text-white" : "border border-zinc-300 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-400 dark:hover:bg-zinc-800"}`}
        >
          History
        </button>
      </div>

      {/* Content */}
      {view === "board" ? (
        <ActiveOrdersBoard orders={activeOrders} onStatusChange={handleStatusChange} onSelect={setSelectedOrder} />
      ) : (
        <OrderHistory orders={orderHistory} isLoading={histLoading} onSelect={(o) => { setSelectedOrder(o); useOrderStore.getState().fetchOrderHistory(); }} />
      )}

      {/* Modals */}
      {showNewOrder && (
        <NewOrderModal
          tables={tables}
          products={products}
          onClose={() => setShowNewOrder(false)}
          onCreated={() => {
            useOrderStore.getState().fetchActiveOrders();
            useOrderStore.getState().fetchOrderHistory();
          }}
        />
      )}
      {selectedOrder && (
        <OrderDetailModal order={selectedOrder} onClose={() => setSelectedOrder(null)} onStatusChange={handleStatusChange} />
      )}
    </div>
  );
}
