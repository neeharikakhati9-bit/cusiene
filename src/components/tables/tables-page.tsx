"use client";

import { useState, useEffect, useCallback, memo } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "motion/react";
import {
  createTableSchema,
  updateTableSchema,
  TABLE_STATUSES,
  type CreateTableInput,
  type UpdateTableInput,
  type TableStatus,
} from "@/lib/tables/schemas";

/* ── Types ── */
interface TableRecord {
  id: string;
  name: string;
  capacity: number;
  status: TableStatus;
  qrCode: string | null;
  createdAt: string;
  updatedAt: string;
}

interface PaginatedResponse {
  items: TableRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/* ── Status helpers ── */
const STATUS_CONFIG: Record<TableStatus, { color: string; bg: string; dot: string }> = {
  Available: {
    color: "text-green-700 dark:text-green-300",
    bg: "bg-green-50 dark:bg-green-900/20",
    dot: "bg-green-500",
  },
  Occupied: {
    color: "text-blue-700 dark:text-blue-300",
    bg: "bg-blue-50 dark:bg-blue-900/20",
    dot: "bg-blue-500",
  },
  Reserved: {
    color: "text-amber-700 dark:text-amber-300",
    bg: "bg-amber-50 dark:bg-amber-900/20",
    dot: "bg-amber-500",
  },
  Cleaning: {
    color: "text-purple-700 dark:text-purple-300",
    bg: "bg-purple-50 dark:bg-purple-900/20",
    dot: "bg-purple-500",
  },
};

const STATUS_TRANSITIONS: Record<TableStatus, TableStatus[]> = {
  Available: ["Occupied", "Reserved"],
  Occupied: ["Available", "Cleaning"],
  Reserved: ["Available", "Occupied"],
  Cleaning: ["Available"],
};

/* ── Status Badge ── */
function StatusBadge({ status }: { status: TableStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${cfg.bg} ${cfg.color}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {status}
    </span>
  );
}

/* ── Table Card ── */
const TableCard = memo(function TableCard({
  table,
  onEdit,
  onDelete,
  onRegenerateQr,
  onRefresh,
}: {
  table: TableRecord;
  onEdit: (t: TableRecord) => void;
  onDelete: (t: TableRecord) => void;
  onRegenerateQr: (id: string) => void;
  onRefresh?: () => void;
}) {
  const cfg = STATUS_CONFIG[table.status];
  const [showQr, setShowQr] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.25 }}
      className={`group relative rounded-2xl border-2 p-5 shadow-sm transition-shadow duration-300 hover:shadow-md ${
        table.status === "Available"
          ? "border-green-200 bg-white dark:border-green-800 dark:bg-zinc-900"
          : table.status === "Occupied"
          ? "border-blue-200 bg-white dark:border-blue-800 dark:bg-zinc-900"
          : table.status === "Reserved"
          ? "border-amber-200 bg-white dark:border-amber-800 dark:bg-zinc-900"
          : "border-purple-200 bg-white dark:border-purple-800 dark:bg-zinc-900"
      }`}
    >
      {/* Actions overlay */}
      <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
        <button
          onClick={() => setShowQr(!showQr)}
          className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
          title="QR Code"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 14.625v0m0 0v0m0 0h4.5v4.5m-4.5-4.5h-.375a1.125 1.125 0 01-1.125-1.125v-.375m4.5 4.5h.375a1.125 1.125 0 001.125-1.125v-.375" />
          </svg>
        </button>
        <button
          onClick={() => onEdit(table)}
          className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
          title="Edit"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
          </svg>
        </button>
        <button
          onClick={() => onDelete(table)}
          className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 dark:hover:text-red-400"
          title="Delete"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
          </svg>
        </button>
      </div>

      {/* Table icon */}
      <div className={`mb-3 flex h-12 w-12 items-center justify-center rounded-xl ${cfg.bg}`}>
        <svg className={`h-6 w-6 ${cfg.color}`} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25H12" />
        </svg>
      </div>

      {/* Name + Capacity */}
      <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">{table.name}</h3>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        <svg className="mr-1 inline h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
        </svg>
        Capacity: {table.capacity}
      </p>

      {/* Status badge */}
      <div className="mt-3">
        <StatusBadge status={table.status} />
      </div>

