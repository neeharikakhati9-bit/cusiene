import { NextRequest, NextResponse } from "next/server";
import { listCategories, createCategory } from "@/lib/categories/service";
import { createCategorySchema, categoryQuerySchema } from "@/lib/categories/schemas";
import { handleApiError } from "@/lib/api-error";

/**
 * GET /api/categories?search=&sortBy=&sortOrder=&page=&pageSize=
 * Returns paginated list of categories.
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const query = categoryQuerySchema.parse({
      search: searchParams.get("search") || "",
      sortBy: searchParams.get("sortBy") || "sortOrder",
      sortOrder: searchParams.get("sortOrder") || "asc",
      page: searchParams.get("page") || 1,
      pageSize: searchParams.get("pageSize") || 20,
    });

    const result = await listCategories(query);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * POST /api/categories
 * Creates a new category. Body: { name, image?, active?, sortOrder? }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const input = createCategorySchema.parse(body);
    const category = await createCategory(input);
    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
