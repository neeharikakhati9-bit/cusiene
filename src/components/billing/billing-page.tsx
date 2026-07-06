"use client";

import { useState, useEffect, useCallback, useRef, forwardRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { PAYMENT_METHODS, type PaymentMethod } from "@/lib/billing/schemas";

/* ── Types ── */
interface OrderItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
  product: { id: string; name: string; image: string | null };
}

interface TableRef { id: string; name: string }

interface OrderRecord {
  id: string;
  orderNumber: number;
  status: string;
  tableId: string | null;
  table: TableRef | null;
  customerName: string | null;
  notes: string | null;
  subtotal: number;
  tax: number;
  discount: number;
  discountType: string | null;
  discountLabel: string | null;
  total: number;
  paymentMethod: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
}

/* ── Helpers ── */
function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

/* ── Receipt Component ── */
const Receipt = forwardRef<HTMLDivElement, { order: OrderRecord }>(
  function Receipt({ order }, ref) {
    const discountLabel = order.discountType === "percentage"
      ? `${order.discount}%`
      : order.discountLabel || "Discount";

    return (
      <div ref={ref} className="bg-white p-8 text-black print:p-4" style={{ fontFamily: "'Courier New', monospace" }}>
        {/* Header */}
        <div className="mb-6 text-center">
          <h2 className="text-xl font-bold tracking-tight">RESTAURANT</h2>
          <p className="mt-1 text-xs text-gray-500">123 Main Street · City</p>
          <p className="text-xs text-gray-500">Ph: +1 234 567 890</p>
          <div className="my-3 border-t border-dashed border-gray-300" />
          <p className="text-xs text-gray-600">Order #{order.orderNumber}</p>
          <p className="text-xs text-gray-600">{new Date(order.paidAt || order.createdAt).toLocaleString()}</p>
          {order.table && <p className="text-xs text-gray-600">Table: {order.table.name}</p>}
          {order.customerName && <p className="text-xs text-gray-600">Customer: {order.customerName}</p>}
        </div>

        <div className="mb-4 border-t border-b border-dashed border-gray-300 py-1" />

        {/* Items */}
        <div className="mb-4 space-y-2">
          <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-gray-500">
            <span>Item</span>
            <span>Amount</span>
          </div>
          {order.items.map((item) => (
            <div key={item.id} className="flex justify-between text-sm">
              <div>
                <span className="font-medium">{item.name}</span>
                <span className="ml-2 text-xs text-gray-500">×{item.quantity}</span>
              </div>
              <span className="font-mono">{formatCurrency(item.subtotal)}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-dashed border-gray-300 pt-2" />

        {/* Totals */}
        <div className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Subtotal</span>
            <span className="font-mono">{formatCurrency(order.subtotal)}</span>
          </div>
          {order.tax > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Tax</span>
              <span className="font-mono">{formatCurrency(order.tax)}</span>
            </div>
          )}
          {order.discount > 0 && (
            <div className="flex justify-between text-sm text-green-700">
              <span>{discountLabel}</span>
              <span className="font-mono">−{formatCurrency(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-gray-300 pt-1 text-base font-bold">
            <span>Total</span>
            <span className="font-mono">{formatCurrency(order.total)}</span>
          </div>
        </div>

        <div className="my-4 border-t border-dashed border-gray-300" />

        {/* Payment info */}
        <div className="mb-4 text-center text-xs text-gray-600">
          <p>Payment: {order.paymentMethod || "—"}</p>
          {order.paidAt && <p>Paid: {new Date(order.paidAt).toLocaleString()}</p>}
        </div>

        <div className="text-center text-xs text-gray-400">
          <p>Thank you for your visit!</p>
          <p className="mt-1">——— Powered by Codebuff ———</p>
        </div>
      </div>
    );
  }
);

/* ── Payment Modal ── */
function PaymentModal({
  order,
  onClose,
  onPaid,
}: {
  order: OrderRecord;
  onClose: () => void;
  onPaid: () => void;
}) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash");
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState<"fixed" | "percentage">("fixed");
  const [discountLabel, setDiscountLabel] = useState("");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paidOrder, setPaidOrder] = useState<OrderRecord | null>(null);
  const receiptRef = useRef<HTMLDivElement>(null);

  const discountAmount = discountType === "percentage"
    ? (order.subtotal + order.tax) * (discount / 100)
    : discount;
  const finalTotal = Math.max(0, order.subtotal + order.tax - discountAmount);

  async function handleSubmit() {
    setError(null);
    setProcessing(true);
    try {
      const res = await fetch("/api/billing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.id,
          paymentMethod,
          discount,
          discountType: discount > 0 ? discountType : undefined,
          discountLabel: discount > 0 ? discountLabel : "",
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Payment failed");
      }
      const paid = await res.json();
      setPaidOrder(paid);
      onPaid();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed");
    } finally {
      setProcessing(false);
    }
  }

  function handlePrint() {
    const printWindow = window.open("", "_blank");
    if (!printWindow || !receiptRef.current) return;
    printWindow.document.write(`
      <html><head><title>Receipt #${order.orderNumber}</title>
      <style>
        body { margin: 0; padding: 16px; font-family: 'Courier New', monospace; }
        @media print { body { padding: 0; } }
      </style></head><body>
        ${receiptRef.current.innerHTML}
      </body></html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 500);
  }

  // Confirmation screen after successful payment
  if (paidOrder) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose} onKeyDown={(e) => { if (e.key === "Escape") onClose(); }} role="dialog" aria-modal="true" aria-label="Payment complete">
        <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="text-center"
          >
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
              <svg className="h-8 w-8 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            </div>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">Payment Complete</h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Order #{paidOrder.orderNumber} · {formatCurrency(paidOrder.total)}
            </p>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 capitalize">{paidOrder.paymentMethod}</p>

            {/* Hidden receipt for print */}
            <div className="hidden"><Receipt ref={receiptRef} order={paidOrder} /></div>

            <div className="mt-5 flex gap-3">
              <button onClick={handlePrint} className="flex-1 rounded-lg bg-zinc-800 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-700 dark:hover:bg-zinc-600">
                Print Receipt
              </button>
              <button onClick={onClose} className="flex-1 rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800">
                Close
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose} onKeyDown={(e) => { if (e.key === "Escape") onClose(); }} role="dialog" aria-modal="true" aria-label={`Payment for Order #${order.orderNumber}`}>
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
          Payment — Order #{order.orderNumber}
        </h2>
        {order.table && <p className="text-sm text-zinc-500 dark:text-zinc-400">{order.table.name}</p>}          {error && (
          <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-400" role="alert">{error}</div>
        )}

        {/* Order summary */}
        <div className="mt-4 space-y-2">
          {order.items.map((item) => (
            <div key={item.id} className="flex justify-between text-sm">
              <span className="text-zinc-700 dark:text-zinc-300">
                <span className="font-medium">{item.quantity}×</span> {item.name}
              </span>
              <span className="font-medium text-zinc-900 dark:text-zinc-100">{formatCurrency(item.subtotal)}</span>
            </div>
          ))}
        </div>

        <div className="mt-3 space-y-1 border-t border-zinc-200 pt-2 text-sm dark:border-zinc-700">
          <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
            <span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span>
          </div>
          {order.tax > 0 && (
            <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
              <span>Tax</span><span>{formatCurrency(order.tax)}</span>
            </div>
          )}
          {discount > 0 && (
            <div className="flex justify-between text-green-600 dark:text-green-400">
              <span>{discountLabel || (discountType === "percentage" ? `${discount}% off` : "Discount")}</span>
              <span>−{formatCurrency(discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-zinc-200 pt-1 text-base font-bold text-zinc-900 dark:border-zinc-700 dark:text-zinc-50">
            <span>Total</span><span>{formatCurrency(finalTotal)}</span>
          </div>
        </div>

        {/* Discount */}
        <div className="mt-4 rounded-xl border border-zinc-200 p-3 dark:border-zinc-700">
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Discount</label>
          <div className="mt-2 flex gap-2">
            <input
              type="number" min={0} step={discountType === "percentage" ? 1 : 0.01}
              value={discount}
              onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
              className="w-24 rounded-lg border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              placeholder="0"
            />
            <select
              value={discountType}
              onChange={(e) => { setDiscountType(e.target.value as "fixed" | "percentage"); setDiscount(0); }}
              className="rounded-lg border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            >
              <option value="fixed">$ Fixed</option>
              <option value="percentage">% Off</option>
            </select>
            <input
              type="text"
              value={discountLabel}
              onChange={(e) => setDiscountLabel(e.target.value)}
              className="flex-1 rounded-lg border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              placeholder="Label (optional)"
            />
          </div>
        </div>

        {/* Payment method */}
        <div className="mt-3">
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Payment Method</label>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {PAYMENT_METHODS.map((method) => (
              <button
                key={method}
                onClick={() => setPaymentMethod(method)}
                className={`rounded-xl border-2 px-3 py-3 text-center text-sm font-semibold transition-all ${
                  paymentMethod === method
                    ? "border-blue-500 bg-blue-50 text-blue-700 dark:border-blue-400 dark:bg-blue-900/20 dark:text-blue-300"
                    : "border-zinc-200 text-zinc-600 hover:border-zinc-300 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-600"
                }`}
              >
                {method === "Cash" ? "💵 Cash" : method === "UPI" ? "📱 UPI" : "💳 Card"}
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-5 flex justify-end gap-3">
          <button onClick={onClose} className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={processing}
            className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-500 disabled:opacity-60"
          >
            {processing ? "Processing..." : `Collect ${paymentMethod === "Cash" ? formatCurrency(finalTotal) : "Payment"}`}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Billing Page ── */
export function BillingPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [payingOrder, setPayingOrder] = useState<OrderRecord | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/billing");
      const json = await res.json();
      setOrders(json.items || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  // Refresh every 15s
  useEffect(() => {
    const interval = setInterval(fetchOrders, 15_000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  const totalReady = orders.reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Billing</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {loading ? "Loading..." : `${orders.length} order${orders.length === 1 ? "" : "s"} ready · ${formatCurrency(totalReady)} pending`}
          </p>
        </div>
      </div>

      {/* Orders ready for payment */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="mb-3 text-4xl opacity-30">🧾</div>
          <p className="text-sm text-zinc-400 dark:text-zinc-500">No orders ready for payment.</p>
          <p className="text-xs text-zinc-300 dark:text-zinc-600">Orders must be marked as "Served" before billing.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {orders.map((order) => (
              <motion.div
                key={order.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md dark:border-zinc-700 dark:bg-zinc-900"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-zinc-900 dark:text-zinc-50">#{order.orderNumber}</span>
                    {order.table && (
                      <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                        {order.table.name}
                      </span>
                    )}
                    <span className="text-xs text-zinc-400">{formatTime(order.createdAt)}</span>
                  </div>
                  <div className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                    {order.items.slice(0, 3).map((item) => (
                      <span key={item.id} className="mr-2">{item.quantity}× {item.name}</span>
                    ))}
                    {order.items.length > 3 && <span className="text-xs text-zinc-400">+{order.items.length - 3} more</span>}
                  </div>
                  {order.customerName && (
                    <p className="mt-0.5 text-xs text-zinc-400 dark:text-zinc-500">{order.customerName}</p>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-lg font-bold text-zinc-900 dark:text-zinc-50">{formatCurrency(order.total)}</p>
                    <p className="text-xs text-zinc-400">{order.items.length} item{order.items.length !== 1 ? "s" : ""}</p>
                  </div>
                  <button
                    onClick={() => setPayingOrder(order)}
                    className="rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-green-500 active:scale-[0.97]"
                  >
                    Pay
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Payment modal */}
      {payingOrder && (
        <PaymentModal
          order={payingOrder}
          onClose={() => setPayingOrder(null)}
          onPaid={fetchOrders}
        />
      )}
    </div>
  );
}
