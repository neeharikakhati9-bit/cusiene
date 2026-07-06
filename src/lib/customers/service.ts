import { prisma } from "@/lib/db";
import { Prisma } from "@/generated/client";
import type { UpdateCustomerProfileInput, CustomerQuery, RedeemPointsInput } from "./schemas";
import { calculatePointsEarned, calculateRedemptionValue, LOYALTY } from "./schemas";
import { NotFoundError } from "@/lib/errors";

/* ── Types ── */
export interface CustomerRecord {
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

export interface CustomerDetail extends CustomerRecord {
  favoriteOrders: Array<{
    id: string;
    orderId: string;
    order: {
      orderNumber: number;
      status: string;
      total: number;
      createdAt: string;
      table?: { name: string } | null;
    };
    createdAt: string;
  }>;
  loyaltyPoints: {
    balance: number;
    totalEarned: number;
    totalRedeemed: number;
  } | null;
}

/* ── Customer Profile ── */

/** List customers (users with "customer" role by default) with search, sort, pagination */
export async function listCustomers(query: CustomerQuery) {
  const { search, role, sortBy, sortOrder, page, pageSize } = query;

  const where: Prisma.UserWhereInput = {};

  if (role) {
    where.role = role;
  } else {
    // Default to showing customer-role users, but allow searching across all
    where.role = "customer";
  }

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { email: { contains: search } },
      { phone: { contains: search } },
      { address: { contains: search } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        _count: { select: { favoriteOrders: true } },
      },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    items: items.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      emailVerified: u.emailVerified,
      image: u.image,
      role: u.role,
      phone: u.phone,
      address: u.address,
      createdAt: u.createdAt.toISOString(),
      updatedAt: u.updatedAt.toISOString(),
      orderCount: 0, // accurate order count requires Order.userId FK
      favoriteCount: u._count.favoriteOrders,
    })),
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

