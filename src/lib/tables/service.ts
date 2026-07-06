import { prisma } from "@/lib/db";
import type { RestaurantTable } from "@/generated/client";
import { Prisma } from "@/generated/client";
import type { CreateTableInput, UpdateTableInput, TableQuery } from "./schemas";
import { NotFoundError } from "@/lib/errors";
import QRCode from "qrcode";

export type TableRecord = RestaurantTable;

/** Base URL for QR codes — resolves from env or a localhost default. */
function getAppUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}

/** Generate a QR code SVG data URI for a table. */
async function generateQrCode(tableId: string): Promise<string> {
  const origin = getAppUrl();
  const url = `${origin}/order?tableId=${tableId}`;
  return QRCode.toDataURL(url, {
    width: 256,
    margin: 2,
    color: { dark: "#1e1e1e", light: "#ffffff" },
  });
}

/* ── List with search, status filter, sort, pagination ── */
export async function listTables(query: TableQuery) {
  const { search, status, sortBy, sortOrder, page, pageSize } = query;

  const where: Prisma.RestaurantTableWhereInput = {};
  if (search) {
    where.name = { contains: search };
  }
  if (status) {
    where.status = status;
  }

  const [items, total] = await Promise.all([
    prisma.restaurantTable.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.restaurantTable.count({ where }),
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
export async function getTable(id: string) {
  return prisma.restaurantTable.findUnique({ where: { id } });
}

/* ── Create with QR code ── */
export async function createTable(input: CreateTableInput): Promise<TableRecord> {
  const table = await prisma.restaurantTable.create({
    data: {
      name: input.name,
      capacity: input.capacity ?? 4,
      status: input.status ?? "Available",
      qrCode: null, // placeholder, updated below
    },
  });

  // Generate QR code after create so we have the id
  const qrCode = await generateQrCode(table.id);

  return prisma.restaurantTable.update({
    where: { id: table.id },
    data: { qrCode },
  });
}

/* ── Update ── */
export async function updateTable(id: string, input: UpdateTableInput): Promise<TableRecord> {
  const existing = await prisma.restaurantTable.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError("Table not found");
  }

  return prisma.restaurantTable.update({
    where: { id },
    data: {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.capacity !== undefined && { capacity: input.capacity }),
      ...(input.status !== undefined && { status: input.status }),
    },
  });
}

/* ── Regenerate QR code ── */
export async function regenerateQrCode(id: string): Promise<TableRecord> {
  const existing = await prisma.restaurantTable.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError("Table not found");
  }

  const qrCode = await generateQrCode(id);
  return prisma.restaurantTable.update({
    where: { id },
    data: { qrCode },
  });
}

/* ── Delete ── */
export async function deleteTable(id: string): Promise<void> {
  const existing = await prisma.restaurantTable.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError("Table not found");
  }

  await prisma.restaurantTable.delete({ where: { id } });
}
