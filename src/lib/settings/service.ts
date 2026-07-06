import { prisma } from "@/lib/db";
import { Prisma } from "@/generated/client";
import { NotFoundError } from "@/lib/errors";
import type {
  RestaurantInfoInput,
  TaxSettingsInput,
  CurrencySettingsInput,
  ThemeSettingsInput,
  UpdateUserRoleInput,
  UserQuery,
} from "./schemas";
import { DEFAULT_SETTINGS } from "./schemas";

/* ── Types ── */

export interface RestaurantSettings {
  name: string;
  phone: string;
  email: string;
  address: string;
  website: string;
  description: string;
}

export interface TaxSettings {
  taxRate: number;
  taxLabel: string;
  taxInclusive: boolean;
}

export interface CurrencySettings {
  currencyCode: string;
  currencySymbol: string;
  currencyPosition: "before" | "after";
  decimalPlaces: number;
}

export interface ThemeSettings {
  defaultTheme: "light" | "dark" | "system";
  primaryColor: string;
}

export interface SettingRecord {
  id: string;
  key: string;
  value: string;
  group: string;
  label: string;
  updatedAt: string;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: string;
  phone: string | null;
  createdAt: string;
  updatedAt: string;
}

/* ── Settings CRUD ── */

/** Parse a JSON value from storage */
function parseSettingValue(raw: string, fallback: unknown): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/** Module-level flag so defaults are only seeded once per process */
let defaultsSeeded = false;

/** Initialize default settings if they don't exist */
async function ensureDefaults(): Promise<void> {
  if (defaultsSeeded) return;

  const existing = await prisma.setting.findMany({ select: { key: true } });
  const existingKeys = new Set(existing.map((s) => s.key));

  const missing = Object.entries(DEFAULT_SETTINGS).filter(
    ([key]) => !existingKeys.has(key)
  );

  if (missing.length > 0) {
    await prisma.setting.createMany({
      data: missing.map(([key, def]) => ({
        key,
        value: def.value,
        group: def.group,
        label: def.label,
      })),
    });
  }

  defaultsSeeded = true;
}

/** Get all settings, optionally filtered by group */
export async function listSettings(group?: string): Promise<SettingRecord[]> {
  await ensureDefaults();

  const where: Prisma.SettingWhereInput = group ? { group } : {};
  const settings = await prisma.setting.findMany({ where, orderBy: { key: "asc" } });

  return settings.map((s) => ({
    id: s.id,
    key: s.key,
    value: s.value,
    group: s.group,
    label: s.label,
    updatedAt: s.updatedAt.toISOString(),
  }));
}

/** Get a single setting by key */
export async function getSetting(key: string): Promise<SettingRecord | null> {
  await ensureDefaults();
  const setting = await prisma.setting.findUnique({ where: { key } });
  if (!setting) return null;
  return {
    id: setting.id,
    key: setting.key,
    value: setting.value,
    group: setting.group,
    label: setting.label,
    updatedAt: setting.updatedAt.toISOString(),
  };
}

/** Update a setting value */
export async function updateSetting(key: string, value: unknown): Promise<SettingRecord> {
  await ensureDefaults();

  const existing = await prisma.setting.findUnique({ where: { key } });
  if (!existing) {
    throw new NotFoundError(`Setting "${key}" not found`);
  }

  const serialized = typeof value === "string" ? value : JSON.stringify(value);
  const updated = await prisma.setting.update({
    where: { key },
    data: { value: serialized },
  });

  return {
    id: updated.id,
    key: updated.key,
    value: updated.value,
    group: updated.group,
    label: updated.label,
    updatedAt: updated.updatedAt.toISOString(),
  };
}

/** Bulk update settings by group */
export async function updateSettingsGroup(
  group: string,
  data: Record<string, unknown>
): Promise<SettingRecord[]> {
  await ensureDefaults();

  const results: SettingRecord[] = [];
  for (const [key, value] of Object.entries(data)) {
    const fullKey = `${group}.${key}`;
    const setting = await prisma.setting.findUnique({ where: { key: fullKey } });
    if (setting) {
      const serialized = typeof value === "string" ? value : JSON.stringify(value);
      const updated = await prisma.setting.update({
        where: { key: fullKey },
        data: { value: serialized },
      });
      results.push({
        id: updated.id,
        key: updated.key,
        value: updated.value,
        group: updated.group,
        label: updated.label,
        updatedAt: updated.updatedAt.toISOString(),
      });
    }
  }
  return results;
}

