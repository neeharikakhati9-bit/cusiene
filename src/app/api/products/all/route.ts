import { NextRequest, NextResponse } from "next/server";
import { getAllProducts } from "@/lib/products/service";
import { handleApiError } from "@/lib/api-error";

export async function GET(_request: NextRequest) {
  try {
    const products = await getAllProducts();
    return NextResponse.json({ items: products });
  } catch (error) {
    return handleApiError(error);
  }
}
