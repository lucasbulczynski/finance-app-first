"use client";
import { useState, useEffect, useCallback } from "react";
import { Plus, RefreshCw, Wifi, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StockCard } from "@/components/dashboard/StockCard";
import { PortfolioSummary } from "@/components/dashboard/PortfolioSummary";
import { NewsSection } from "@/components/dashboard/NewsSection";
import { AddStockModal } from "@/components/dashboard/AddStockModal";
import { getPollInterval, getMarketSession } from "@/lib/market-hours";

interface Holding {
  id: string;
  symbol: string;
  shares: number;
  costBasis: number;
}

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

export default function DashboardPage() {
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [quotes, setQuotes] = useState<Record<string, StockData>>({});
  const [newsMap, setNewsMap] = useState<Record<string, NewsArticle[]>>({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"portfolio" | "news">("portfolio");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  async function fetchHoldings() {
    const res = await fetch("/api/portfolio");
    const data = await res.json();
    return data.holdings as Holding[];
  }

  const fetchQuotes = useCallback(async (holdingList: Holding[]) => {
    if (holdingList.length === 0) return;
    const symbols = holdingList.map((h) => h.symbol).join(",");
    const res = await fetch(`/api/stocks?symbols=${symbols}`);
    const data = await res.json();
    const map: Record<string, StockData> = {};
    for (const s of data.stocks) map[s.symbol] = s;
    setQuotes(map);
    setLastUpdated(new Date());
  }, []);

  const fetchNews = useCallback(async (holdingList: Holding[]) => {
    if (holdingList.length === 0) return;
    const symbols = holdingList.map((h) => h.symbol).join(",");
    const res = await fetch(`/api/news?symbols=${symbols}`);
    const data = await res.json();
    setNewsMap(data.news ?? {});
  }, []);

  useEffect(() => {
    fetchHoldings().then((h) => {
      setHoldings(h);
      fetchQuotes(h);
      fetchNews(h);
    });
  }, [fetchQuotes, fetchNews]);

  useEffect(() => {
    if (holdings.length === 0) return;
    const interval = getPollInterval();
    if (interval === 0) return;
    const timer = setInterval(() => fetchQuotes(holdings), interval);
    return () => clearInterval(timer);
  }, [holdings, fetchQuotes]);

  useEffect(() => {
    if (holdings.length === 0) return;
    const timer = setInterval(() => fetchNews(holdings), 5 * 60 * 1000);
    return () => clearInterval(timer);
  }, [holdings, fetchNews]);

  async function handleAddStock(symbol: string, shares: number, costBasis: number) {
    await fetch("/api/portfolio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ symbol, shares, costBasis }),
    });
    const updated = await fetchHoldings();
    setHoldings(updated);
    await Promise.all([fetchQuotes(updated), fetchNews(updated)]);
  }

  async function handleDelete(id: string) {
    await fetch(`/api/portfolio/${id}`, { method: "DELETE" });
    const updated = await fetchHoldings();
    setHoldings(updated);
    await Promise.all([fetchQuotes(updated), fetchNews(updated)]);
  }

  async function handleRefresh() {
    setRefreshing(true);
    await Promise.all([fetchQuotes(holdings), fetchNews(holdings)]);
    setRefreshing(false);
  }

  const session = getMarketSession();
  const marketLabel = {
    open: "Market Open",
    pre: "Pre-Market",
    after: "After Hours",
    closed: "Market Closed",
  }[session];

  const marketColor = {
    open: "text-emerald-400",
    pre: "text-yellow-400",
    after: "text-orange-400",
    closed: "text-gray-500",
  }[session];

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Portfolio</h1>
          <div className="flex items-center gap-2 mt-1">
            {session === "open" ? (
              <Wifi size={12} className="text-emerald-400" />
            ) : (
              <WifiOff size={12} className="text-gray-500" />
            )}
            <span className={`text-xs ${marketColor}`}>{marketLabel}</span>
            {lastUpdated && (
              <span className="text-xs text-gray-600">
                · Updated {lastUpdated.toLocaleTimeString()}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="p-2 text-gray-400 hover:text-white transition-colors disabled:opacity-50"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          </button>
          <Button onClick={() => setShowAddModal(true)} size="sm">
            <Plus size={16} />
            Add
          </Button>
        </div>
      </div>

      {holdings.length > 0 && (
        <PortfolioSummary holdings={holdings} quotes={quotes} />
      )}

      <div className="flex items-center gap-1 mb-5 bg-surface rounded-xl p-1 w-fit">
        <button
          onClick={() => setActiveTab("portfolio")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === "portfolio"
              ? "bg-card text-white shadow-sm"
              : "text-gray-400 hover:text-white"
          }`}
        >
          Holdings
        </button>
        <button
          onClick={() => setActiveTab("news")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === "news"
              ? "bg-card text-white shadow-sm"
              : "text-gray-400 hover:text-white"
          }`}
        >
          News
        </button>
      </div>

      {holdings.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-14 h-14 rounded-2xl bg-blue-600/10 flex items-center justify-center mb-4">
            <Plus size={24} className="text-blue-400" />
          </div>
          <h2 className="text-lg font-semibold text-white mb-2">No holdings yet</h2>
          <p className="text-gray-400 text-sm mb-6 max-w-xs">
            Add your first stock or ETF to start tracking your portfolio
          </p>
          <Button onClick={() => setShowAddModal(true)}>
            <Plus size={16} />
            Add your first holding
          </Button>
        </div>
      )}

      {activeTab === "portfolio" && holdings.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {holdings.map((h) => (
            <StockCard
              key={h.id}
              holding={h}
              quote={quotes[h.symbol]}
              onDelete={handleDelete}
              onEdit={() => {}}
            />
          ))}
        </div>
      )}

      {activeTab === "news" && holdings.length > 0 && (
        <NewsSection
          newsMap={newsMap}
          symbols={holdings.map((h) => h.symbol)}
        />
      )}

      <AddStockModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={handleAddStock}
      />
    </div>
  );
}