/* ── Convenience Getters ── */

async function getGroupSettings<T extends object>(group: string, defaults: T): Promise<T> {
  await ensureDefaults();
  const settings = await prisma.setting.findMany({ where: { group } });
  const result = { ...defaults } as Record<string, unknown>;
  for (const s of settings) {
    const key = s.key.replace(`${group}.`, "");
    if (key in result) {
      result[key] = parseSettingValue(s.value, (defaults as Record<string, unknown>)[key]);
    }
  }
  return result as T;
}

export async function getRestaurantInfo(): Promise<RestaurantSettings> {
  return getGroupSettings<RestaurantSettings>("restaurant", {
    name: "My Restaurant",
    phone: "",
    email: "",
    address: "",
    website: "",
    description: "",
  });
}

export async function updateRestaurantInfo(input: RestaurantInfoInput): Promise<RestaurantSettings> {
  await updateSettingsGroup("restaurant", input);
  return getRestaurantInfo();
}

export async function getTaxSettings(): Promise<TaxSettings> {
  return getGroupSettings<TaxSettings>("tax", {
    taxRate: 8.5,
    taxLabel: "Tax",
    taxInclusive: false,
  });
}

export async function updateTaxSettings(input: TaxSettingsInput): Promise<TaxSettings> {
  await updateSettingsGroup("tax", input);
  return getTaxSettings();
}

export async function getCurrencySettings(): Promise<CurrencySettings> {
  return getGroupSettings<CurrencySettings>("currency", {
    currencyCode: "USD",
    currencySymbol: "$",
    currencyPosition: "before",
    decimalPlaces: 2,
  });
}

export async function updateCurrencySettings(input: CurrencySettingsInput): Promise<CurrencySettings> {
  await updateSettingsGroup("currency", input);
  return getCurrencySettings();
}

export async function getThemeSettings(): Promise<ThemeSettings> {
  return getGroupSettings<ThemeSettings>("theme", {
    defaultTheme: "system",
    primaryColor: "blue",
  });
}

export async function updateThemeSettings(input: ThemeSettingsInput): Promise<ThemeSettings> {
  await updateSettingsGroup("theme", input);
  return getThemeSettings();
}

/* ── User Management ── */

const VALID_ROLES = ["admin", "manager", "chef", "cashier", "customer"] as const;

/** List users with search, filter, and pagination */
export async function listUsers(query: UserQuery) {
  const { search, role, sortBy, sortOrder, page, pageSize } = query;

  const where: Prisma.UserWhereInput = {};

  if (role) {
    where.role = role;
  }

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { email: { contains: search } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    items: items.map((u) => ({
      ...u,
      createdAt: u.createdAt.toISOString(),
      updatedAt: u.updatedAt.toISOString(),
    })),
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

/** Get a single user by ID */
export async function getUser(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      address: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  if (!user) throw new NotFoundError("User not found");
  return {
    ...user,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

/** Update a user's role */
export async function updateUserRole(input: UpdateUserRoleInput) {
  const user = await prisma.user.findUnique({ where: { id: input.userId } });
  if (!user) throw new NotFoundError("User not found");

  if (!VALID_ROLES.includes(input.role as typeof VALID_ROLES[number])) {
    throw new Error(`Invalid role: ${input.role}. Must be one of: ${VALID_ROLES.join(", ")}`);
  }

  const updated = await prisma.user.update({
    where: { id: input.userId },
    data: { role: input.role },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return {
    ...updated,
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
  };
}

/** Delete a user (admin only) */
export async function deleteUser(id: string): Promise<void> {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new NotFoundError("User not found");
  if (user.role === "admin") {
    throw new Error("Cannot delete admin users");
  }
  await prisma.user.delete({ where: { id } });
}
