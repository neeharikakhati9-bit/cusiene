import { NextRequest, NextResponse } from "next/server";
import { listUsers, updateUserRole, deleteUser } from "@/lib/settings/service";
import { userQuerySchema, updateUserRoleSchema } from "@/lib/settings/schemas";
import { handleApiError } from "@/lib/api-error";

/** GET /api/settings/users — List users */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const query = userQuerySchema.parse({
      search: searchParams.get("search") || "",
      role: searchParams.get("role") || undefined,
      sortBy: searchParams.get("sortBy") || "createdAt",
      sortOrder: searchParams.get("sortOrder") || "desc",
      page: searchParams.get("page") || 1,
      pageSize: searchParams.get("pageSize") || 20,
    });
    const result = await listUsers(query);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}

/** PATCH /api/settings/users — Update user role */
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const input = updateUserRoleSchema.parse(body);
    const user = await updateUserRole(input);
    return NextResponse.json(user);
  } catch (error) {
    return handleApiError(error);
  }
}

/** DELETE /api/settings/users?id=... — Delete a user */
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "User id is required" }, { status: 400 });
    }
    await deleteUser(id);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleApiError(error);
  }
}
