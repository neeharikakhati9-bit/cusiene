import { NextRequest, NextResponse } from "next/server";
import { listOrders, createOrder } from "@/lib/orders/service";
import { createOrderSchema, orderQuerySchema } from "@/lib/orders/schemas";
import { handleApiError } from "@/lib/api-error";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const query = orderQuerySchema.parse({
      search: searchParams.get("search") || "",
      status: searchParams.get("status") || undefined,
      tableId: searchParams.get("tableId") || undefined,
      sortBy: searchParams.get("sortBy") || "createdAt",
      sortOrder: searchParams.get("sortOrder") || "desc",
      page: searchParams.get("page") || 1,
      pageSize: searchParams.get("pageSize") || 50,
    });
    const result = await listOrders(query);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const input = createOrderSchema.parse(body);
    const order = await createOrder(input);
    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
