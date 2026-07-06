import { z } from "zod";

export const PAYMENT_METHODS = ["Cash", "UPI", "Card"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const DISCOUNT_TYPES = ["percentage", "fixed"] as const;
export type DiscountType = (typeof DISCOUNT_TYPES)[number];

/** Process payment on a Served order. */
export const processPaymentSchema = z.object({
  orderId: z.string().min(1, "Order is required"),
  paymentMethod: z.enum(PAYMENT_METHODS),
  discount: z.number().nonnegative().optional().default(0),
  discountType: z.enum(DISCOUNT_TYPES).optional(),
  discountLabel: z.string().trim().optional().default(""),
});

export type ProcessPaymentInput = z.infer<typeof processPaymentSchema>;
