const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY!;
const BASE_URL = "https://finnhub.io/api/v1";

export interface NewsArticle {
  id: string;
  symbol: string;
  headline: string;
  summary: string;
  source: string;
  url: string;
  image?: string;
  datetime: number;
  relevanceScore: number;
}

// Source credibility weights (higher = more credible)
const SOURCE_WEIGHTS: Record<string, number> = {
  Reuters: 1.0,
  "Associated Press": 1.0,
  "AP News": 1.0,
  Bloomberg: 0.95,
  "Financial Times": 0.95,
  "The Wall Street Journal": 0.95,
  WSJ: 0.95,
  CNBC: 0.9,
  "MarketWatch": 0.85,
  Forbes: 0.8,
  "Seeking Alpha": 0.75,
  "Yahoo Finance": 0.7,
  "Business Insider": 0.7,
  Barron: 0.85,
};

function getSourceWeight(source: string): number {
  for (const [key, weight] of Object.entries(SOURCE_WEIGHTS)) {
    if (source.toLowerCase().includes(key.toLowerCase())) return weight;
  }
  return 0.5; // default weight for unknown sources
}

function scoreArticle(article: {
  datetime: number;
  source: string;
  sentiment?: number;
}): number {
  const now = Date.now() / 1000;
  const ageHours = (now - article.datetime) / 3600;

  // Recency score: decays over 24 hours (0–1)
  const recencyScore = Math.max(0, 1 - ageHours / 24);

  // Source credibility (0–1)
  const sourceScore = getSourceWeight(article.source);

  // Sentiment magnitude (0–1), neutral = 0.5
  const sentimentScore = article.sentiment !== undefined
    ? Math.abs(article.sentiment - 0.5) * 2
    : 0.5;

  // Weighted composite
  return recencyScore * 0.4 + sourceScore * 0.4 + sentimentScore * 0.2;
}

async function fetchWithKey(endpoint: string): Promise<unknown> {
  const res = await fetch(`${BASE_URL}${endpoint}&token=${FINNHUB_API_KEY}`, {
    next: { revalidate: 300 }, // cache 5 minutes
  });
  if (!res.ok) throw new Error(`Finnhub error: ${res.status}`);
  return res.json();
}

export async function getCompanyNews(
  symbol: string,
  topN: number = 3
): Promise<NewsArticle[]> {
  const today = new Date();
  const from = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const fromStr = from.toISOString().split("T")[0];
  const toStr = today.toISOString().split("T")[0];

  try {
    const data = await fetchWithKey(
      `/company-news?symbol=${symbol}&from=${fromStr}&to=${toStr}`
    ) as Array<{
      id: number;
      headline: string;
      summary: string;
      source: string;
      url: string;
      image: string;
      datetime: number;
      sentiment?: number;
    }>;

    if (!Array.isArray(data) || data.length === 0) return [];

    const scored = data.map((article) => ({
      id: String(article.id),
      symbol,
      headline: article.headline,
      summary: article.summary,
      source: article.source,
      url: article.url,
      image: article.image || undefined,
      datetime: article.datetime,
      relevanceScore: scoreArticle({
        datetime: article.datetime,
        source: article.source,
        sentiment: article.sentiment,
      }),
    }));

    return scored
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, topN);
  } catch {
    return [];
  }
}

export async function getNewsForPortfolio(
  symbols: string[]
): Promise<Record<string, NewsArticle[]>> {
  const results = await Promise.allSettled(
    symbols.map(async (symbol) => ({ symbol, news: await getCompanyNews(symbol) }))
  );

  const newsMap: Record<string, NewsArticle[]> = {};
  for (const result of results) {
    if (result.status === "fulfilled") {
      newsMap[result.value.symbol] = result.value.news;
    }
  }
  return newsMap;
}

export async function searchSymbol(query: string): Promise<Array<{ symbol: string; name: string }>> {
  try {
    const data = await fetchWithKey(`/search?q=${encodeURIComponent(query)}`) as {
      result: Array<{ symbol: string; description: string; type: string }>;
    };
    return (data.result ?? [])
      .filter((r) => r.type === "Common Stock" || r.type === "ETP")
      .slice(0, 8)
      .map((r) => ({ symbol: r.symbol, name: r.description }));
  } catch {
    return [];
  }
}
