import { NextRequest, NextResponse } from "next/server";
import { regenerateQrCode } from "@/lib/tables/service";
import { handleApiError } from "@/lib/api-error";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const table = await regenerateQrCode(id);
    return NextResponse.json(table);
  } catch (error) {
    return handleApiError(error);
  }
}
