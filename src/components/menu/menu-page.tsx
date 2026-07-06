"use client";

import { useState, useEffect, useCallback, useRef, useId } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { useCartStore } from "@/lib/store/cart-store";

/* ── Types ── */
interface Category {
  id: string;
  name: string;
  image: string | null;
  active: boolean;
  sortOrder: number;
}

interface Product {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  price: number;
  available: boolean;
  stock: number;
  rating: number;
  reviewCount: number;
  categoryId: string;
  category: { id: string; name: string };
  createdAt: string;
  updatedAt: string;
}

type SortKey = "name" | "price" | "stock" | "rating" | "createdAt";
type SortDir = "asc" | "desc";

/* ── Helpers ── */
function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}

/* ── Star Rating Display ── */
function StarRating({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" | "lg" }) {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.3 && rating - fullStars < 0.8;
  const emptyStars = 5 - fullStars - (hasHalf ? 1 : 0);
  const id = useId();

  const starSize = size === "lg" ? "h-5 w-5" : size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";

  for (let i = 0; i < fullStars; i++) {
    stars.push(
      <svg key={`full-${i}`} className={`${starSize} text-amber-400`} fill="currentColor" viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    );
  }

  if (hasHalf) {
    const gradientId = `half-${id}`;
    stars.push(
      <svg key="half" className={`${starSize} text-amber-400`} viewBox="0 0 20 20">
        <defs>
          <linearGradient id={gradientId}>
            <stop offset="50%" stopColor="currentColor" />
            <stop offset="50%" stopColor="#D1D5DB" />
          </linearGradient>
        </defs>
        <path fill={`url(#${gradientId})`} d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    );
  }

  for (let i = 0; i < emptyStars; i++) {
    stars.push(
      <svg key={`empty-${i}`} className={`${starSize} text-zinc-300 dark:text-zinc-600`} fill="currentColor" viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    );
  }

  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      {stars}
      <span className="ml-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
        {rating.toFixed(1)}
      </span>
    </div>
  );
}

/* ── Interactive Star Rating Input ── */
function StarRatingInput({
  value,
  onChange,
  disabled = false,
}: {
  value: number;
  onChange: (v: number) => void;
  disabled?: boolean;
}) {
  const [hover, setHover] = useState(0);

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={disabled}
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          className={`transition-all ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:scale-110"}`}
          aria-label={`Rate ${star} star${star !== 1 ? "s" : ""}`}
        >
          <svg
            className={`h-6 w-6 ${
              star <= (hover || value) ? "text-amber-400" : "text-zinc-300 dark:text-zinc-600"
            } transition-colors`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        </button>
      ))}
      {(hover || value) > 0 && (
        <span className="ml-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
          {hover || value}/5
        </span>
      )}
    </div>
  );
}

