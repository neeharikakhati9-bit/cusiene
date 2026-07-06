import { NextRequest, NextResponse } from "next/server";
import { removeFavoriteOrder } from "@/lib/customers/service";
import { handleApiError } from "@/lib/api-error";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; orderId: string }> }
) {
  try {
    const { id, orderId } = await params;
    await removeFavoriteOrder(id, orderId);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleApiError(error);
  }
}
