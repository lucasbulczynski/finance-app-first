import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getNewsForPortfolio, getCompanyNews } from "@/lib/finnhub";

export async function GET(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const symbolsParam = searchParams.get("symbols");
  const singleSymbol = searchParams.get("symbol");

  if (singleSymbol) {
    const news = await getCompanyNews(singleSymbol.toUpperCase(), 10);
    return NextResponse.json({ news });
  }

  if (!symbolsParam) return NextResponse.json({ news: {} });

  const symbols = symbolsParam.split(",").map((s) => s.trim().toUpperCase());
  const news = await getNewsForPortfolio(symbols);
  return NextResponse.json({ news });
}