/** Get a single customer by id with full details */
export async function getCustomer(id: string): Promise<CustomerDetail | null> {
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      favoriteOrders: {
        include: {
          order: {
            include: {
              table: { select: { name: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 20,
      },
      loyaltyPoints: {
        select: { balance: true, totalEarned: true, totalRedeemed: true },
      },
      _count: { select: { favoriteOrders: true } },
    },
  });

  if (!user) return null;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    emailVerified: user.emailVerified,
    image: user.image,
    role: user.role,
    phone: user.phone,
    address: user.address,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
    favoriteCount: user._count.favoriteOrders,
    favoriteOrders: user.favoriteOrders.map((fo) => ({
      id: fo.id,
      orderId: fo.orderId,
      order: {
        orderNumber: fo.order.orderNumber,
        status: fo.order.status,
        total: fo.order.total,
        createdAt: fo.order.createdAt.toISOString(),
        table: fo.order.table,
      },
      createdAt: fo.createdAt.toISOString(),
    })),
    loyaltyPoints: user.loyaltyPoints
      ? {
          balance: user.loyaltyPoints.balance,
          totalEarned: user.loyaltyPoints.totalEarned,
          totalRedeemed: user.loyaltyPoints.totalRedeemed,
        }
      : null,
  };
}

/** Update a customer's profile */
export async function updateCustomerProfile(id: string, input: UpdateCustomerProfileInput) {
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError("Customer not found");
  }

  return prisma.user.update({
    where: { id },
    data: {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.email !== undefined && { email: input.email }),
      ...(input.phone !== undefined && { phone: input.phone }),
      ...(input.address !== undefined && { address: input.address }),
      ...(input.image !== undefined && { image: input.image }),
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      address: true,
      image: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

/* ── Order History ── */

/** Get order history for a customer by their userId (via customerName match) */
export async function getCustomerOrders(
  customerId: string,
  query: { page?: number; pageSize?: number; status?: string }
) {
  const user = await prisma.user.findUnique({ where: { id: customerId } });
  if (!user) {
    throw new NotFoundError("Customer not found");
  }

  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 20;

  const where: Prisma.OrderWhereInput = {
    customerName: user.name,
  };

  if (query.status) {
    where.status = query.status;
  }

  const [items, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        items: { select: { id: true, name: true, quantity: true, price: true, subtotal: true } },
        table: { select: { id: true, name: true } },
      },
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

/* ── Favorite Orders ── */

/** List a customer's favorite orders */
export async function listFavoriteOrders(customerId: string, query: { page?: number; pageSize?: number }) {
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 20;

  const where: Prisma.FavoriteOrderWhereInput = { userId: customerId };

  const [items, total] = await Promise.all([
    prisma.favoriteOrder.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        order: {
          include: {
            items: { select: { id: true, name: true, quantity: true, subtotal: true } },
            table: { select: { id: true, name: true } },
          },
        },
      },
    }),
    prisma.favoriteOrder.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

/** Add an order to favorites */
export async function addFavoriteOrder(customerId: string, orderId: string) {
  // Verify user exists
  const user = await prisma.user.findUnique({ where: { id: customerId } });
  if (!user) {
    throw new NotFoundError("Customer not found");
  }

  // Verify order exists
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    throw new NotFoundError("Order not found");
  }

  // Check if already favorited
  const existing = await prisma.favoriteOrder.findUnique({
    where: { userId_orderId: { userId: customerId, orderId } },
  });
  if (existing) {
    return existing; // idempotent
  }

  return prisma.favoriteOrder.create({
    data: { userId: customerId, orderId },
    include: {
      order: {
        include: {
          items: { select: { id: true, name: true, quantity: true, subtotal: true } },
          table: { select: { id: true, name: true } },
        },
      },
    },
  });
}

/** Remove an order from favorites */
export async function removeFavoriteOrder(customerId: string, orderId: string): Promise<void> {
  const existing = await prisma.favoriteOrder.findUnique({
    where: { userId_orderId: { userId: customerId, orderId } },
  });
  if (!existing) {
    throw new NotFoundError("Favorite not found");
  }

  await prisma.favoriteOrder.delete({
    where: { userId_orderId: { userId: customerId, orderId } },
  });
}

/* ── Loyalty Points ── */

/** Get loyalty points balance and transaction history */
export async function getLoyaltyPoints(customerId: string, query: { page?: number; pageSize?: number }) {
  const user = await prisma.user.findUnique({ where: { id: customerId } });
  if (!user) {
    throw new NotFoundError("Customer not found");
  }

  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 20;

  // Upsert loyalty points record (lazy init)
  let points = await prisma.loyaltyPoints.findUnique({ where: { userId: customerId } });
  if (!points) {
    points = await prisma.loyaltyPoints.create({
      data: { userId: customerId },
    });
  }

  const [transactions, totalTransactions] = await Promise.all([
    prisma.loyaltyTransaction.findMany({
      where: { pointsId: points.id },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.loyaltyTransaction.count({ where: { pointsId: points.id } }),
  ]);

  return {
    balance: points.balance,
    totalEarned: points.totalEarned,
    totalRedeemed: points.totalRedeemed,
    transactions: transactions.map((t) => ({
      id: t.id,
      type: t.type,
      amount: t.amount,
      balance: t.balance,
      orderId: t.orderId,
      reference: t.reference,
      createdAt: t.createdAt.toISOString(),
    })),
    totalTransactions,
    page,
    pageSize,
    totalPages: Math.ceil(totalTransactions / pageSize),
  };
}

/**
 * Earn loyalty points for a completed order.
 * Called automatically when an order transitions to "Paid".
 */
export async function earnPoints(customerId: string, orderId: string, subtotal: number) {
  const user = await prisma.user.findUnique({ where: { id: customerId } });
  if (!user) {
    throw new NotFoundError("Customer not found");
  }

  const pointsToAward = calculatePointsEarned(subtotal);
  if (pointsToAward <= 0) return null;

  return prisma.$transaction(async (tx) => {
    // Upsert loyalty points record
    let points = await tx.loyaltyPoints.findUnique({ where: { userId: customerId } });
    if (!points) {
      points = await tx.loyaltyPoints.create({
        data: { userId: customerId, balance: 0, totalEarned: 0, totalRedeemed: 0 },
      });
    }

    const newBalance = points.balance + pointsToAward;

    // Update balance
    await tx.loyaltyPoints.update({
      where: { id: points.id },
      data: {
        balance: { increment: pointsToAward },
        totalEarned: { increment: pointsToAward },
      },
    });

    // Record transaction
    const description = subtotal >= LOYALTY.BONUS_THRESHOLD_2
      ? `Bonus ×${LOYALTY.BONUS_MULTIPLIER_2} on $${subtotal.toFixed(2)}`
      : subtotal >= LOYALTY.BONUS_THRESHOLD_1
        ? `Bonus ×${LOYALTY.BONUS_MULTIPLIER_1} on $${subtotal.toFixed(2)}`
        : `Points from order`;

    return tx.loyaltyTransaction.create({
      data: {
        pointsId: points.id,
        type: "earn",
        amount: pointsToAward,
        balance: newBalance,
        orderId,
        reference: description,
      },
    });
  });
}

/**
 * Redeem loyalty points for a discount.
 * Returns the discount value in currency.
 */
export async function redeemPoints(customerId: string, input: RedeemPointsInput) {
  const user = await prisma.user.findUnique({ where: { id: customerId } });
  if (!user) {
    throw new NotFoundError("Customer not found");
  }

  // Validate redemption amount
  if (input.points < LOYALTY.MIN_REDEMPTION) {
    throw new Error(`Minimum redemption is ${LOYALTY.MIN_REDEMPTION} points`);
  }
  if (input.points % LOYALTY.REDEMPTION_STEP !== 0) {
    throw new Error(`Points must be redeemed in multiples of ${LOYALTY.REDEMPTION_STEP}`);
  }

  return prisma.$transaction(async (tx) => {
    let points = await tx.loyaltyPoints.findUnique({ where: { userId: customerId } });
    if (!points) {
      throw new Error("No loyalty points available");
    }

    if (points.balance < input.points) {
      throw new Error(
        `Insufficient points: you have ${points.balance}, requested ${input.points}`
      );
    }

    const discountValue = calculateRedemptionValue(input.points);
    const newBalance = points.balance - input.points;

    // Update balance
    await tx.loyaltyPoints.update({
      where: { id: points.id },
      data: {
        balance: { decrement: input.points },
        totalRedeemed: { increment: input.points },
      },
    });

    // Record transaction
    await tx.loyaltyTransaction.create({
      data: {
        pointsId: points.id,
        type: "redeem",
        amount: -input.points,
        balance: newBalance,
        orderId: input.orderId || null,
        reference: `Redeemed ${input.points} points for $${discountValue.toFixed(2)} discount`,
      },
    });

    return { pointsRedeemed: input.points, discountValue, newBalance };
  });
}
