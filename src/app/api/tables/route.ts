import { NextRequest, NextResponse } from "next/server";
import { listTables, createTable } from "@/lib/tables/service";
import { createTableSchema, tableQuerySchema } from "@/lib/tables/schemas";
import { handleApiError } from "@/lib/api-error";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const query = tableQuerySchema.parse({
      search: searchParams.get("search") || "",
      status: searchParams.get("status") || undefined,
      sortBy: searchParams.get("sortBy") || "name",
      sortOrder: searchParams.get("sortOrder") || "asc",
      page: searchParams.get("page") || 1,
      pageSize: searchParams.get("pageSize") || 50,
    });
    const result = await listTables(query);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const input = createTableSchema.parse(body);
    const table = await createTable(input);
    return NextResponse.json(table, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
