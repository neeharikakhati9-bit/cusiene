import { z } from "zod";

/* ── Customer Profile ── */
export const updateCustomerProfileSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100).optional(),
  email: z.string().email("Invalid email").optional(),
  phone: z
    .string()
    .trim()
    .regex(/^[+]?[\d\s\-().]{6,20}$/, "Invalid phone number")
    .nullable()
    .optional(),
  address: z.string().trim().max(500, "Address must be at most 500 characters").nullable().optional(),
  image: z.string().url("Invalid image URL").nullable().optional(),
});

export type UpdateCustomerProfileInput = z.infer<typeof updateCustomerProfileSchema>;

/* ── Customer Query (list/search) ── */
export const customerQuerySchema = z.object({
  search: z.string().optional().default(""),
  role: z.string().optional(),
  sortBy: z.enum(["name", "email", "role", "createdAt", "updatedAt"]).optional().default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
  page: z.coerce.number().int().positive().optional().default(1),
  pageSize: z.coerce.number().int().positive().max(100).optional().default(20),
});

export type CustomerQuery = z.infer<typeof customerQuerySchema>;

/* ── Favorite Orders ── */
export const addFavoriteSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
});

export type AddFavoriteInput = z.infer<typeof addFavoriteSchema>;

/* ── Loyalty Points ── */
export const redeemPointsSchema = z.object({
  points: z.number().int().positive("Points must be positive").min(100, "Minimum redemption is 100 points"),
  orderId: z.string().optional(),
});

export type RedeemPointsInput = z.infer<typeof redeemPointsSchema>;

/* ── Loyalty Points Calculation Constants ── */
export const LOYALTY = {
  /** Base: 1 point per currency unit */
  BASE_RATE: 1,
  /** Thresholds for bonus multipliers */
  BONUS_THRESHOLD_1: 50,    // subtotal >= $50 → 1.5×
  BONUS_THRESHOLD_2: 100,   // subtotal >= $100 → 2×
  BONUS_MULTIPLIER_1: 1.5,
  BONUS_MULTIPLIER_2: 2,
  /** Redemption: 100 points = $1 */
  REDEMPTION_RATE: 100,     // points per currency unit discount
  MIN_REDEMPTION: 100,      // minimum points to redeem
  REDEMPTION_STEP: 100,     // must redeem in multiples of this
} as const;

/**
 * Calculate points earned for a given order subtotal.
 * Uses tiered bonus multipliers.
 */
export function calculatePointsEarned(subtotal: number): number {
  const base = Math.floor(subtotal * LOYALTY.BASE_RATE);
  let multiplier = 1;

  if (subtotal >= LOYALTY.BONUS_THRESHOLD_2) {
    multiplier = LOYALTY.BONUS_MULTIPLIER_2;
  } else if (subtotal >= LOYALTY.BONUS_THRESHOLD_1) {
    multiplier = LOYALTY.BONUS_MULTIPLIER_1;
  }

  return Math.floor(base * multiplier);
}

/**
 * Calculate the discount value in currency for a given points redemption.
 */
export function calculateRedemptionValue(points: number): number {
  return Math.floor(points / LOYALTY.REDEMPTION_RATE);
}
