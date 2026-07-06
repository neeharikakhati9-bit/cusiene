import { NextRequest, NextResponse } from "next/server";
import { listProducts, createProduct } from "@/lib/products/service";
import { createProductSchema, productQuerySchema } from "@/lib/products/schemas";
import { handleApiError } from "@/lib/api-error";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const query = productQuerySchema.parse({
      search: searchParams.get("search") || "",
      categoryId: searchParams.get("categoryId") || undefined,
      available: searchParams.get("available") || undefined,
      sortBy: searchParams.get("sortBy") || "createdAt",
      sortOrder: searchParams.get("sortOrder") || "desc",
      page: searchParams.get("page") || 1,
      pageSize: searchParams.get("pageSize") || 20,
    });
    const result = await listProducts(query);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const input = createProductSchema.parse(body);
    const product = await createProduct(input);
    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
