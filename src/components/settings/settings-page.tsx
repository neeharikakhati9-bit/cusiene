"use client";

import { useState, useEffect, useCallback } from "react";

/* ── Types ── */
interface RestaurantSettings {
  name: string;
  phone: string;
  email: string;
  address: string;
  website: string;
  description: string;
}

interface TaxSettings {
  taxRate: number;
  taxLabel: string;
  taxInclusive: boolean;
}

interface CurrencySettings {
  currencyCode: string;
  currencySymbol: string;
  currencyPosition: "before" | "after";
  decimalPlaces: number;
}

interface ThemeSettings {
  defaultTheme: "light" | "dark" | "system";
  primaryColor: string;
}

interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: string;
  phone: string | null;
  createdAt: string;
  updatedAt: string;
}

interface UserListResponse {
  items: UserRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

type Tab = "restaurant" | "tax" | "currency" | "theme" | "users" | "permissions";

const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
  {
    key: "restaurant",
    label: "Restaurant",
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 21v-7.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349m-16.5 11.65V9.35m0 0a3.001 3.001 0 003.75-.615A2.993 2.993 0 009.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 002.25 1.016c.896 0 1.7-.393 2.25-1.016A3.001 3.001 0 0021 9.349m-18 0V6a3 3 0 013-3h12a3 3 0 013 3v3.349" />
      </svg>
    ),
  },
  {
    key: "tax",
    label: "Taxes",
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
      </svg>
    ),
  },
  {
    key: "currency",
    label: "Currency",
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    key: "theme",
    label: "Theme",
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.098 19.902a3.75 3.75 0 005.304 0l6.401-6.402M6.75 21A3.75 3.75 0 013 17.25V4.125C3 3.504 3.504 3 4.125 3h5.25c.621 0 1.125.504 1.125 1.125v4.072M6.75 21a3.75 3.75 0 003.75-3.75V8.197M6.75 21h13.125c.621 0 1.125-.504 1.125-1.125v-5.25c0-.621-.504-1.125-1.125-1.125h-4.072M10.5 8.197l2.88-2.88c.438-.439 1.15-.439 1.59 0l3.712 3.713c.44.44.44 1.152 0 1.59l-2.879 2.88M6.75 17.25h.008v.008H6.75v-.008z" />
      </svg>
    ),
  },
  {
    key: "users",
    label: "Users",
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
      </svg>
    ),
  },
  {
    key: "permissions",
    label: "Permissions",
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
      </svg>
    ),
  },
];

const ROLE_CONFIG: Record<string, { label: string; color: string; permissions: string[] }> = {
  admin: {
    label: "Admin",
    color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
    permissions: [
      "Full system access",
      "Manage users & roles",
      "View all reports & analytics",
      "Configure settings",
      "Manage menu & inventory",
      "Process payments",
    ],
  },
  manager: {
    label: "Manager",
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    permissions: [
      "Oversee daily operations",
      "Manage staff schedules",
      "View performance metrics",
      "Approve menu changes",
      "Handle customer escalations",
    ],
  },
  chef: {
    label: "Chef",
    color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300",
    permissions: [
      "View incoming orders",
      "Manage menu & recipes",
      "Track ingredient inventory",
      "Update order status",
    ],
  },
  cashier: {
    label: "Cashier",
    color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
    permissions: [
      "Process customer payments",
      "Create new orders",
      "Issue receipts",
      "Handle refunds",
    ],
  },
  customer: {
    label: "Customer",
    color: "bg-zinc-100 text-zinc-700 dark:bg-zinc-900/30 dark:text-zinc-300",
    permissions: [
      "View menu items",
      "Place orders",
      "Track order status",
      "View order history",
    ],
  },
};

/* ── Form Field Component ── */
function FormField({
  label,
  description,
  children,
}: {
  label: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
        {label}
      </label>
      {description && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400">{description}</p>
      )}
      {children}
    </div>
  );
}

/* ── Input Component ── */
function Input({
  value,
  onChange,
  type = "text",
  placeholder,
  disabled,
}: {
  value: string | number;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      className="block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm transition-colors focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500"
    />
  );
}

/* ── Textarea Component ── */
function Textarea({
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className="block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm transition-colors focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500"
    />
  );
}

/* ── Select Component ── */
function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm transition-colors focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

/* ── Toggle Component ── */
function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-zinc-900"
      style={{ backgroundColor: checked ? "#2563eb" : "#d1d5db" }}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
      <span className="sr-only">{label}</span>
    </button>
  );
}

