import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getQuotes, getMTDPerformance, getYTDPerformance } from "@/lib/yahoo-finance";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const symbolsParam = searchParams.get("symbols");
  if (!symbolsParam) return NextResponse.json({ stocks: [] });

  const symbols = symbolsParam.split(",").map((s) => s.trim().toUpperCase());

  const [quotes, ...performances] = await Promise.all([
    getQuotes(symbols),
    ...symbols.flatMap((s) => [getMTDPerformance(s), getYTDPerformance(s)]),
  ]);

  // Pair MTD/YTD with each symbol
  const performanceMap: Record<string, { mtd: number; ytd: number }> = {};
  for (let i = 0; i < symbols.length; i++) {
    performanceMap[symbols[i]] = {
      mtd: (performances[i * 2] as number) ?? 0,
      ytd: (performances[i * 2 + 1] as number) ?? 0,
    };
  }

  const enriched = quotes.map((q) => ({
    ...q,
    mtd: performanceMap[q.symbol]?.mtd ?? 0,
    ytd: performanceMap[q.symbol]?.ytd ?? 0,
  }));

  return NextResponse.json({ stocks: enriched });
}
