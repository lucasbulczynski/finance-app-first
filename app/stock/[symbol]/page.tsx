"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ExternalLink, TrendingUp, TrendingDown, MessageSquare } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { PriceChart } from "@/components/stock/PriceChart";
import { formatCurrency, formatPercent, formatLargeNumber, formatVolume, timeAgo } from "@/lib/utils";

interface StockData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  mtd: number;
  ytd: number;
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

interface NewsArticle {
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

export default function StockDetailPage() {
  const { symbol } = useParams<{ symbol: string }>();
  const [stock, setStock] = useState<StockData | null>(null);
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const sym = symbol.toUpperCase();
    Promise.all([
      fetch(`/api/stocks?symbols=${sym}`).then((r) => r.json()),
      fetch(`/api/news?symbol=${sym}`).then((r) => r.json()),
    ]).then(([stockData, newsData]) => {
      setStock(stockData.stocks?.[0] ?? null);
      setNews(newsData.news ?? []);
      setLoading(false);
    });
  }, [symbol]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!stock) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-400">Could not load data for {symbol}</p>
        <Link href="/dashboard" className="text-blue-400 text-sm mt-2 inline-block">
          ← Back to dashboard
        </Link>
      </div>
    );
  }

  const isPositive = stock.changePercent >= 0;

  const fundamentals = [
    { label: "Market Cap", value: stock.marketCap ? formatLargeNumber(stock.marketCap) : "—" },
    { label: "P/E Ratio", value: stock.peRatio ? stock.peRatio.toFixed(2) : "—" },
    { label: "EPS (TTM)", value: stock.eps ? formatCurrency(stock.eps) : "—" },
    { label: "Dividend Yield", value: stock.dividendYield ? `${(stock.dividendYield * 100).toFixed(2)}%` : "—" },
    { label: "Volume", value: stock.volume ? formatVolume(stock.volume) : "—" },
    { label: "Avg Volume", value: stock.avgVolume ? formatVolume(stock.avgVolume) : "—" },
    { label: "52W High", value: stock.high52w ? formatCurrency(stock.high52w) : "—" },
    { label: "52W Low", value: stock.low52w ? formatCurrency(stock.low52w) : "—" },
  ];

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      {/* Back */}
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-5 transition-colors"
      >
        <ArrowLeft size={16} />
        Dashboard
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold text-white font-mono">{stock.symbol}</h1>
            {stock.marketState === "PRE" && (
              <span className="text-xs text-yellow-400 bg-yellow-400/10 px-2 py-1 rounded-lg">Pre-Market</span>
            )}
            {stock.marketState === "POST" && (
              <span className="text-xs text-orange-400 bg-orange-400/10 px-2 py-1 rounded-lg">After Hours</span>
            )}
          </div>
          <p className="text-gray-400">{stock.name}</p>
        </div>
        <Link
          href={`/chat?symbol=${stock.symbol}`}
          className="flex items-center gap-2 px-3 py-2 bg-blue-600/15 border border-blue-500/30 rounded-xl text-blue-400 text-sm hover:bg-blue-600/25 transition-colors"
        >
          <MessageSquare size={14} />
          AI Chat
        </Link>
      </div>

      {/* Price */}
      <div className="flex items-end gap-4 mb-6">
        <span className="text-5xl font-bold text-white">
          {formatCurrency(stock.price)}
        </span>
        <div className="flex items-center gap-2 mb-1">
          {isPositive ? (
            <TrendingUp size={20} className="text-emerald-400" />
          ) : (
            <TrendingDown size={20} className="text-red-400" />
          )}
          <Badge variant={isPositive ? "gain" : "loss"}>
            {formatCurrency(Math.abs(stock.change))} ({formatPercent(stock.changePercent)}) today
          </Badge>
        </div>
      </div>

      {/* Performance */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-gray-400 mb-1">Month to Date</p>
            <p className={`text-xl font-bold ${stock.mtd >= 0 ? "text-emerald-400" : "text-red-400"}`}>
              {formatPercent(stock.mtd)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-gray-400 mb-1">Year to Date</p>
            <p className={`text-xl font-bold ${stock.ytd >= 0 ? "text-emerald-400" : "text-red-400"}`}>
              {formatPercent(stock.ytd)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Chart */}
      <Card className="mb-6">
        <CardHeader>
          <h2 className="font-semibold text-white">Price History</h2>
        </CardHeader>
        <CardContent>
          <PriceChart symbol={stock.symbol} />
        </CardContent>
      </Card>

      {/* Fundamentals */}
      <Card className="mb-6">
        <CardHeader>
          <h2 className="font-semibold text-white">Fundamentals</h2>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {fundamentals.map(({ label, value }) => (
              <div key={label}>
                <p className="text-xs text-gray-500 mb-1">{label}</p>
                <p className="text-sm font-semibold text-white">{value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* News */}
      <Card>
        <CardHeader>
          <h2 className="font-semibold text-white">Today's News</h2>
        </CardHeader>
        <CardContent>
          {news.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-6">No news today for {symbol}</p>
          ) : (
            <div className="space-y-4">
              {news.map((article) => (
                <a
                  key={article.id}
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex gap-4 group hover:bg-border/50 -mx-2 px-2 py-3 rounded-xl transition-colors"
                >
                  {article.image && (
                    <img
                      src={article.image}
                      alt=""
                      className="w-20 h-14 object-cover rounded-lg shrink-0 bg-border"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-100 group-hover:text-white line-clamp-2 mb-1 leading-snug">
                      {article.headline}
                    </p>
                    <p className="text-xs text-gray-500 line-clamp-2 mb-1.5">
                      {article.summary}
                    </p>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-blue-400 font-medium">{article.source}</span>
                      <span className="text-gray-600">·</span>
                      <span className="text-gray-500">{timeAgo(article.datetime)}</span>
                      <ExternalLink size={10} className="text-gray-600 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </div>
                </a>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
