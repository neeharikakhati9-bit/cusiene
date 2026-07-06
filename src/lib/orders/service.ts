import { prisma } from "@/lib/db";
import { Prisma } from "@/generated/client";
import type { CreateOrderInput, UpdateOrderInput, OrderQuery } from "./schemas";
import { VALID_TRANSITIONS } from "./schemas";
import { NotFoundError } from "@/lib/errors";

/* ── Helpers ── */

/** Generate the next sequential order number using the transactional client. */
async function nextOrderNumber(tx: Prisma.TransactionClient): Promise<number> {
  const last = await tx.order.findFirst({
    orderBy: { orderNumber: "desc" },
    select: { orderNumber: true },
  });
  return (last?.orderNumber ?? 0) + 1;
}

const ORDER_INCLUDE = {
  items: {
    include: { product: { select: { id: true, name: true, image: true } } },
  },
  table: { select: { id: true, name: true } },
} as const;

/* ── List ── */
export async function listOrders(query: OrderQuery) {
  const { search, status, tableId, sortBy, sortOrder, page, pageSize } = query;

  const where: Prisma.OrderWhereInput = {};

  // Status filter
  if (status === "active") {
    where.status = { in: ["Pending", "Preparing", "Ready", "Served"] };
  } else if (status === "completed") {
    where.status = { in: ["Paid", "Cancelled"] };
  } else if (status) {
    where.status = status;
  }

  if (tableId) {
    where.tableId = tableId;
  }

  if (search) {
    where.OR = [
      { orderNumber: { equals: parseInt(search) || 0 } },
      { customerName: { contains: search } },
      { notes: { contains: search } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: ORDER_INCLUDE,
    }),
    prisma.order.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

/* ── Get by id ── */
export async function getOrder(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: ORDER_INCLUDE,
  });
}

/* ── Create with transactional stock deduction ── */
export async function createOrder(input: CreateOrderInput) {
  return prisma.$transaction(async (tx) => {
    // 1. Validate and lock products
    const productIds = [...new Set(input.items.map((i) => i.productId))];
    const products = await tx.product.findMany({
      where: { id: { in: productIds } },
    });

    const productMap = new Map(products.map((p) => [p.id, p]));

    // 2. Calculate line items & check stock
    const lineItems: Array<{
      productId: string;
      name: string;
      price: number;
      quantity: number;
      subtotal: number;
    }> = [];

    for (const item of input.items) {
      const product = productMap.get(item.productId);
      if (!product) {
        throw new NotFoundError(`Product ${item.productId} not found`);
      }
      if (!product.available) {
        throw new Error(`Product "${product.name}" is not available`);
      }
      if (product.stock < item.quantity) {
        throw new Error(
          `Insufficient stock for "${product.name}": requested ${item.quantity}, available ${product.stock}`
        );
      }

      const subtotal = product.price * item.quantity;
      lineItems.push({
        productId: item.productId,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        subtotal,
      });
    }

    // 3. Deduct stock
    for (const item of lineItems) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    // 4. Create order
    const subtotal = lineItems.reduce((sum, i) => sum + i.subtotal, 0);
    const tax = input.tax ?? 0;
    const total = subtotal + tax;
    const orderNumber = await nextOrderNumber(tx);

    const order = await tx.order.create({
      data: {
        orderNumber,
        status: "Pending",
        tableId: input.tableId || null,
        customerName: input.customerName || null,
        notes: input.notes || null,
        subtotal,
        tax,
        total,
        items: {
          create: lineItems.map((i) => ({
            productId: i.productId,
            name: i.name,
            price: i.price,
            quantity: i.quantity,
            subtotal: i.subtotal,
          })),
        },
      },
      include: ORDER_INCLUDE,
    });

    return order;
  });
}

/* ── Update (status transition) ── */
export async function updateOrder(id: string, input: UpdateOrderInput) {
  const existing = await prisma.order.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError("Order not found");
  }

  // Validate status transition
  if (input.status) {
    const allowed = VALID_TRANSITIONS[existing.status as keyof typeof VALID_TRANSITIONS];
    if (!allowed?.includes(input.status)) {
      throw new Error(
        `Cannot transition from "${existing.status}" to "${input.status}". Allowed: ${allowed?.join(", ") || "none"}`
      );
    }
  }

  // Wrap all status changes in a transaction for atomicity
  return prisma.$transaction(async (tx) => {
    // If cancelling from Pending or Preparing, reverse stock
    if (
      input.status === "Cancelled" &&
      (existing.status === "Pending" || existing.status === "Preparing")
    ) {
      const items = await tx.orderItem.findMany({
        where: { orderId: id },
      });

      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }

    return tx.order.update({
      where: { id },
      data: {
        ...(input.status && { status: input.status }),
        ...(input.notes !== undefined && { notes: input.notes }),
        ...(input.customerName !== undefined && { customerName: input.customerName }),
        ...(input.tableId !== undefined && { tableId: input.tableId }),
      },
      include: ORDER_INCLUDE,
    });
  });
}

/* ── Delete ── */
export async function deleteOrder(id: string): Promise<void> {
  const existing = await prisma.order.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError("Order not found");
  }

  await prisma.order.delete({ where: { id } });
}
