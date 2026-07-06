import { prisma } from "@/lib/db";
import type { ProcessPaymentInput } from "./schemas";
import { NotFoundError } from "@/lib/errors";

const ORDER_INCLUDE = {
  items: {
    include: { product: { select: { id: true, name: true, image: true } } },
  },
  table: { select: { id: true, name: true } },
} as const;

/** List orders ready for payment (Served status). */
export async function listReadyOrders() {
  const items = await prisma.order.findMany({
    where: { status: "Served" },
    orderBy: { updatedAt: "asc" },
    include: ORDER_INCLUDE,
  });
  return items;
}

/** Get a single order with full details. */
export async function getBillingOrder(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: ORDER_INCLUDE,
  });
}

/** Calculate the total after discount. */
function calculateTotal(subtotal: number, tax: number, discount: number, discountType?: string): { discount: number; total: number } {
  let appliedDiscount = discount;
  if (discountType === "percentage") {
    appliedDiscount = (subtotal + tax) * (discount / 100);
  }
  const total = Math.max(0, subtotal + tax - appliedDiscount);
  // Round to 2 decimals
  return {
    discount: Math.round(appliedDiscount * 100) / 100,
    total: Math.round(total * 100) / 100,
  };
}

/** Process payment — mark a Served order as Paid with payment details and discount. */
export async function processPayment(input: ProcessPaymentInput) {
  const { orderId, paymentMethod, discount, discountType, discountLabel } = input;

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: ORDER_INCLUDE,
  });

  if (!order) {
    throw new NotFoundError("Order not found");
  }

  if (order.status !== "Served") {
    throw new Error(
      `Cannot process payment for order in "${order.status}" status. Order must be "Served" first.`
    );
  }

  const { discount: appliedDiscount, total: newTotal } = calculateTotal(
    order.subtotal,
    order.tax,
    discount,
    discountType
  );

  return prisma.order.update({
    where: { id: orderId },
    data: {
      status: "Paid",
      paymentMethod,
      discount: appliedDiscount,
      discountType: discountType || null,
      discountLabel: discountLabel || null,
      total: newTotal,
      paidAt: new Date(),
    },
    include: ORDER_INCLUDE,
  });
}
