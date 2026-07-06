import { NextRequest, NextResponse } from "next/server";
import { listReadyOrders, processPayment } from "@/lib/billing/service";
import { processPaymentSchema } from "@/lib/billing/schemas";
import { handleApiError } from "@/lib/api-error";

/** GET /api/billing — list orders ready for payment (Served status). */
export async function GET() {
  try {
    const orders = await listReadyOrders();
    return NextResponse.json({ items: orders, total: orders.length });
  } catch (error) {
    return handleApiError(error);
  }
}

/** POST /api/billing — process payment on a Served order. */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const input = processPaymentSchema.parse(body);
    const order = await processPayment(input);
    return NextResponse.json(order);
  } catch (error) {
    return handleApiError(error);
  }
}
