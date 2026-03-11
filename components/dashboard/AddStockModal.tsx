"use client";
import { useState, useEffect, useRef } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Search, Loader2 } from "lucide-react";

interface AddStockModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (symbol: string, shares: number, costBasis: number) => Promise<void>;
}

interface SearchResult {
  symbol: string;
  name: string;
}

export function AddStockModal({ open, onClose, onAdd }: AddStockModalProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selected, setSelected] = useState<SearchResult | null>(null);
  const [shares, setShares] = useState("");
  const [costBasis, setCostBasis] = useState("");
  const [searching, setSearching] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (!query.trim() || selected) return;
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.results ?? []);
      } finally {
        setSearching(false);
      }
    }, 400);
    return () => clearTimeout(debounceRef.current);
  }, [query, selected]);

  function handleClose() {
    setQuery("");
    setResults([]);
    setSelected(null);
    setShares("");
    setCostBasis("");
    onClose();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !shares || !costBasis) return;
    setSubmitting(true);
    try {
      await onAdd(selected.symbol, parseFloat(shares), parseFloat(costBasis));
      handleClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open={open} onClose={handleClose} title="Add Stock or ETF">
      <form onSubmit={handleSubmit} className="space-y-4">
        {!selected ? (
          <div className="relative">
            <div className="flex items-center gap-2 bg-background border border-border rounded-xl px-3 py-2.5">
              {searching ? (
                <Loader2 size={16} className="text-gray-400 animate-spin" />
              ) : (
                <Search size={16} className="text-gray-400" />
              )}
              <input
                autoFocus
                type="text"
                placeholder="Search ticker or company name..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="bg-transparent text-white placeholder-gray-500 outline-none flex-1 text-sm"
              />
            </div>

            {results.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-xl overflow-hidden z-10 shadow-xl">
                {results.map((r) => (
                  <button
                    key={r.symbol}
                    type="button"
                    onClick={() => {
                      setSelected(r);
                      setQuery(r.symbol);
                      setResults([]);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-border transition-colors text-left"
                  >
                    <span className="font-mono font-bold text-white text-sm w-16 shrink-0">
                      {r.symbol}
                    </span>
                    <span className="text-gray-400 text-sm truncate">{r.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between bg-blue-600/10 border border-blue-500/30 rounded-xl px-4 py-3">
            <div>
              <p className="font-bold text-white font-mono">{selected.symbol}</p>
              <p className="text-gray-400 text-sm">{selected.name}</p>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="text-gray-400 hover:text-white text-sm"
            >
              Change
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Shares owned</label>
            <input
              type="number"
              step="0.0001"
              min="0"
              placeholder="0.00"
              value={shares}
              onChange={(e) => setShares(e.target.value)}
              className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-white placeholder-gray-500 outline-none focus:border-blue-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Cost basis / share ($)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={costBasis}
              onChange={(e) => setCostBasis(e.target.value)}
              className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-white placeholder-gray-500 outline-none focus:border-blue-500 text-sm"
            />
          </div>
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={!selected || !shares || !costBasis || submitting}
        >
          {submitting ? <Loader2 size={16} className="animate-spin" /> : null}
          Add to Portfolio
        </Button>
      </form>
    </Modal>
  );
}
