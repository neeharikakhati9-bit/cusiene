import { NextRequest, NextResponse } from "next/server";
import { getFullReport, listExpenses, createExpense, deleteExpense } from "@/lib/reports/service";
import { dateRangeSchema, expenseQuerySchema, createExpenseSchema } from "@/lib/reports/schemas";
import { handleApiError } from "@/lib/api-error";

/** GET /api/reports — Full report or filtered by type */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const query = dateRangeSchema.parse({
      from: searchParams.get("from") || undefined,
      to: searchParams.get("to") || undefined,
      period: searchParams.get("period") || "daily",
    });
    const result = await getFullReport(query);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}

/** POST /api/reports — Create an expense entry */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const input = createExpenseSchema.parse(body);
    const expense = await createExpense(input);
    return NextResponse.json(expense, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

/** DELETE /api/reports?id=... — Delete an expense */
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Expense id is required" }, { status: 400 });
    }
    await deleteExpense(id);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleApiError(error);
  }
}
