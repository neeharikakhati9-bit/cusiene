import { NextRequest, NextResponse } from "next/server";
import { getCategory, updateCategory, deleteCategory } from "@/lib/categories/service";
import { updateCategorySchema } from "@/lib/categories/schemas";
import { handleApiError } from "@/lib/api-error";

/**
 * GET /api/categories/[id]
 * Returns a single category by id.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const category = await getCategory(id);
    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }
    return NextResponse.json(category);
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * PATCH /api/categories/[id]
 * Updates a category. Body: { name?, image?, active?, sortOrder? }
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const input = updateCategorySchema.parse(body);
    const category = await updateCategory(id, input);
    return NextResponse.json(category);
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * DELETE /api/categories/[id]
 * Deletes a category.
 */
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await deleteCategory(id);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleApiError(error);
  }
}
