import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getHistorical } from "@/lib/yahoo-finance";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const symbol = searchParams.get("symbol");
  const period = (searchParams.get("period") ?? "1mo") as
    | "1mo"
    | "3mo"
    | "6mo"
    | "1y"
    | "ytd";

  if (!symbol) return NextResponse.json({ error: "Symbol required" }, { status: 400 });

  const data = await getHistorical(symbol.toUpperCase(), period);
  return NextResponse.json({ data });
}