      {/* Status change buttons */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {STATUS_TRANSITIONS[table.status].map((nextStatus) => {
          const nextCfg = STATUS_CONFIG[nextStatus];
          return (
            <button
              key={nextStatus}
              onClick={async () => {
                try {
                  const res = await fetch(`/api/tables/${table.id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ status: nextStatus }),
                  });
                  if (!res.ok) throw new Error("Failed to update status");
                  onRefresh?.();
                } catch {
                  // silently fail — the table data stays consistent on next fetch
                }
              }}
              className={`rounded-lg px-2 py-1 text-xs font-medium transition-colors ${nextCfg.bg} ${nextCfg.color} hover:opacity-80`}
            >
              Set {nextStatus}
            </button>
          );
        })}
      </div>

      {/* QR Code popover */}
      <AnimatePresence>
        {showQr && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 overflow-hidden"
          >
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-center dark:border-zinc-700 dark:bg-zinc-800/50">
              {table.qrCode ? (
                <>
                  <Image src={table.qrCode} alt={`QR for ${table.name}`} width={112} height={112} className="mx-auto h-28 w-28 rounded-lg" unoptimized />
                  <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">Scan to order at {table.name}</p>
                  <div className="mt-2 flex justify-center gap-2">
                    <a
                      href={table.qrCode}
                      download={`${table.name.replace(/\s+/g, "-")}-qr.png`}
                      className="rounded-lg bg-zinc-800 px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-600 dark:hover:bg-zinc-500"
                    >
                      Download
                    </a>
                    <button
                      onClick={() => onRegenerateQr(table.id)}
                      className="rounded-lg border border-zinc-300 px-3 py-1 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-400 dark:hover:bg-zinc-700"
                    >
                      Regenerate
                    </button>
                  </div>
                </>
              ) : (
                <button
                  onClick={() => onRegenerateQr(table.id)}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-500"
                >
                  Generate QR
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
});

/* ── Table Modal (Create / Edit) ── */
function TableModal({
  table,
  onClose,
  onSaved,
}: {
  table: TableRecord | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isNew = !table;
  const form = useForm<CreateTableInput | UpdateTableInput>({
    resolver: zodResolver(isNew ? createTableSchema : updateTableSchema),
    defaultValues: isNew
      ? { name: "", capacity: 4, status: "Available" as TableStatus }
      : { name: table.name, capacity: table.capacity, status: table.status },
  });

  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function onSubmit(raw: CreateTableInput | UpdateTableInput) {
    setError(null);
    setSaving(true);
    try {
      const url = isNew ? "/api/tables" : `/api/tables/${table.id}`;
      const method = isNew ? "POST" : "PATCH";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(raw),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || err.details?.name?.[0] || "Failed to save");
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose} onKeyDown={(e) => { if (e.key === "Escape") onClose(); }} role="dialog" aria-modal="true" aria-labelledby="table-modal-title">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-lg dark:border-zinc-700 dark:bg-zinc-900" onClick={(e) => e.stopPropagation()}>
        <h2 id="table-modal-title" className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          {isNew ? "New Table" : "Edit Table"}
        </h2>

        <form onSubmit={form.handleSubmit(onSubmit)} className="mt-4 space-y-4">            {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-400" role="alert">{error}</div>
          )}

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Table Name</label>
            <input
              {...form.register("name")}
              className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              placeholder="Table 5"
            />
            {form.formState.errors.name && (
              <p className="mt-1 text-xs text-red-500">{form.formState.errors.name.message as string}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Capacity</label>
            <input
              type="number" min={1} max={100}
              {...form.register("capacity", { valueAsNumber: true })}
              className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Status</label>
            <select
              {...form.register("status")}
              className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            >
              {TABLE_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-500 disabled:opacity-60">
              {saving ? "Saving..." : isNew ? "Create" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Confirm Delete ── */
function ConfirmDelete({ table, onClose, onDeleted }: { table: TableRecord; onClose: () => void; onDeleted: () => void }) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setError(null);
    setDeleting(true);
    try {
      const res = await fetch(`/api/tables/${table.id}`, { method: "DELETE" });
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose} onKeyDown={(e) => { if (e.key === "Escape") onClose(); }} role="dialog" aria-modal="true" aria-labelledby="delete-table-title">
      <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-lg dark:border-zinc-700 dark:bg-zinc-900" onClick={(e) => e.stopPropagation()}>
        <h2 id="delete-table-title" className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Delete table</h2>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Are you sure you want to delete <strong>{table.name}</strong>? This action cannot be undone.
        </p>
        {error && <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-400">{error}</div>}
        <div className="mt-5 flex justify-end gap-3">
          <button onClick={onClose} className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800">Cancel</button>
          <button onClick={handleDelete} disabled={deleting} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-500 disabled:opacity-60">
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Summary Bar ── */
function SummaryBar({ tables }: { tables: TableRecord[] }) {
  const counts = {
    Available: tables.filter((t) => t.status === "Available").length,
    Occupied: tables.filter((t) => t.status === "Occupied").length,
    Reserved: tables.filter((t) => t.status === "Reserved").length,
    Cleaning: tables.filter((t) => t.status === "Cleaning").length,
  };

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {(Object.entries(counts) as [TableStatus, number][]).map(([status, count]) => {
        const cfg = STATUS_CONFIG[status];
        return (
          <div key={status} className={`rounded-xl border px-4 py-3 ${cfg.bg} ${status === "Available" ? "border-green-200 dark:border-green-800" : status === "Occupied" ? "border-blue-200 dark:border-blue-800" : status === "Reserved" ? "border-amber-200 dark:border-amber-800" : "border-purple-200 dark:border-purple-800"}`}>
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">{status}</p>
            <p className={`mt-1 text-2xl font-bold ${cfg.color}`}>{count}</p>
          </div>
        );
      })}
    </div>
  );
}

/* ── Main Page ── */
export function TablesPage() {
  const [data, setData] = useState<PaginatedResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [editTarget, setEditTarget] = useState<TableRecord | null | "new">(null);
  const [deleteTarget, setDeleteTarget] = useState<TableRecord | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ search, sortBy: "name", sortOrder: "asc", pageSize: "50" });
      if (statusFilter) params.set("status", statusFilter);
      const res = await fetch(`/api/tables?${params}`);
      const json = await res.json();
      setData(json);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  async function handleRegenerateQr(id: string) {
    try {
      await fetch(`/api/tables/${id}/regenerate-qr`, { method: "POST" });
      fetchData();
    } catch {
      // silent
    }
  }

  const allTables = data?.items ?? [];
  const tableCount = data?.total ?? 0;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Tables</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {loading ? "Loading..." : `${tableCount} table${tableCount === 1 ? "" : "s"}`}
          </p>
        </div>
        <button
          onClick={() => setEditTarget("new")}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-blue-500 active:scale-[0.98]"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          New Table
        </button>
      </div>

      {/* Summary bar */}
      {data && !loading && allTables.length > 0 && (
        <div className="mb-6">
          <SummaryBar tables={allTables} />
        </div>
      )}

      {/* Filters */}
      <div className="mb-6 flex flex-wrap gap-3">
        <div className="relative max-w-xs flex-1">
          <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tables..."
            className="block w-full rounded-lg border border-zinc-300 bg-white py-2 pl-10 pr-3 text-sm shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
        >
          <option value="">All statuses</option>
          {TABLE_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Table Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-52 animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-800" />
          ))}
        </div>
      ) : allTables.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {allTables.map((t) => (
              <TableCard
                key={t.id}
                table={t}
                onEdit={setEditTarget}
                onDelete={setDeleteTarget}
                onRegenerateQr={handleRegenerateQr}
                onRefresh={fetchData}
              />
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <svg className="mb-4 h-12 w-12 text-zinc-300 dark:text-zinc-600" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25H12" />
          </svg>
          <p className="text-sm text-zinc-400 dark:text-zinc-500">
            {search || statusFilter ? "No tables match your filters." : "No tables yet. Create your first one!"}
          </p>
        </div>
      )}

      {/* Modals */}
      {editTarget === "new" && <TableModal table={null} onClose={() => setEditTarget(null)} onSaved={fetchData} />}
      {editTarget && editTarget !== "new" && <TableModal table={editTarget} onClose={() => setEditTarget(null)} onSaved={fetchData} />}
      {deleteTarget && <ConfirmDelete table={deleteTarget} onClose={() => setDeleteTarget(null)} onDeleted={fetchData} />}
    </div>
  );
}
