import { z } from "zod";

/* ── Restaurant Info ── */
export const restaurantInfoSchema = z.object({
  name: z.string().trim().min(1, "Restaurant name is required").max(100),
  phone: z.string().trim().max(20).optional().default(""),
  email: z.string().email("Invalid email").optional().default(""),
  address: z.string().trim().max(300).optional().default(""),
  website: z.string().url("Invalid URL").optional().default(""),
  description: z.string().trim().max(500).optional().default(""),
});

export type RestaurantInfoInput = z.infer<typeof restaurantInfoSchema>;

/* ── Tax Settings ── */
export const taxSettingsSchema = z.object({
  taxRate: z.coerce.number().min(0, "Tax rate cannot be negative").max(100, "Tax rate cannot exceed 100%").default(0),
  taxLabel: z.string().trim().max(50).default("Tax"),
  taxInclusive: z.coerce.boolean().default(false),
});

export type TaxSettingsInput = z.infer<typeof taxSettingsSchema>;

/* ── Currency Settings ── */
export const currencySettingsSchema = z.object({
  currencyCode: z.string().min(3).max(3).default("USD"),
  currencySymbol: z.string().min(1).max(5).default("$"),
  currencyPosition: z.enum(["before", "after"]).default("before"),
  decimalPlaces: z.coerce.number().int().min(0).max(4).default(2),
});

export type CurrencySettingsInput = z.infer<typeof currencySettingsSchema>;

/* ── Theme Settings ── */
export const themeSettingsSchema = z.object({
  defaultTheme: z.enum(["light", "dark", "system"]).default("system"),
  primaryColor: z.string().min(1).default("blue"),
});

export type ThemeSettingsInput = z.infer<typeof themeSettingsSchema>;

/* ── Update User Role ── */
export const updateUserRoleSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
  role: z.enum(["admin", "manager", "chef", "cashier", "customer"]),
});

export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;

/* ── User List Query ── */
export const userQuerySchema = z.object({
  search: z.string().optional().default(""),
  role: z.string().optional(),
  sortBy: z.enum(["name", "email", "role", "createdAt"]).optional().default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
  page: z.coerce.number().int().positive().optional().default(1),
  pageSize: z.coerce.number().int().positive().max(100).optional().default(20),
});

export type UserQuery = z.infer<typeof userQuerySchema>;

/* ── Default Settings Map ── */
export const DEFAULT_SETTINGS: Record<string, { value: string; group: string; label: string }> = {
  "restaurant.name": { value: "\"My Restaurant\"", group: "restaurant", label: "Restaurant Name" },
  "restaurant.phone": { value: "\"\"", group: "restaurant", label: "Phone" },
  "restaurant.email": { value: "\"\"", group: "restaurant", label: "Email" },
  "restaurant.address": { value: "\"\"", group: "restaurant", label: "Address" },
  "restaurant.website": { value: "\"\"", group: "restaurant", label: "Website" },
  "restaurant.description": { value: "\"\"", group: "restaurant", label: "Description" },
  "tax.taxRate": { value: "8.5", group: "tax", label: "Tax Rate (%)" },
  "tax.taxLabel": { value: "\"Tax\"", group: "tax", label: "Tax Label" },
  "tax.taxInclusive": { value: "false", group: "tax", label: "Tax Inclusive" },
  "currency.currencyCode": { value: "\"USD\"", group: "currency", label: "Currency Code" },
  "currency.currencySymbol": { value: "\"$\"", group: "currency", label: "Currency Symbol" },
  "currency.currencyPosition": { value: "\"before\"", group: "currency", label: "Symbol Position" },
  "currency.decimalPlaces": { value: "2", group: "currency", label: "Decimal Places" },
  "theme.defaultTheme": { value: "\"system\"", group: "theme", label: "Default Theme" },
  "theme.primaryColor": { value: "\"blue\"", group: "theme", label: "Primary Color" },
};
