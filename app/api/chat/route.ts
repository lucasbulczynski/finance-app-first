import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { getCompanyNews } from "@/lib/finnhub";
import { getQuote } from "@/lib/yahoo-finance";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json() as {
    symbol: string;
    query: string;
    messages?: Array<{ role: "user" | "assistant"; content: string }>;
  };

  const { symbol, query, messages = [] } = body;

  if (!symbol || !query) {
    return NextResponse.json({ error: "symbol and query required" }, { status: 400 });
  }

  // Fetch fresh news + quote to give Claude context
  const [news, quote] = await Promise.all([
    getCompanyNews(symbol.toUpperCase(), 10),
    getQuote(symbol.toUpperCase()),
  ]);

  const newsContext = news
    .map(
      (a, i) =>
        `[Article ${i + 1}]
Headline: ${a.headline}
Source: ${a.source}
Summary: ${a.summary}
URL: ${a.url}
Published: ${new Date(a.datetime * 1000).toLocaleString()}`
    )
    .join("\n\n");

  const stockContext = quote
    ? `Stock: ${quote.name} (${quote.symbol})
Current Price: $${quote.price.toFixed(2)}
Today's Change: ${quote.changePercent.toFixed(2)}%
Market Cap: ${quote.marketCap ? `$${(quote.marketCap / 1e9).toFixed(2)}B` : "N/A"}`
    : `Symbol: ${symbol}`;

  const systemPrompt = `You are a financial news analyst assistant embedded in a personal finance dashboard. You help users find the most relevant news articles for their specific interests.

Current stock context:
${stockContext}

Today's available news articles for ${symbol}:
${newsContext || "No news articles available for today."}

Your job:
1. Analyze the user's query to understand what topics, themes, or events they care about
2. Find and highlight the most relevant articles from the list above that match their query
3. Cite specific articles by their headline and source
4. Provide a concise, insightful summary of what those articles say about the queried topic
5. If no articles match the query, say so clearly and explain what today's news is actually about
6. Keep responses concise and focused — this is a dashboard, not a report

Always include the source and link when referencing an article.`;

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: systemPrompt,
    messages: [
      ...messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
      { role: "user", content: query },
    ],
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text : "";

  return NextResponse.json({ response: text, articles: news });
}
