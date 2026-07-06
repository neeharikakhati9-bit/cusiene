import { NextRequest, NextResponse } from "next/server";
import { listFavoriteOrders, addFavoriteOrder } from "@/lib/customers/service";
import { addFavoriteSchema } from "@/lib/customers/schemas";
import { handleApiError } from "@/lib/api-error";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = request.nextUrl;
    const result = await listFavoriteOrders(id, {
      page: searchParams.get("page") ? Number(searchParams.get("page")) : 1,
      pageSize: searchParams.get("pageSize") ? Number(searchParams.get("pageSize")) : 20,
    });
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const input = addFavoriteSchema.parse(body);
    const favorite = await addFavoriteOrder(id, input.orderId);
    return NextResponse.json(favorite, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
