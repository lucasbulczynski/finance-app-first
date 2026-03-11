"use client";
import { ExternalLink, Clock } from "lucide-react";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { timeAgo } from "@/lib/utils";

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

interface NewsSectionProps {
  newsMap: Record<string, NewsArticle[]>;
  symbols: string[];
}

export function NewsSection({ newsMap, symbols }: NewsSectionProps) {
  const allArticles = symbols
    .flatMap((s) => newsMap[s] ?? [])
    .sort((a, b) => b.relevanceScore - a.relevanceScore)
    .slice(0, 12);

  if (allArticles.length === 0) {
    return (
      <Card>
        <CardContent className="pt-5 text-center text-gray-500 text-sm py-12">
          No news articles found for today. Check back later.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {symbols.map((symbol) => {
        const articles = newsMap[symbol];
        if (!articles || articles.length === 0) return null;

        return (
          <Card key={symbol}>
            <CardHeader>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-white">{symbol}</span>
                <span className="text-xs text-gray-500">· Top news today</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {articles.map((article) => (
                  <a
                    key={article.id}
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex gap-3 group hover:bg-border/50 -mx-2 px-2 py-2 rounded-xl transition-colors"
                  >
                    {article.image && (
                      <img
                        src={article.image}
                        alt=""
                        className="w-16 h-12 object-cover rounded-lg shrink-0 bg-border"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-100 group-hover:text-white line-clamp-2 leading-snug mb-1">
                        {article.headline}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span className="text-blue-400 font-medium">{article.source}</span>
                        <span>·</span>
                        <Clock size={10} />
                        <span>{timeAgo(article.datetime)}</span>
                        <ExternalLink size={10} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
