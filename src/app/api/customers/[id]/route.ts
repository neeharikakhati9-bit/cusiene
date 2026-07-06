import { NextRequest, NextResponse } from "next/server";
import { getCustomer, updateCustomerProfile } from "@/lib/customers/service";
import { updateCustomerProfileSchema } from "@/lib/customers/schemas";
import { handleApiError } from "@/lib/api-error";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const customer = await getCustomer(id);
    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }
    return NextResponse.json(customer);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const input = updateCustomerProfileSchema.parse(body);
    const customer = await updateCustomerProfile(id, input);
    return NextResponse.json(customer);
  } catch (error) {
    return handleApiError(error);
  }
}
