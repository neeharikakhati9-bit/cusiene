"use client";

import { useState, useEffect, useCallback } from "react";

/* ── Types ── */
interface Customer {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  role: string;
  phone: string | null;
  address: string | null;
  createdAt: string;
  updatedAt: string;
  favoriteCount?: number;
}

interface PaginatedResponse {
  items: Customer[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

type SortField = "name" | "email" | "role" | "createdAt" | "updatedAt";
type SortDir = "asc" | "desc";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

/* ── Sort Icon ── */
function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) {
    return (
      <svg className="h-3 w-3 text-zinc-300 dark:text-zinc-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5L7.5 3m0 0L12 7.5M7.5 3v13.5m13.5 0L16.5 21m0 0L12 16.5m4.5 4.5V7.5" />
      </svg>
    );
  }
  return (
    <svg className={`h-3 w-3 transition-transform ${dir === "asc" ? "" : "rotate-180"}`} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
    </svg>
  );
}

/* ── Table Header ── */
function Th({
  children,
  field,
  currentField,
  dir,
  onSort,
  className = "",
}: {
  children: React.ReactNode;
  field: SortField;
  currentField: SortField;
  dir: SortDir;
  onSort: (field: SortField) => void;
  className?: string;
}) {
  const isActive = currentField === field;
  const sortDirAria = isActive ? (dir === "asc" ? "ascending" : "descending") : "none";
  return (
    <th scope="col" aria-sort={sortDirAria} className={`px-4 py-3 ${className}`}>
      <button
        onClick={() => onSort(field)}
        className={`flex w-full items-center gap-1 text-xs font-semibold uppercase tracking-wider text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300 focus-visible:outline-2 focus-visible:outline-blue-500 focus-visible:outline-offset-2`}
      >
        {children}
        <SortIcon active={isActive} dir={dir} />
      </button>
    </th>
  );
}

