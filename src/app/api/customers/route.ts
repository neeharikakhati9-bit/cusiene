import { NextRequest, NextResponse } from "next/server";
import { listCustomers } from "@/lib/customers/service";
import { customerQuerySchema } from "@/lib/customers/schemas";
import { handleApiError } from "@/lib/api-error";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const query = customerQuerySchema.parse({
      search: searchParams.get("search") || "",
      role: searchParams.get("role") || undefined,
      sortBy: searchParams.get("sortBy") || "createdAt",
      sortOrder: searchParams.get("sortOrder") || "desc",
      page: searchParams.get("page") || 1,
      pageSize: searchParams.get("pageSize") || 20,
    });
    const result = await listCustomers(query);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
