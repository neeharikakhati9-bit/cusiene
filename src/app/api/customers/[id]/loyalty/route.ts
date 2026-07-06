import { NextRequest, NextResponse } from "next/server";
import { getLoyaltyPoints, earnPoints } from "@/lib/customers/service";
import { handleApiError } from "@/lib/api-error";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = request.nextUrl;
    const result = await getLoyaltyPoints(id, {
      page: searchParams.get("page") ? Number(searchParams.get("page")) : 1,
      pageSize: searchParams.get("pageSize") ? Number(searchParams.get("pageSize")) : 20,
    });
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}

/** Auto-earn points when an order is marked as paid */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { orderId, subtotal } = body;
    if (!orderId || subtotal === undefined) {
      return NextResponse.json(
        { error: "orderId and subtotal are required" },
        { status: 400 }
      );
    }
    const result = await earnPoints(id, orderId, subtotal);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