/* ── Save Button ── */
function SaveButton({
  saving,
  onClick,
}: {
  saving: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      disabled={saving}
      className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-500 disabled:opacity-60 dark:bg-blue-500 dark:hover:bg-blue-400"
    >
      {saving ? (
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
      ) : (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
        </svg>
      )}
      {saving ? "Saving..." : "Save Changes"}
    </button>
  );
}

/* ── Success Toast ── */
function SuccessToast({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 3000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-2" role="status" aria-live="polite">
      <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 shadow-lg dark:border-green-800 dark:bg-green-950/50">
        <svg className="h-5 w-5 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span className="text-sm font-medium text-green-800 dark:text-green-200">{message}</span>
      </div>
    </div>
  );
}

/* ── Restaurant Info Tab ── */
function RestaurantTab({ onSaved }: { onSaved?: () => void }) {
  const [data, setData] = useState<RestaurantSettings>({
    name: "",
    phone: "",
    email: "",
    address: "",
    website: "",
    description: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/settings?group=restaurant")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) {
          const map: Record<string, string> = {};
          for (const s of d.settings) {
            try {
              map[s.key.replace("restaurant.", "")] = JSON.parse(s.value);
            } catch {
              map[s.key.replace("restaurant.", "")] = s.value;
            }
          }
          setData((prev) => ({ ...prev, ...map }));
        }
      })
      .catch(() => setError("Failed to load settings"))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/settings?group=restaurant", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to save");
      onSaved?.();
    } catch {
      setError("Failed to save changes");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Restaurant Information</h3>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Basic information about your restaurant.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Restaurant Name" description="Displayed on receipts and the dashboard">
          <Input value={data.name} onChange={(v) => setData({ ...data, name: v })} placeholder="My Restaurant" />
        </FormField>

        <FormField label="Phone Number">
          <Input value={data.phone} onChange={(v) => setData({ ...data, phone: v })} placeholder="+1 (555) 123-4567" />
        </FormField>

        <FormField label="Email Address">
          <Input value={data.email} onChange={(v) => setData({ ...data, email: v })} placeholder="hello@restaurant.com" />
        </FormField>

        <FormField label="Website">
          <Input value={data.website} onChange={(v) => setData({ ...data, website: v })} placeholder="https://restaurant.com" />
        </FormField>
      </div>

      <FormField label="Address">
        <Input value={data.address} onChange={(v) => setData({ ...data, address: v })} placeholder="123 Main St, City, State 12345" />
      </FormField>

      <FormField label="Description" description="A short description of your restaurant">
        <Textarea value={data.description} onChange={(v) => setData({ ...data, description: v })} placeholder="Fine dining with a modern twist..." />
      </FormField>

      <div className="flex justify-end pt-2">
        <SaveButton saving={saving} onClick={handleSave} />
      </div>
    </div>
  );
}

/* ── Tax Settings Tab ── */
function TaxTab({ onSaved }: { onSaved?: () => void }) {
  const [data, setData] = useState<TaxSettings>({ taxRate: 8.5, taxLabel: "Tax", taxInclusive: false });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/settings?group=tax")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) {
          const map: Record<string, unknown> = {};
          for (const s of d.settings) {
            try {
              map[s.key.replace("tax.", "")] = JSON.parse(s.value);
            } catch {
              map[s.key.replace("tax.", "")] = s.value;
            }
          }
          setData((prev) => ({ ...prev, ...map } as TaxSettings));
        }
      })
      .catch(() => setError("Failed to load settings"))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/settings?group=tax", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to save");
      onSaved?.();
    } catch {
      setError("Failed to save changes");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Tax Configuration</h3>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Configure how taxes are applied to orders.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Tax Rate (%)" description="Applied to all orders unless tax-inclusive">
          <Input
            type="number"
            value={data.taxRate}
            onChange={(v) => setData({ ...data, taxRate: parseFloat(v) || 0 })}
            placeholder="8.5"
          />
        </FormField>

        <FormField label="Tax Label" description="Shown on receipts (e.g. VAT, GST)">
          <Input value={data.taxLabel} onChange={(v) => setData({ ...data, taxLabel: v })} placeholder="Tax" />
        </FormField>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800/50">
        <div>
          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Tax Inclusive Pricing</p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            If enabled, product prices already include tax.
          </p>
        </div>
        <Toggle
          checked={data.taxInclusive}
          onChange={(v) => setData({ ...data, taxInclusive: v })}
          label="Tax inclusive"
        />
      </div>

      <div className="flex justify-end pt-2">
        <SaveButton saving={saving} onClick={handleSave} />
      </div>
    </div>
  );
}

