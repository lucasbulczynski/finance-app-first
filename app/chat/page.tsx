"use client";
import { useState, useRef, useEffect } from "react";
import { Send, Loader2, Bot, User, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ArticleRef {
  id: string;
  symbol: string;
  headline: string;
  source: string;
  url: string;
  datetime: number;
}

const SUGGESTED_QUERIES = [
  "automation and robotics",
  "earnings and revenue",
  "leadership changes",
  "regulatory risks",
  "product launches",
  "analyst upgrades",
];

export default function ChatPage() {
  const [symbol, setSymbol] = useState("");
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [articles, setArticles] = useState<ArticleRef[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeSymbol, setActiveSymbol] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSubmit(e?: React.FormEvent, suggestedQuery?: string) {
    e?.preventDefault();
    const q = suggestedQuery ?? query;
    if (!symbol.trim() || !q.trim() || loading) return;

    const userMessage: Message = { role: "user", content: q };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setQuery("");
    setLoading(true);
    setActiveSymbol(symbol.toUpperCase());

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symbol: symbol.toUpperCase(),
          query: q,
          messages: messages,
        }),
      });
      const data = await res.json();
      setMessages([...newMessages, { role: "assistant", content: data.response }]);
      if (data.articles) setArticles(data.articles);
    } catch {
      setMessages([
        ...newMessages,
        { role: "assistant", content: "Sorry, something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleNewSearch() {
    setMessages([]);
    setArticles([]);
    setActiveSymbol("");
  }

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] md:h-screen max-w-3xl mx-auto">
      <div className="p-4 md:p-6 border-b border-border">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 rounded-lg bg-blue-600/20 flex items-center justify-center">
            <Bot size={16} className="text-blue-400" />
          </div>
          <h1 className="text-xl font-bold text-white">AI News Chat</h1>
        </div>
        <p className="text-sm text-gray-400 ml-11">
          Ask about specific themes or topics in today's news for any stock or ETF
        </p>
      </div>

      {/* Ticker input */}
      <div className="px-4 md:px-6 py-3 border-b border-border bg-surface">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-background border border-border rounded-xl px-3 py-2">
            <Search size={14} className="text-gray-400" />
            <input
              type="text"
              placeholder="Ticker symbol (e.g. TSLA)"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              className="bg-transparent text-white placeholder-gray-500 outline-none font-mono font-bold text-sm w-40"
              maxLength={10}
            />
          </div>
          {messages.length > 0 && (
            <button
              onClick={handleNewSearch}
              className="text-xs text-gray-400 hover:text-white transition-colors"
            >
              New search
            </button>
          )}
          {activeSymbol && (
            <span className="text-xs text-gray-500">
              Searching news for <span className="text-blue-400 font-mono font-bold">{activeSymbol}</span>
            </span>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-14 h-14 rounded-2xl bg-blue-600/15 flex items-center justify-center mb-4">
              <Bot size={28} className="text-blue-400" />
            </div>
            <h2 className="text-lg font-semibold text-white mb-2">
              Search news by topic
            </h2>
            <p className="text-sm text-gray-400 mb-6 max-w-sm">
              Enter a ticker above, then ask about any theme or topic you want to find in today's news
            </p>

            <div className="grid grid-cols-2 gap-2 w-full max-w-sm">
              {SUGGESTED_QUERIES.map((q) => (
                <button
                  key={q}
                  onClick={() => {
                    setQuery(q);
                    handleSubmit(undefined, q);
                  }}
                  disabled={!symbol.trim()}
                  className="px-3 py-2 bg-card border border-border rounded-xl text-xs text-gray-300 hover:border-blue-500 hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed text-left"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {msg.role === "assistant" && (
              <div className="w-7 h-7 rounded-lg bg-blue-600/20 flex items-center justify-center shrink-0 mt-0.5">
                <Bot size={14} className="text-blue-400" />
              </div>
            )}

            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-blue-600 text-white rounded-tr-sm"
                  : "bg-card border border-border text-gray-100 rounded-tl-sm"
              }`}
            >
              {msg.content.split("\n").map((line, j) => (
                <p key={j} className={j > 0 ? "mt-2" : ""}>
                  {line}
                </p>
              ))}
            </div>

            {msg.role === "user" && (
              <div className="w-7 h-7 rounded-lg bg-gray-700 flex items-center justify-center shrink-0 mt-0.5">
                <User size={14} className="text-gray-300" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 justify-start">
            <div className="w-7 h-7 rounded-lg bg-blue-600/20 flex items-center justify-center shrink-0">
              <Bot size={14} className="text-blue-400" />
            </div>
            <div className="bg-card border border-border rounded-2xl rounded-tl-sm px-4 py-3">
              <Loader2 size={16} className="animate-spin text-gray-400" />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div className="p-4 md:p-6 border-t border-border bg-surface">
        <form onSubmit={handleSubmit} className="flex gap-3">
          <input
            type="text"
            placeholder={
              symbol
                ? `Ask about ${symbol} news... (e.g. "find news about automation")`
                : "Enter a ticker above first"
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={!symbol.trim() || loading}
            className="flex-1 bg-background border border-border rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 disabled:opacity-50"
          />
          <Button
            type="submit"
            disabled={!symbol.trim() || !query.trim() || loading}
            className="shrink-0"
          >
            {loading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Send size={16} />
            )}
          </Button>
        </form>
        <p className="text-xs text-gray-600 mt-2 text-center">
          Searches today's news articles · Powered by Claude
        </p>
      </div>
    </div>
  );
}
