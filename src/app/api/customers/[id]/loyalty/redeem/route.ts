import { NextRequest, NextResponse } from "next/server";
import { redeemPoints } from "@/lib/customers/service";
import { redeemPointsSchema } from "@/lib/customers/schemas";
import { handleApiError } from "@/lib/api-error";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const input = redeemPointsSchema.parse(body);
    const result = await redeemPoints(id, input);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
