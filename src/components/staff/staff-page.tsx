"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";

/* ── Types ── */
interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: string;
  phone: string | null;
  createdAt: string;
  updatedAt: string;
}

interface PaginatedResponse {
  items: StaffMember[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

type SortField = "name" | "email" | "role" | "createdAt";
type SortDir = "asc" | "desc";

const ROLES = ["admin", "manager", "chef", "cashier", "customer"] as const;

/* ── Helpers ── */
const ROLE_CONFIG: Record<string, { label: string; color: string; bg: string; icon: string }> = {
  admin: { label: "Admin", color: "text-purple-700 dark:text-purple-300", bg: "bg-purple-100 dark:bg-purple-900/30", icon: "🛡️" },
  manager: { label: "Manager", color: "text-blue-700 dark:text-blue-300", bg: "bg-blue-100 dark:bg-blue-900/30", icon: "👔" },
  chef: { label: "Chef", color: "text-orange-700 dark:text-orange-300", bg: "bg-orange-100 dark:bg-orange-900/30", icon: "👨‍🍳" },
  cashier: { label: "Cashier", color: "text-green-700 dark:text-green-300", bg: "bg-green-100 dark:bg-green-900/30", icon: "💳" },
  customer: { label: "Customer", color: "text-zinc-600 dark:text-zinc-400", bg: "bg-zinc-100 dark:bg-zinc-800/50", icon: "👤" },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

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
  return (
    <th scope="col" aria-sort={isActive ? (dir === "asc" ? "ascending" : "descending") : "none"} className={`px-4 py-3 ${className}`}>
      <button
        onClick={() => onSort(field)}
        className={`flex w-full items-center gap-1 text-xs font-semibold uppercase tracking-wider text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300`}
      >
        {children}
        {isActive ? (
          <svg className={`h-3 w-3 transition-transform ${dir === "asc" ? "" : "rotate-180"}`} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
          </svg>
        ) : (
          <svg className="h-3 w-3 text-zinc-300 dark:text-zinc-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5L7.5 3m0 0L12 7.5M7.5 3v13.5m13.5 0L16.5 21m0 0L12 16.5m4.5 4.5V7.5" />
          </svg>
        )}
      </button>
    </th>
  );
}

/* ── Role Change Modal ── */
function RoleChangeModal({
  staff,
  onClose,
  onUpdated,
}: {
  staff: StaffMember;
  onClose: () => void;
  onUpdated: () => void;
}) {
  const [role, setRole] = useState(staff.role);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (role === staff.role) {
      onClose();
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/settings/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: staff.id, role }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to update role");
      }
      onUpdated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose} onKeyDown={(e) => { if (e.key === "Escape") onClose(); }} role="dialog" aria-modal="true" aria-labelledby="role-modal-title">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-lg dark:border-zinc-700 dark:bg-zinc-900" onClick={(e) => e.stopPropagation()}>
        <h2 id="role-modal-title" className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Change Role</h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Update role for <strong>{staff.name}</strong>
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-400" role="alert">{error}</div>
          )}

          <div className="grid gap-2">
            {ROLES.map((r) => {
              const cfg = ROLE_CONFIG[r] || ROLE_CONFIG.customer;
              return (
                <label
                  key={r}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-3 transition-all ${
                    role === r
                      ? "border-blue-500 bg-blue-50 dark:border-blue-400 dark:bg-blue-900/20"
                      : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-700 dark:hover:border-zinc-600"
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={r}
                    checked={role === r}
                    onChange={(e) => setRole(e.target.value)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-lg">{cfg.icon}</span>
                  <div>
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{cfg.label}</p>
                    <p className="text-xs capitalize text-zinc-500 dark:text-zinc-400">{r}</p>
                  </div>
                </label>
              );
            })}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-500 disabled:opacity-60">
              {saving ? "Saving..." : "Update Role"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Delete Confirmation ── */
function ConfirmDelete({ staff, onClose, onDeleted }: { staff: StaffMember; onClose: () => void; onDeleted: () => void }) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setError(null);
    setDeleting(true);
    try {
      const res = await fetch(`/api/settings/users?id=${staff.id}`, { method: "DELETE" });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to delete");
      }
      onDeleted();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose} onKeyDown={(e) => { if (e.key === "Escape") onClose(); }} role="dialog" aria-modal="true" aria-labelledby="delete-staff-title">
      <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-lg dark:border-zinc-700 dark:bg-zinc-900" onClick={(e) => e.stopPropagation()}>
        <h2 id="delete-staff-title" className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Remove Staff</h2>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Are you sure you want to remove <strong>{staff.name}</strong>? This action cannot be undone.
        </p>
        {error && <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-400">{error}</div>}
        <div className="mt-5 flex justify-end gap-3">
          <button onClick={onClose} className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800">Cancel</button>
          <button onClick={handleDelete} disabled={deleting} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-500 disabled:opacity-60">
            {deleting ? "Deleting..." : "Remove"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Main Staff Page ── */
export function StaffPage() {
  const [data, setData] = useState<PaginatedResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [sortField, setSortField] = useState<SortField>("createdAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(1);
  const [roleTarget, setRoleTarget] = useState<StaffMember | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StaffMember | null>(null);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => { setDebouncedSearch(search); setPage(1); }, 300);
    return () => clearTimeout(timer);
  }, [search]);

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
      if (roleFilter) params.set("role", roleFilter);
      const res = await fetch(`/api/settings/users?${params}`);
      const json = await res.json();
      setData(json);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, sortField, sortDir, page, roleFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  function handleSort(field: SortField) {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortField(field); setSortDir("asc"); }
  }

  const staffCount = data?.total ?? 0;
  const roleBreakdown = data?.items.reduce((acc, s) => {
    acc[s.role] = (acc[s.role] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) ?? {};

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Staff</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {loading ? "Loading..." : `${staffCount} team member${staffCount === 1 ? "" : "s"}`}
          </p>
        </div>
      </div>

      {/* Role Summary */}
      {!loading && data && data.items.length > 0 && (
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {ROLES.map((r) => {
            const cfg = ROLE_CONFIG[r];
            const count = roleBreakdown[r] || 0;
            return (
              <button
                key={r}
                onClick={() => {
                  setRoleFilter(roleFilter === r ? "" : r);
                  setPage(1);
                }}
                className={`rounded-xl border px-4 py-3 text-left transition-all ${
                  roleFilter === r
                    ? `${cfg.bg} border-2 border-blue-500 dark:border-blue-400`
                    : `${cfg.bg} border border-zinc-200 dark:border-zinc-700 hover:shadow-sm`
                }`}
              >
                <span className="text-lg">{cfg.icon}</span>
                <p className={`mt-1 text-xs font-medium uppercase tracking-wider ${cfg.color}`}>{cfg.label}</p>
                <p className={`mt-0.5 text-2xl font-bold ${cfg.color}`}>{count}</p>
              </button>
            );
          })}
        </div>
      )}

      {/* Filters */}
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative max-w-xs flex-1">
          <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search staff..."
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
                <Th field="createdAt" currentField={sortField} dir={sortDir} onSort={handleSort}>Joined</Th>
                <th className="w-28 px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-zinc-100 dark:border-zinc-800">
                    {[1, 2, 3, 4, 5, 6].map((j) => (
                      <td key={j} className="px-4 py-3"><div className="h-4 w-3/4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" /></td>
                    ))}
                  </tr>
                ))
              ) : data && data.items.length > 0 ? (
                <AnimatePresence mode="popLayout">
                  {data.items.map((staff) => {
                    const cfg = ROLE_CONFIG[staff.role] || ROLE_CONFIG.customer;
                    return (
                      <motion.tr
                        key={staff.id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2 }}
                        className="border-b border-zinc-100 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800/50"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${cfg.bg} ${cfg.color}`}>
                              {staff.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="font-medium text-zinc-900 dark:text-zinc-100">{staff.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{staff.email}</td>
                        <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                          {staff.phone || <span className="text-zinc-400">&mdash;</span>}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${cfg.bg} ${cfg.color}`}>
                            <span className="text-xs">{cfg.icon}</span>
                            {cfg.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-zinc-500 dark:text-zinc-400">{formatDate(staff.createdAt)}</td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => setRoleTarget(staff)}
                              className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
                              title="Change role"
                            >
                              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                              </svg>
                            </button>
                            <button
                              onClick={() => setDeleteTarget(staff)}
                              className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                              title="Remove"
                            >
                              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M22 10.5h-12m4.5-4.5h-9a1.5 1.5 0 00-1.5 1.5v13.5a1.5 1.5 0 001.5 1.5h9a1.5 1.5 0 001.5-1.5v-13.5a1.5 1.5 0 00-1.5-1.5z" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-zinc-400 dark:text-zinc-500">
                    {search || roleFilter ? "No staff members match your filters." : "No staff members yet."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-zinc-200 px-4 py-3 dark:border-zinc-700">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Page {data.page} of {data.totalPages}</span>
            <div className="flex gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800">Previous</button>
              <button onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))} disabled={page >= data.totalPages} className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800">Next</button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {roleTarget && <RoleChangeModal staff={roleTarget} onClose={() => setRoleTarget(null)} onUpdated={fetchData} />}
      {deleteTarget && <ConfirmDelete staff={deleteTarget} onClose={() => setDeleteTarget(null)} onDeleted={fetchData} />}
    </div>
  );
}