/* ── Rating Modal ── */
function RatingModal({
  product,
  onClose,
  onRated,
}: {
  product: Product;
  onClose: () => void;
  onRated: () => void;
}) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (rating === 0) {
      setError("Please select a rating");
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const res = await fetch(`/api/products/${product.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment: comment || undefined }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to submit rating");
      }
      onRated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose} onKeyDown={(e) => { if (e.key === "Escape") onClose(); }} role="dialog" aria-modal="true" aria-labelledby="rating-modal-title">
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 20 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-2 flex items-center justify-between">
          <h2 id="rating-modal-title" className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Rate this Item</h2>
          <button onClick={onClose} className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <p className="mb-4 text-sm font-medium text-zinc-700 dark:text-zinc-300">{product.name}</p>

        {error && (
          <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-400">{error}</div>
        )}

        <div className="mb-4 flex justify-center">
          <StarRatingInput value={rating} onChange={setRating} disabled={saving} />
        </div>

        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your thoughts (optional)..."
          rows={3}
          className="w-full rounded-lg border border-zinc-300 p-3 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
        />

        <div className="mt-4 flex justify-end gap-3">
          <button onClick={onClose} className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800">Cancel</button>
          <button onClick={handleSubmit} disabled={saving} className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-amber-400 active:scale-[0.97] disabled:opacity-60">
            {saving ? "Submitting..." : "Submit Rating"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

/* ── Cart Sidebar ── */
function CartSidebar({ onClose }: { onClose: () => void }) {
  const cart = useCartStore();

  return (
    <div className="fixed inset-0 z-50 flex justify-end" onClick={onClose} onKeyDown={(e) => { if (e.key === "Escape") onClose(); }} role="dialog" aria-modal="true" aria-label="Cart">
      <div className="w-full max-w-sm bg-white/80 backdrop-blur-xl dark:bg-zinc-900/80" onClick={(e) => e.stopPropagation()}>
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="flex h-full flex-col border-l border-zinc-200 dark:border-zinc-700"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-4 dark:border-zinc-700">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              Cart ({cart.itemCount()})
            </h2>
            <button onClick={onClose} className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Items */}
          <div className="flex-1 overflow-y-auto px-4 py-4">
            {cart.items.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <svg className="mb-3 h-12 w-12 text-zinc-300 dark:text-zinc-600" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
                </svg>
                <p className="text-sm text-zinc-400 dark:text-zinc-500">Your cart is empty</p>
                <p className="text-xs text-zinc-300 dark:text-zinc-600">Add items from the menu below</p>
              </div>
            ) : (
              <div className="space-y-3">
                {cart.items.map((item) => (
                  <div key={item.productId} className="flex items-center justify-between rounded-lg border border-zinc-100 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-800/50">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">{item.name}</p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">{formatCurrency(item.price)} ea</p>
                    </div>
                    <div className="flex items-center gap-2 ml-3">
                      <div className="flex items-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-600">
                        <button
                          onClick={() => cart.updateQuantity(item.productId, item.quantity - 1)}
                          className="flex h-7 w-7 items-center justify-center text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-l-lg"
                        >
                          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12h-15" />
                          </svg>
                        </button>
                        <span className="flex h-7 w-8 items-center justify-center text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => cart.updateQuantity(item.productId, item.quantity + 1)}
                          className="flex h-7 w-7 items-center justify-center text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-r-lg"
                        >
                          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                          </svg>
                        </button>
                      </div>
                      <span className="w-16 text-right text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                      <button onClick={() => cart.removeItem(item.productId)} className="text-zinc-400 hover:text-red-500">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-zinc-200 px-4 py-4 dark:border-zinc-700">
            <div className="flex justify-between text-sm text-zinc-600 dark:text-zinc-400">
              <span>Subtotal</span>
              <span className="font-medium">{formatCurrency(cart.subtotal())}</span>
            </div>
            <div className="mt-1 flex justify-between text-base font-bold text-zinc-900 dark:text-zinc-50">
              <span>Total</span>
              <span>{formatCurrency(cart.total())}</span>
            </div>
            <button
              onClick={() => { cart.clearCart(); onClose(); }}
              className="mt-3 w-full rounded-lg bg-zinc-100 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
            >
              Clear Cart
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/* ── Toast ── */
function Toast({ toast, onDismiss }: { toast: { message: string; type: "success" | "error" | "info" } | null; onDismiss: () => void }) {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className={cn(
            "fixed right-6 top-20 z-50 flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium shadow-lg backdrop-blur-sm",
            toast.type === "success" && "bg-emerald-600/95 text-white",
            toast.type === "error" && "bg-red-600/95 text-white",
            toast.type === "info" && "bg-blue-600/95 text-white",
          )}
          onClick={onDismiss}
        >
          {toast.message}
          <button onClick={onDismiss} className="ml-1 rounded-md p-0.5 opacity-70 hover:opacity-100">
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ── Quick Stats ── */
function MenuStats({ products, categories }: { products: Product[]; categories: Category[] }) {
  const total = products.length;
  const available = products.filter((p) => p.available).length;
  const topRated = [...products].sort((a, b) => b.rating - a.rating).slice(0, 3);

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
        className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 dark:border-blue-800 dark:bg-blue-900/20"
      >
        <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Total Items</p>
        <p className="mt-1 text-2xl font-bold text-blue-600 dark:text-blue-400">{total}</p>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.05 }}
        className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 dark:border-green-800 dark:bg-green-900/20"
      >
        <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Available</p>
        <p className="mt-1 text-2xl font-bold text-green-600 dark:text-green-400">{available}</p>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.1 }}
        className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-800 dark:bg-amber-900/20"
      >
        <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Top Rated</p>
        <p className="mt-1 text-lg font-bold text-amber-600 dark:text-amber-400 truncate">{topRated[0]?.name || "\u2014"}</p>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.15 }}
        className="rounded-xl border border-purple-200 bg-purple-50 px-4 py-3 dark:border-purple-800 dark:bg-purple-900/20"
      >
        <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Categories</p>
        <p className="mt-1 text-2xl font-bold text-purple-600 dark:text-purple-400">{categories.length}</p>
      </motion.div>
    </div>
  );
}

/* ── Menu Item Card (Grid) ── */
function MenuItemCard({
  product,
  onRate,
}: {
  product: Product;
  onRate: (p: Product) => void;
}) {
  const cart = useCartStore();
  const cartItem = cart.items.find((i) => i.productId === product.id);
  const qty = cartItem?.quantity || 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={cn(
        "group relative overflow-hidden rounded-xl border bg-white shadow-sm transition-all duration-300 hover:shadow-lg dark:bg-zinc-900",
        product.available
          ? "border-zinc-200 dark:border-zinc-700"
          : "border-red-200 bg-red-50/30 dark:border-red-900/50 dark:bg-red-950/10"
      )}
    >
      {/* Image */}
      <div className="relative h-44 w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
        {product.image ? (
          <Image src={product.image} alt={product.name} fill className="object-cover transition-transform duration-500 group-hover:scale-110" unoptimized />
        ) : (
          <div className="flex h-full items-center justify-center">
            <svg className="h-12 w-12 text-zinc-300 dark:text-zinc-600" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        )}
        {/* Availability badge */}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-2">
          {product.stock <= 5 && product.stock > 0 && (
            <span className="rounded-full bg-amber-500/90 px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm backdrop-blur-sm">Low stock: {product.stock}</span>
          )}
          {product.stock === 0 && (
            <span className="rounded-full bg-red-500/90 px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm backdrop-blur-sm">Out of stock</span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Category badge */}
        <span className="mb-2 inline-block rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
          {product.category.name}
        </span>

        <h3 className="text-base font-bold leading-tight text-zinc-900 dark:text-zinc-100">{product.name}</h3>
        {product.description && (
          <p className="mt-1 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400 line-clamp-2">{product.description}</p>
        )}

        {/* Rating */}
        <button
          onClick={(e) => { e.stopPropagation(); onRate(product); }}
          className="mt-1.5 flex items-center gap-1 text-sm text-amber-500 hover:text-amber-400 transition-colors"
          title="Rate this item"
        >
          <span>⭐</span>
          <span className="font-semibold text-amber-600 dark:text-amber-400">{product.rating.toFixed(1)}</span>
          <span className="text-zinc-400 dark:text-zinc-500">({product.reviewCount} {product.reviewCount === 1 ? "review" : "reviews"})</span>
        </button>

        {/* Price + Quantity Selector */}
        <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
          <span className="text-xl font-bold text-zinc-900 dark:text-zinc-100">{formatCurrency(product.price)}</span>

          {product.available && product.stock > 0 ? (
            qty > 0 ? (
              <div className="flex items-center rounded-lg border border-zinc-300 bg-white shadow-sm dark:border-zinc-600 dark:bg-zinc-800">
                <button
                  onClick={() => cart.updateQuantity(product.id, qty - 1)}
                  className="flex h-8 w-8 items-center justify-center text-lg font-bold text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-700 rounded-l-lg"
                  aria-label="Decrease quantity"
                >
                  {"\u2212"}
                </button>
                <span className="flex h-8 w-9 items-center justify-center text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  {qty}
                </span>
                <button
                  onClick={() => cart.addItem({ id: product.id, name: product.name, price: product.price })}
                  className="flex h-8 w-8 items-center justify-center text-lg font-bold text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-700 rounded-r-lg"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            ) : (
              <button
                onClick={() => cart.addItem({ id: product.id, name: product.name, price: product.price })}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-500 active:scale-[0.95]"
                aria-label="Add to cart"
              >
                Add
              </button>
            )
          ) : (
            <span className="text-xs font-medium text-red-500 dark:text-red-400">Unavailable</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

/* ── Menu Item Row (List) ── */
function MenuItemRow({
  product,
  onRate,
}: {
  product: Product;
  onRate: (p: Product) => void;
}) {
  const cart = useCartStore();
  const cartItem = cart.items.find((i) => i.productId === product.id);
  const qty = cartItem?.quantity || 0;

  return (
    <motion.tr
      layout
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 8 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "border-b border-zinc-100 transition-colors dark:border-zinc-800",
        product.available ? "hover:bg-zinc-50 dark:hover:bg-zinc-800/50" : "bg-red-50/30 dark:bg-red-950/10"
      )}
    >
      <td className="whitespace-nowrap px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800">
            {product.image ? <Image src={product.image} alt="" fill className="object-cover" unoptimized /> : (
              <div className="flex h-full items-center justify-center">
                <svg className="h-5 w-5 text-zinc-300 dark:text-zinc-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            )}
          </div>
          <div>
            <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{product.name}</span>
            <button onClick={() => onRate(product)} className="flex items-center gap-1 mt-0.5 hover:opacity-80">
              <StarRating rating={product.rating} size="sm" />
              <span className="text-[10px] text-zinc-400">({product.reviewCount})</span>
            </button>
          </div>
        </div>
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-sm text-zinc-500 dark:text-zinc-400">{product.category.name}</td>
      <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-zinc-900 dark:text-zinc-100">{formatCurrency(product.price)}</td>
      <td className="whitespace-nowrap px-4 py-3">
        <span className="text-xs text-zinc-500 dark:text-zinc-400">{product.description ? product.description.slice(0, 40) + "..." : "\u2014"}</span>
      </td>
      <td className="whitespace-nowrap px-4 py-3">
        {product.available && product.stock > 0 ? (
          <div className="flex items-center gap-1">
            {qty > 0 ? (
              <>
                <button onClick={() => cart.updateQuantity(product.id, qty - 1)}
                  className="flex h-7 w-7 items-center justify-center rounded-l-md border border-zinc-200 text-zinc-500 hover:bg-zinc-100 dark:border-zinc-600 dark:hover:bg-zinc-700"
                >
                  <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12h-15" />
                  </svg>
                </button>
                <span className="flex h-7 w-8 items-center justify-center border-y border-zinc-200 text-xs font-bold text-blue-700 dark:border-zinc-600 dark:text-blue-300">
                  {qty}
                </span>
                <button onClick={() => cart.addItem({ id: product.id, name: product.name, price: product.price })}
                  className="flex h-7 w-7 items-center justify-center rounded-r-md border border-zinc-200 text-zinc-500 hover:bg-zinc-100 dark:border-zinc-600 dark:hover:bg-zinc-700"
                >
                  <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                </button>
              </>
            ) : (
              <button onClick={() => cart.addItem({ id: product.id, name: product.name, price: product.price })}
                className="inline-flex h-7 items-center gap-1 rounded-md bg-blue-600 px-2.5 text-xs font-semibold text-white transition-all hover:bg-blue-500 active:scale-[0.95]"
              >
                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
                </svg>
                Add
              </button>
            )}
          </div>
        ) : (
          <span className="text-xs font-medium text-red-500">Unavailable</span>
        )}
      </td>
    </motion.tr>
  );
}

/* ── Category Section (Grid) ── */
function CategoryGridSection({
  category,
  products,
  onRate,
}: {
  category: Category;
  products: Product[];
  onRate: (p: Product) => void;
}) {
  const [collapsed, setCollapsed] = useState(false);
  if (products.length === 0) return null;

  const avgRating = products.reduce((s, p) => s + p.rating, 0) / products.length;

  return (
    <div className="mb-8">
      <button onClick={() => setCollapsed(!collapsed)}
        className="mb-4 flex w-full items-center justify-between rounded-xl border border-zinc-200 bg-white px-5 py-3.5 shadow-sm transition-all hover:border-zinc-300 hover:shadow-md dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-600"
      >
        <div className="flex items-center gap-3">
          {category.image ? (
            <div className="relative h-10 w-10 overflow-hidden rounded-lg">
              <Image src={category.image} alt="" fill className="object-cover" unoptimized />
            </div>
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-linear-to-br from-blue-500 to-blue-600 text-white shadow-sm">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
              </svg>
            </div>
          )}
          <div className="text-left">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">{category.name}</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {products.length} item{products.length !== 1 ? "s" : ""} {"\u2B50"} {avgRating.toFixed(1)} avg rating
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-400 dark:text-zinc-500">{collapsed ? "Expand" : "Collapse"}</span>
          <motion.svg animate={{ rotate: collapsed ? 0 : 180 }} transition={{ duration: 0.2 }}
            className="h-4 w-4 text-zinc-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
          </motion.svg>
        </div>
      </button>

      <AnimatePresence mode="wait">
        {!collapsed && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }} className="overflow-hidden"
          >
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {products.map((product) => (
                  <MenuItemCard key={product.id} product={product} onRate={onRate} />
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Category Section (List) ── */
function CategoryListSection({
  category,
  products,
  onRate,
}: {
  category: Category;
  products: Product[];
  onRate: (p: Product) => void;
}) {
  const [collapsed, setCollapsed] = useState(false);
  if (products.length === 0) return null;

  return (
    <div className="mb-8">
      <button onClick={() => setCollapsed(!collapsed)}
        className="mb-3 flex w-full items-center justify-between rounded-xl border border-zinc-200 bg-white px-5 py-3 shadow-sm transition-all hover:border-zinc-300 hover:shadow-md dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-600"
      >
        <div className="flex items-center gap-3">
          {category.image ? (
            <div className="relative h-9 w-9 overflow-hidden rounded-lg"><Image src={category.image} alt="" fill className="object-cover" unoptimized /></div>
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-linear-to-br from-blue-500 to-blue-600 text-white shadow-sm">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z\" />
              </svg>
            </div>
          )}
          <div className="text-left"><h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{category.name}</h2><p className="text-[11px] text-zinc-500 dark:text-zinc-400">{products.length} items</p></div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-400 dark:text-zinc-500">{collapsed ? "Show" : "Hide"}</span>
          <motion.svg animate={{ rotate: collapsed ? 0 : 180 }} transition={{ duration: 0.2 }} className="h-4 w-4 text-zinc-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
          </motion.svg>
        </div>
      </button>

      <AnimatePresence mode="wait">
        {!collapsed && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }} className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800/50 dark:text-zinc-400">
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Add to Cart</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence mode="popLayout">
                  {products.map((product) => (
                    <MenuItemRow key={product.id} product={product} onRate={onRate} />
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Sort Selector ── */
function SortSelector({ sortKey, sortDir, onChange }: { sortKey: SortKey; sortDir: SortDir; onChange: (key: SortKey, dir: SortDir) => void }) {
  return (
    <div className="flex items-center gap-2">
      <select value={sortKey} onChange={(e) => onChange(e.target.value as SortKey, sortDir)}
        className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
      >
        <option value="name">Name</option>
        <option value="price">Price</option>
        <option value="stock">Stock</option>
        <option value="rating">Rating</option>
        <option value="createdAt">Recently Added</option>
      </select>
      <button onClick={() => onChange(sortKey, sortDir === "asc" ? "desc" : "asc")}
        className="flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-300 text-zinc-500 transition-colors hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-400 dark:hover:bg-zinc-800"
        title={sortDir === "asc" ? "Ascending" : "Descending"}
      >
        <svg className={cn("h-3.5 w-3.5 transition-transform", sortDir === "desc" && "rotate-180")} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
        </svg>
      </button>
    </div>
  );
}

/* ── Main Menu Page ── */
export function MenuPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [sortKey, setSortKey] = useState<SortKey>("rating");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const [ratingTarget, setRatingTarget] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const cart = useCartStore();

  const showToast = useCallback((message: string, type: "success" | "error" | "info") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [catRes, prodRes] = await Promise.all([
        fetch("/api/categories?pageSize=100&sortBy=sortOrder&sortOrder=asc"),
        fetch("/api/products?pageSize=200"),
      ]);
      const catData = await catRes.json();
      const prodData = await prodRes.json();
      setCategories(catData.items || []);
      setProducts(prodData.items || []);
    } catch {
      showToast("Failed to load menu data", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchData(); }, [fetchData]);

  // Keyboard shortcut: ⌘K to focus search
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); searchRef.current?.focus(); }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Filter, sort & group
  const filteredProducts = products
    .filter(
      (p) =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        (p.description?.toLowerCase().includes(search.toLowerCase()) ?? false)
    )
    .sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      return sortDir === "asc" ? Number(aVal) - Number(bVal) : Number(bVal) - Number(aVal);
    });

  const groupedCategories = categories
    .filter((c) => c.active)
    .map((cat) => ({
      category: cat,
      products: filteredProducts.filter((p) => p.categoryId === cat.id),
    }))
    .filter((g) => g.products.length > 0);

  const uncategorized = filteredProducts.filter(
    (p) => !categories.find((c) => c.id === p.categoryId) || !categories.find((c) => c.id === p.categoryId)?.active
  );

  return (
    <div className="p-6">
      <Toast toast={toast} onDismiss={() => setToast(null)} />

      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">🍽️ Menu</h1>
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
              {loading ? "..." : `${products.length} items`}
            </span>
          </div>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Browse our menu of {products.length} curated dishes across {categories.length} categories
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* View toggle */}
          <div className="flex overflow-hidden rounded-lg border border-zinc-300 dark:border-zinc-600">
            <button onClick={() => setView("grid")}
              className={cn("px-3 py-1.5 text-xs font-medium transition-colors",
                view === "grid" ? "bg-blue-600 text-white" : "bg-white text-zinc-600 hover:bg-zinc-50 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
              )} title="Grid view">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
              </svg>
            </button>
            <button onClick={() => setView("list")}
              className={cn("px-3 py-1.5 text-xs font-medium transition-colors",
                view === "list" ? "bg-blue-600 text-white" : "bg-white text-zinc-600 hover:bg-zinc-50 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
              )} title="List view">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM3.75 12h.007v.008H3.75V12zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm-.375 5.25h.007v.008H3.75v-.008zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
              </svg>
            </button>
          </div>

          {/* Cart Button */}
          <button onClick={() => setCartOpen(true)}
            className="relative inline-flex h-9 items-center gap-1.5 rounded-lg bg-zinc-800 px-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-zinc-700 active:scale-[0.97] dark:bg-zinc-700 dark:hover:bg-zinc-600"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
            </svg>
            <span>Cart</span>
            {cart.itemCount() > 0 ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="ml-1 text-amber-300">{formatCurrency(cart.total())}</span>
                <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white ring-2 ring-white dark:ring-zinc-900">
                  {cart.itemCount()}
                </span>
              </span>
            ) : null}
          </button>
        </div>
      </div>

      {/* Stats */}
      {!loading && products.length > 0 && (
        <div className="mb-5"><MenuStats products={products} categories={categories} /></div>
      )}

      {/* Search + Filters */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input ref={searchRef} type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search menu... (⌘K)"
            className="block w-full rounded-xl border border-zinc-300 bg-white py-2.5 pl-10 pr-4 text-sm shadow-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
        <SortSelector sortKey={sortKey} sortDir={sortDir} onChange={(key, dir) => { setSortKey(key); setSortDir(dir); }} />
      </div>

      {/* Menu Content */}
      {loading ? (
        <div className="space-y-8">
          {[1, 2, 3].map((i) => (
            <div key={i}>
              <div className="mb-4 h-14 w-full animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800" />
              <div className={view === "grid" ? "grid gap-5 sm:grid-cols-2 lg:grid-cols-3" : "space-y-2"}>
                {(view === "grid" ? [1, 2, 3, 4] : [1, 2, 3]).map((j) => (
                  <div key={j} className={view === "grid" ? "h-64 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800" : "h-14 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800"} />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : groupedCategories.length === 0 && uncategorized.length === 0 ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="mb-4 text-6xl opacity-20">📋</div>
          <p className="text-sm text-zinc-400 dark:text-zinc-500">
            {search ? "No menu items match your search." : "The menu is empty."}
          </p>
        </motion.div>
      ) : (
        <>
          {view === "grid" ? (
            groupedCategories.map(({ category, products: catProducts }) => (
              <CategoryGridSection key={category.id} category={category} products={catProducts} onRate={setRatingTarget} />
            ))
          ) : (
            groupedCategories.map(({ category, products: catProducts }) => (
              <CategoryListSection key={category.id} category={category} products={catProducts} onRate={setRatingTarget} />
            ))
          )}
          {uncategorized.length > 0 && (
            view === "grid"
              ? <CategoryGridSection category={{ id: "uncategorized", name: "Uncategorized", image: null, active: true, sortOrder: 999 }} products={uncategorized} onRate={setRatingTarget} />
              : <CategoryListSection category={{ id: "uncategorized", name: "Uncategorized", image: null, active: true, sortOrder: 999 }} products={uncategorized} onRate={setRatingTarget} />
          )}
        </>
      )}

      {/* Cart Sidebar */}
      <AnimatePresence>
        {cartOpen && <CartSidebar onClose={() => setCartOpen(false)} />}
      </AnimatePresence>

      {/* Rating Modal */}
      <AnimatePresence>
        {ratingTarget && (
          <RatingModal product={ratingTarget} onClose={() => setRatingTarget(null)} onRated={fetchData} />
        )}
      </AnimatePresence>
    </div>
  );
}