/* ── Currency Settings Tab ── */
function CurrencyTab({ onSaved }: { onSaved?: () => void }) {
  const [data, setData] = useState<CurrencySettings>({
    currencyCode: "USD",
    currencySymbol: "$",
    currencyPosition: "before",
    decimalPlaces: 2,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/settings?group=currency")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) {
          const map: Record<string, unknown> = {};
          for (const s of d.settings) {
            try {
              map[s.key.replace("currency.", "")] = JSON.parse(s.value);
            } catch {
              map[s.key.replace("currency.", "")] = s.value;
            }
          }
          setData((prev) => ({ ...prev, ...map } as CurrencySettings));
        }
      })
      .catch(() => setError("Failed to load settings"))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/settings?group=currency", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to save");
      onSaved?.();
    } catch {
      setError("Failed to save changes");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Currency Settings</h3>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Configure how currency is displayed throughout the app.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Currency Code" description="ISO 4217 code (e.g. USD, EUR, GBP)">
          <Input value={data.currencyCode} onChange={(v) => setData({ ...data, currencyCode: v.toUpperCase() })} placeholder="USD" />
        </FormField>

        <FormField label="Currency Symbol" description="Displayed before or after amounts">
          <Input value={data.currencySymbol} onChange={(v) => setData({ ...data, currencySymbol: v })} placeholder="$" />
        </FormField>

        <FormField label="Symbol Position">
          <Select
            value={data.currencyPosition}
            onChange={(v) => setData({ ...data, currencyPosition: v as "before" | "after" })}
            options={[
              { value: "before", label: "Before amount ($10.00)" },
              { value: "after", label: "After amount (10.00$)" },
            ]}
          />
        </FormField>

        <FormField label="Decimal Places">
          <Select
            value={String(data.decimalPlaces)}
            onChange={(v) => setData({ ...data, decimalPlaces: parseInt(v) })}
            options={[
              { value: "0", label: "0 ($10)" },
              { value: "2", label: "2 ($10.00)" },
              { value: "3", label: "3 ($10.000)" },
            ]}
          />
        </FormField>
      </div>

      {/* Preview */}
      <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800/50">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-2">Preview</p>
        <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          {data.currencyPosition === "before"
            ? `${data.currencySymbol}12.50`
            : `12.50${data.currencySymbol}`}
        </p>
      </div>

      <div className="flex justify-end pt-2">
        <SaveButton saving={saving} onClick={handleSave} />
      </div>
    </div>
  );
}

/* ── Theme Settings Tab ── */
function ThemeTab({ onSaved }: { onSaved?: () => void }) {
  const [data, setData] = useState<ThemeSettings>({ defaultTheme: "system", primaryColor: "blue" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/settings?group=theme")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) {
          const map: Record<string, unknown> = {};
          for (const s of d.settings) {
            try {
              map[s.key.replace("theme.", "")] = JSON.parse(s.value);
            } catch {
              map[s.key.replace("theme.", "")] = s.value;
            }
          }
          setData((prev) => ({ ...prev, ...map } as ThemeSettings));
        }
      })
      .catch(() => setError("Failed to load settings"))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/settings?group=theme", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to save");
      onSaved?.();
    } catch {
      setError("Failed to save changes");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Theme Preferences</h3>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Customize the appearance of the dashboard.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </div>
      )}

      <FormField label="Default Theme" description="Applied on first visit; users can override individually">
        <Select
          value={data.defaultTheme}
          onChange={(v) => setData({ ...data, defaultTheme: v as ThemeSettings["defaultTheme"] })}
          options={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
            { value: "system", label: "System (auto)" },
          ]}
        />
      </FormField>

      <FormField label="Primary Color">
        <div className="flex gap-3">
          {["blue", "purple", "green", "orange", "red"].map((color) => {
            const colorMap: Record<string, string> = {
              blue: "bg-blue-600",
              purple: "bg-purple-600",
              green: "bg-green-600",
              orange: "bg-orange-600",
              red: "bg-red-600",
            };
            return (
              <button
                key={color}
                onClick={() => setData({ ...data, primaryColor: color })}
                className={`h-8 w-8 rounded-full ${colorMap[color]} transition-transform ${
                  data.primaryColor === color
                    ? "ring-2 ring-offset-2 ring-zinc-900 dark:ring-offset-zinc-900"
                    : "hover:scale-110"
                }`}
                title={color}
              />
            );
          })}
        </div>
      </FormField>

      <div className="flex justify-end pt-2">
        <SaveButton saving={saving} onClick={handleSave} />
      </div>
    </div>
  );
}