/* ── Customer Detail Modal ── */
function CustomerDetailModal({
  customerId,
  onClose,
}: {
  customerId: string;
  onClose: () => void;
}) {
  const [customer, setCustomer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"profile" | "orders" | "favorites" | "loyalty">("profile");
  const [orders, setOrders] = useState<any>(null);
  const [favorites, setFavorites] = useState<any>(null);
  const [loyalty, setLoyalty] = useState<any>(null);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [favoritesLoading, setFavoritesLoading] = useState(false);
  const [loyaltyLoading, setLoyaltyLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/customers/${customerId}`)
      .then((r) => r.json())
      .then(setCustomer)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [customerId]);

  useEffect(() => {
    if (tab === "orders" && !orders && !ordersLoading) {
      setOrdersLoading(true);
      fetch(`/api/customers/${customerId}/orders?pageSize=10`)
        .then((r) => r.json())
        .then(setOrders)
        .catch(() => {})
        .finally(() => setOrdersLoading(false));
    }
    if (tab === "favorites" && !favorites && !favoritesLoading) {
      setFavoritesLoading(true);
      fetch(`/api/customers/${customerId}/favorites?pageSize=10`)
        .then((r) => r.json())
        .then(setFavorites)
        .catch(() => {})
        .finally(() => setFavoritesLoading(false));
    }
    if (tab === "loyalty" && !loyalty && !loyaltyLoading) {
      setLoyaltyLoading(true);
      fetch(`/api/customers/${customerId}/loyalty?pageSize=10`)
        .then((r) => r.json())
        .then(setLoyalty)
        .catch(() => {})
        .finally(() => setLoyaltyLoading(false));
    }
  }, [tab, customerId, orders, favorites, loyalty, ordersLoading, favoritesLoading, loyaltyLoading]);

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose} onKeyDown={(e) => { if (e.key === "Escape") onClose(); }} role="dialog" aria-modal="true" aria-label="Loading">
        <div className="flex items-center gap-3 rounded-2xl bg-white p-6 dark:bg-zinc-900">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-300 border-t-blue-600" />
          <span className="text-sm text-zinc-500">Loading...</span>
        </div>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose} onKeyDown={(e) => { if (e.key === "Escape") onClose(); }} role="dialog" aria-modal="true" aria-label="Customer not found">
        <div className="rounded-2xl bg-white p-6 dark:bg-zinc-900">
          <p className="text-zinc-500">Customer not found</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { key: "profile" as const, label: "Profile" },
    { key: "orders" as const, label: "Orders" },
    { key: "favorites" as const, label: "Favorites" },
    { key: "loyalty" as const, label: "Loyalty Points" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose} onKeyDown={(e) => { if (e.key === "Escape") onClose(); }} role="dialog" aria-modal="true" aria-label={customer?.name ? `Customer: ${customer.name}` : "Customer details"}>
      <div
        className="w-full max-w-3xl rounded-2xl border border-zinc-200 bg-white shadow-lg dark:border-zinc-700 dark:bg-zinc-900 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-zinc-200 p-6 dark:border-zinc-700">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
              {customer.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">{customer.name}</h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">{customer.email}</p>
              <div className="mt-1 flex items-center gap-2 text-xs">
                <span className="inline-flex items-center rounded-full bg-zinc-100 px-2 py-0.5 font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                  {customer.role}
                </span>
                {customer.phone && (
                  <span className="text-zinc-400">{customer.phone}</span>
                )}
              </div>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-zinc-200 px-6 dark:border-zinc-700">
          <div className="flex gap-4">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`border-b-2 px-1 py-3 text-sm font-medium transition-colors ${
                  tab === t.key
                    ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                    : "border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                }`}
              >
                {t.label}
                {t.key === "loyalty" && customer.loyaltyPoints && (
                  <span className="ml-1.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-xs text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                    {customer.loyaltyPoints.balance}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {tab === "profile" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg bg-zinc-50 p-4 dark:bg-zinc-800/50">
                  <span className="text-xs font-medium text-zinc-400 dark:text-zinc-500">Phone</span>
                  <p className="mt-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {customer.phone || <span className="text-zinc-400 italic">Not set</span>}
                  </p>
                </div>
                <div className="rounded-lg bg-zinc-50 p-4 dark:bg-zinc-800/50">
                  <span className="text-xs font-medium text-zinc-400 dark:text-zinc-500">Address</span>
                  <p className="mt-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {customer.address || <span className="text-zinc-400 italic">Not set</span>}
                  </p>
                </div>
                <div className="rounded-lg bg-zinc-50 p-4 dark:bg-zinc-800/50">
                  <span className="text-xs font-medium text-zinc-400 dark:text-zinc-500">Email Verified</span>
                  <p className="mt-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {customer.emailVerified ? (
                      <span className="text-green-600 dark:text-green-400">Yes</span>
                    ) : (
                      <span className="text-amber-600 dark:text-amber-400">No</span>
                    )}
                  </p>
                </div>
                <div className="rounded-lg bg-zinc-50 p-4 dark:bg-zinc-800/50">
                  <span className="text-xs font-medium text-zinc-400 dark:text-zinc-500">Member Since</span>
                  <p className="mt-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {formatDate(customer.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {tab === "orders" && (
            <div>
              {ordersLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-300 border-t-blue-600" />
                </div>
              ) : orders && orders.items.length > 0 ? (
                <div className="space-y-2">
                  {orders.items.map((order: any) => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between rounded-lg border border-zinc-100 bg-zinc-50 px-4 py-3 dark:border-zinc-700 dark:bg-zinc-800/30"
                    >
                      <div>
                        <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          #{order.orderNumber}
                        </span>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-zinc-400">
                          <span>{formatDateTime(order.createdAt)}</span>
                          {order.table && <span>{order.table.name}</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          {formatCurrency(order.total)}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                            order.status === "Paid"
                              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                              : order.status === "Cancelled"
                                ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                                : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-12 text-center text-sm text-zinc-400">No orders found.</p>
              )}
            </div>
          )}

          {tab === "favorites" && (
            <div>
              {favoritesLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-300 border-t-blue-600" />
                </div>
              ) : favorites && favorites.items.length > 0 ? (
                <div className="space-y-2">
                  {favorites.items.map((fav: any) => (
                    <div
                      key={fav.id}
                      className="flex items-center justify-between rounded-lg border border-zinc-100 bg-zinc-50 px-4 py-3 dark:border-zinc-700 dark:bg-zinc-800/30"
                    >
                      <div>
                        <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          #{fav.order.orderNumber}
                        </span>
                        <div className="mt-0.5 text-xs text-zinc-400">
                          {fav.order.items?.length || 0} items · {formatCurrency(fav.order.total)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-zinc-400">
                          Saved {formatDate(fav.createdAt)}
                        </span>
                        <svg className="h-4 w-4 text-red-400" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
                        </svg>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-12 text-center text-sm text-zinc-400">No favorite orders yet.</p>
              )}
            </div>
          )}

          {tab === "loyalty" && (
            <div>
              {loyaltyLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-300 border-t-blue-600" />
                </div>
              ) : loyalty ? (
                <div className="space-y-6">
                  {/* Points Summary */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-900/20">
                      <span className="text-xs font-medium text-amber-600 dark:text-amber-400">Balance</span>
                      <p className="mt-1 text-2xl font-bold text-amber-700 dark:text-amber-300">
                        {loyalty.balance}
                      </p>
                    </div>
                    <div className="rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-900/20">
                      <span className="text-xs font-medium text-green-600 dark:text-green-400">Earned</span>
                      <p className="mt-1 text-2xl font-bold text-green-700 dark:text-green-300">
                        {loyalty.totalEarned}
                      </p>
                    </div>
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
                      <span className="text-xs font-medium text-red-600 dark:text-red-400">Redeemed</span>
                      <p className="mt-1 text-2xl font-bold text-red-700 dark:text-red-300">
                        {loyalty.totalRedeemed}
                      </p>
                    </div>
                  </div>

                  {/* Conversion Rate Info */}
                  <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-700 dark:bg-zinc-800/30">
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                      <strong>Redemption rate:</strong> 100 points = $1.00 discount &middot;{" "}
                      <strong>Minimum redeem:</strong> 100 points &middot;{" "}
                      Earn bonus points on orders over $50!
                    </p>
                  </div>

                  {/* Transaction History */}
                  {loyalty.transactions && loyalty.transactions.length > 0 && (
                    <div>
                      <h3 className="mb-3 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                        Transaction History
                      </h3>
                      <div className="space-y-2">
                        {loyalty.transactions.map((tx: any) => (
                          <div
                            key={tx.id}
                            className="flex items-center justify-between rounded-lg border border-zinc-100 bg-white px-4 py-3 dark:border-zinc-700 dark:bg-zinc-800/30"
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className={`flex h-8 w-8 items-center justify-center rounded-full ${
                                  tx.amount > 0
                                    ? "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
                                    : "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                                }`}
                              >
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                  {tx.amount > 0 ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
                                  ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                                  )}
                                </svg>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                  {tx.type === "earn" ? "Points Earned" : tx.type === "redeem" ? "Points Redeemed" : tx.type}
                                </p>
                                {tx.reference && (
                                  <p className="text-xs text-zinc-400">{tx.reference}</p>
                                )}
                              </div>
                            </div>
                            <div className="text-right">
                              <span
                                className={`text-sm font-semibold ${
                                  tx.amount > 0
                                    ? "text-green-600 dark:text-green-400"
                                    : "text-red-600 dark:text-red-400"
                                }`}
                              >
                                {tx.amount > 0 ? "+" : ""}{tx.amount}
                              </span>
                              <p className="text-xs text-zinc-400">
                                Balance: {tx.balance}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="py-12 text-center text-sm text-zinc-400">
                  No loyalty points data available.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Edit Profile Modal ── */
function EditProfileModal({
  customer,
  onClose,
  onSaved,
}: {
  customer: Customer;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(customer.name);
  const [email, setEmail] = useState(customer.email);
  const [phone, setPhone] = useState(customer.phone || "");
  const [address, setAddress] = useState(customer.address || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const body: Record<string, any> = {};
      if (name !== customer.name) body.name = name;
      if (email !== customer.email) body.email = email;
      if (phone !== (customer.phone || "")) body.phone = phone || null;
      if (address !== (customer.address || "")) body.address = address || null;

      const res = await fetch(`/api/customers/${customer.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to update");
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose} onKeyDown={(e) => { if (e.key === "Escape") onClose(); }} role="dialog" aria-modal="true" aria-labelledby="edit-customer-title">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-lg dark:border-zinc-700 dark:bg-zinc-900" onClick={(e) => e.stopPropagation()}>
        <h2 id="edit-customer-title" className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Edit Customer</h2>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-400" role="alert">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Name</label>
            <input
              type="text" value={name} onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Email</label>
            <input
              type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Phone</label>
            <input
              type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (555) 123-4567"
              className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Address</label>
            <textarea
              value={address} onChange={(e) => setAddress(e.target.value)}
              rows={2}
              placeholder="123 Main St, City, State"
              className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-500 disabled:opacity-60">
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Main Customers Page ── */
export function CustomersPage() {
  const [data, setData] = useState<PaginatedResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortField, setSortField] = useState<SortField>("createdAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<Customer | null>(null);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch customers
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        search: debouncedSearch,
        sortBy: sortField,
        sortOrder: sortDir,
        page: String(page),
        pageSize: "20",
      });
      const res = await fetch(`/api/customers?${params}`);
      const json = await res.json();
      setData(json);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, sortField, sortDir, page]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Customers</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {data ? `${data.total} customer${data.total === 1 ? "" : "s"}` : "Loading..."}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="mb-4">
        <div className="relative max-w-xs">
          <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers..."
            className="block w-full rounded-lg border border-zinc-300 bg-white py-2 pl-10 pr-3 text-sm shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800/50">
                <Th field="name" currentField={sortField} dir={sortDir} onSort={handleSort}>Name</Th>
                <Th field="email" currentField={sortField} dir={sortDir} onSort={handleSort}>Email</Th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Phone</th>
                <Th field="role" currentField={sortField} dir={sortDir} onSort={handleSort}>Role</Th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Status</th>
                <Th field="createdAt" currentField={sortField} dir={sortDir} onSort={handleSort}>Joined</Th>
                <th className="w-28 px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-zinc-100 dark:border-zinc-800">
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 w-3/4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : data && data.items.length > 0 ? (
                data.items.map((customer) => (
                  <tr
                    key={customer.id}
                    className="border-b border-zinc-100 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800/50"
                  >
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setSelectedId(customer.id)}
                        className="flex items-center gap-3 font-medium text-zinc-900 hover:text-blue-600 dark:text-zinc-100 dark:hover:text-blue-400"
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                          {customer.name.charAt(0).toUpperCase()}
                        </div>
                        {customer.name}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{customer.email}</td>
                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                      {customer.phone || <span className="text-zinc-400">&mdash;</span>}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                        {customer.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                          customer.emailVerified
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                            : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
                        }`}
                      >
                        {customer.emailVerified ? "Verified" : "Pending"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-zinc-500 dark:text-zinc-400">
                      {formatDate(customer.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setSelectedId(customer.id)}
                          className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-blue-600 dark:hover:bg-zinc-800 dark:hover:text-blue-400"
                          title="View details"
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => setEditTarget(customer)}
                          className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
                          title="Edit"
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm text-zinc-400 dark:text-zinc-500">
                    {search ? "No customers match your search." : "No customers yet."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-zinc-200 px-4 py-3 dark:border-zinc-700">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Page {data.page} of {data.totalPages}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Previous
              </button>
              <button
                onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                disabled={page >= data.totalPages}
                className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedId && (
        <CustomerDetailModal customerId={selectedId} onClose={() => setSelectedId(null)} />
      )}

      {/* Edit Profile Modal */}
      {editTarget && (
        <EditProfileModal customer={editTarget} onClose={() => setEditTarget(null)} onSaved={fetchData} />
      )}
    </div>
  );
}
