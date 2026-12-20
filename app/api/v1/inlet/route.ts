import { NextResponse } from "next/server";
import { getOrCreateUser } from "@/lib/db/users";
import { ensureTablesExist, getCurrencySettings } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const data = await req.json();
    await ensureTablesExist();
    const user = await getOrCreateUser(data.user);
    const currencySettings = await getCurrencySettings();
    const currency = currencySettings.currencies.find(
      (item) => item.code === currencySettings.activeCurrency
    );
    if (!currency) {
      throw new Error("当前货币配置不存在");
    }

    return NextResponse.json({
      success: true,
      balance: Number(user.balance),
      currencySymbol: currency.symbol,
      message: "请求成功",
    });
  } catch (error) {
    console.error("Inlet error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "处理请求时发生错误",
        error_type: error instanceof Error ? error.name : "UNKNOWN_ERROR",
      },
      { status: 500 }
    );
  }
}
