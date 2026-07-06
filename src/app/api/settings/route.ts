import { NextRequest, NextResponse } from "next/server";
import {
  listSettings,
  getRestaurantInfo,
  updateRestaurantInfo,
  getTaxSettings,
  updateTaxSettings,
  getCurrencySettings,
  updateCurrencySettings,
  getThemeSettings,
  updateThemeSettings,
} from "@/lib/settings/service";
import {
  restaurantInfoSchema,
  taxSettingsSchema,
  currencySettingsSchema,
  themeSettingsSchema,
} from "@/lib/settings/schemas";
import { handleApiError } from "@/lib/api-error";

/** GET /api/settings — List all settings or by group */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const group = searchParams.get("group") || undefined;

    if (group) {
      const settings = await listSettings(group);
      return NextResponse.json({ settings });
    }

    const [restaurant, tax, currency, theme] = await Promise.all([
      getRestaurantInfo(),
      getTaxSettings(),
      getCurrencySettings(),
      getThemeSettings(),
    ]);

    return NextResponse.json({ restaurant, tax, currency, theme });
  } catch (error) {
    return handleApiError(error);
  }
}

/** PATCH /api/settings — Update settings by group */
export async function PATCH(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const group = searchParams.get("group");
    const body = await request.json();

    if (!group) {
      return NextResponse.json(
        { error: "group query parameter is required" },
        { status: 400 }
      );
    }

    let result: unknown;
    switch (group) {
      case "restaurant": {
        const input = restaurantInfoSchema.partial().parse(body) as Partial<import("@/lib/settings/schemas").RestaurantInfoInput>;
        result = await updateRestaurantInfo(input as import("@/lib/settings/schemas").RestaurantInfoInput);
        break;
      }
      case "tax": {
        const input = taxSettingsSchema.partial().parse(body) as Partial<import("@/lib/settings/schemas").TaxSettingsInput>;
        result = await updateTaxSettings(input as import("@/lib/settings/schemas").TaxSettingsInput);
        break;
      }
      case "currency": {
        const input = currencySettingsSchema.partial().parse(body) as Partial<import("@/lib/settings/schemas").CurrencySettingsInput>;
        result = await updateCurrencySettings(input as import("@/lib/settings/schemas").CurrencySettingsInput);
        break;
      }
      case "theme": {
        const input = themeSettingsSchema.partial().parse(body) as Partial<import("@/lib/settings/schemas").ThemeSettingsInput>;
        result = await updateThemeSettings(input as import("@/lib/settings/schemas").ThemeSettingsInput);
        break;
      }
      default:
        return NextResponse.json(
          { error: `Unknown settings group: ${group}` },
          { status: 400 }
        );
    }

    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