/* ── Users Tab ── */
function UsersTab() {
  const [data, setData] = useState<UserListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [editingRole, setEditingRole] = useState<{ userId: string; role: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        search: debouncedSearch,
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
  }, [debouncedSearch, roleFilter, page]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  async function handleRoleChange(userId: string, newRole: string) {
    setSaving(true);
    try {
      await fetch("/api/settings/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role: newRole }),
      });
      setEditingRole(null);
      fetchUsers();
    } catch {
      // silent
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">User Management</h3>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Manage users and their roles in the system.
        </p>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative max-w-xs flex-1">
          <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users..."
            className="block w-full rounded-lg border border-zinc-300 bg-white py-2 pl-10 pr-3 text-sm shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
        >
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="manager">Manager</option>
          <option value="chef">Chef</option>
          <option value="cashier">Cashier</option>
          <option value="customer">Customer</option>
        </select>
      </div>

      {/* Users Table */}
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800/50">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Name</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Email</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Role</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Joined</th>
                <th className="w-32 px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-zinc-100 dark:border-zinc-800">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 w-3/4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : data && data.items.length > 0 ? (
                data.items.map((user) => (
                  <tr key={user.id} className="border-b border-zinc-100 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-zinc-900 dark:text-zinc-100">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{user.email}</td>
                    <td className="px-4 py-3">
                      {editingRole?.userId === user.id ? (
                        <div className="flex items-center gap-2">
                          <select
                            defaultValue={user.role}
                            onChange={(e) => handleRoleChange(user.id, e.target.value)}
                            disabled={saving}
                            className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-xs dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
                          >
                            <option value="admin">Admin</option>
                            <option value="manager">Manager</option>
                            <option value="chef">Chef</option>
                            <option value="cashier">Cashier</option>
                            <option value="customer">Customer</option>
                          </select>
                          <button onClick={() => setEditingRole(null)} className="text-xs text-zinc-400 hover:text-zinc-600">
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${ROLE_CONFIG[user.role]?.color || "bg-zinc-100 text-zinc-600"}`}>
                          {ROLE_CONFIG[user.role]?.label || user.role}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-zinc-500 dark:text-zinc-400">
                      {new Date(user.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {editingRole?.userId !== user.id && (
                        <button
                          onClick={() => setEditingRole({ userId: user.id, role: user.role })}
                          className="rounded-lg px-2 py-1 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20"
                        >
                          Edit Role
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-sm text-zinc-400">
                    No users found.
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
    </div>
  );
}

/* ── Permissions Tab ── */
function PermissionsTab() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Role Permissions</h3>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Overview of what each role can access in the system.
        </p>
      </div>

      <div className="space-y-4">
        {Object.entries(ROLE_CONFIG).map(([role, config]) => (
          <div
            key={role}
            className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            <div className="flex items-center gap-3 mb-3">
              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${config.color}`}>
                {config.label}
              </span>
              <span className="text-xs text-zinc-400 dark:text-zinc-500">
                {config.permissions.length} permissions
              </span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {config.permissions.map((perm) => (
                <div key={perm} className="flex items-center gap-2">
                  <svg className="h-4 w-4 shrink-0 text-green-500" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                  <span className="text-sm text-zinc-600 dark:text-zinc-400">{perm}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Main Settings Page ── */
export function SettingsPage() {
  const [tab, setTab] = useState<Tab>("restaurant");
  const [toast, setToast] = useState<string | null>(null);

  const handleSaved = useCallback(() => setToast("Settings saved successfully!"), []);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Settings</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Configure your restaurant, manage users, and customize the system.
        </p>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Tab Navigation */}
        <nav className="flex gap-1 overflow-x-auto rounded-xl border border-zinc-200 bg-white p-1.5 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 lg:flex-col lg:w-56 lg:shrink-0">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                tab === t.key
                  ? "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                  : "text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-800/50"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </nav>

        {/* Tab Content */}
        <div className="flex-1 min-w-0">
          <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
            {tab === "restaurant" && <RestaurantTab onSaved={handleSaved} />}
            {tab === "tax" && <TaxTab onSaved={handleSaved} />}
            {tab === "currency" && <CurrencyTab onSaved={handleSaved} />}
            {tab === "theme" && <ThemeTab onSaved={handleSaved} />}
            {tab === "users" && <UsersTab />}
            {tab === "permissions" && <PermissionsTab />}
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && <SuccessToast message={toast} onDismiss={() => setToast(null)} />}
    </div>
  );
}
