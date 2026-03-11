import yahooFinance from "yahoo-finance2";

export interface StockQuote {
  symbol: string;
  name: string;
  price: number;
  previousClose: number;
  change: number;
  changePercent: number;
  marketCap?: number;
  volume?: number;
  avgVolume?: number;
  high52w?: number;
  low52w?: number;
  peRatio?: number;
  eps?: number;
  dividendYield?: number;
  marketState?: string;
}

export interface HistoricalPoint {
  date: string;
  close: number;
}

export async function getQuote(symbol: string): Promise<StockQuote | null> {
  try {
    const result = await yahooFinance.quote(symbol);

    return {
      symbol: result.symbol,
      name: result.shortName ?? result.longName ?? symbol,
      price: result.regularMarketPrice ?? 0,
      previousClose: result.regularMarketPreviousClose ?? 0,
      change: result.regularMarketChange ?? 0,
      changePercent: result.regularMarketChangePercent ?? 0,
      marketCap: result.marketCap,
      volume: result.regularMarketVolume,
      avgVolume: result.averageDailyVolume3Month,
      high52w: result.fiftyTwoWeekHigh,
      low52w: result.fiftyTwoWeekLow,
      peRatio: result.trailingPE,
      eps: result.epsTrailingTwelveMonths,
      dividendYield: result.dividendYield,
      marketState: result.marketState,
    };
  } catch {
    return null;
  }
}

export async function getQuotes(symbols: string[]): Promise<StockQuote[]> {
  const results = await Promise.allSettled(symbols.map(getQuote));
  return results
    .filter(
      (r): r is PromiseFulfilledResult<StockQuote> =>
        r.status === "fulfilled" && r.value !== null
    )
    .map((r) => r.value);
}

export async function getHistorical(
  symbol: string,
  period: "1mo" | "3mo" | "6mo" | "1y" | "ytd"
): Promise<HistoricalPoint[]> {
  try {
    const now = new Date();
    let startDate: Date;

    if (period === "ytd") {
      startDate = new Date(now.getFullYear(), 0, 1);
    } else {
      const months = { "1mo": 1, "3mo": 3, "6mo": 6, "1y": 12 };
      startDate = new Date(now);
      startDate.setMonth(now.getMonth() - (months[period] ?? 1));
    }

    const result = await yahooFinance.historical(symbol, {
      period1: startDate,
      period2: now,
      interval: "1d",
    });

    return result.map((d) => ({
      date: d.date.toISOString().split("T")[0],
      close: d.close ?? 0,
    }));
  } catch {
    return [];
  }
}

export async function getMTDPerformance(symbol: string): Promise<number> {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  try {
    const result = await yahooFinance.historical(symbol, {
      period1: startOfMonth,
      period2: now,
      interval: "1d",
    });
    if (result.length < 2) return 0;
    const first = result[0].close ?? 0;
    const last = result[result.length - 1].close ?? 0;
    return first === 0 ? 0 : ((last - first) / first) * 100;
  } catch {
    return 0;
  }
}

export async function getYTDPerformance(symbol: string): Promise<number> {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  try {
    const result = await yahooFinance.historical(symbol, {
      period1: startOfYear,
      period2: now,
      interval: "1d",
    });
    if (result.length < 2) return 0;
    const first = result[0].close ?? 0;
    const last = result[result.length - 1].close ?? 0;
    return first === 0 ? 0 : ((last - first) / first) * 100;
  } catch {
    return 0;
  }
}
