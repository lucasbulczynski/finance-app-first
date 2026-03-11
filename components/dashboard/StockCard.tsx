"use client";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Trash2, Edit2 } from "lucide-react";
import { formatCurrency, formatPercent, formatLargeNumber } from "@/lib/utils";

interface StockCardProps {
  holding: {
    id: string;
    symbol: string;
    shares: number;
    costBasis: number;
  };
  quote?: {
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
  };
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
}

export function StockCard({ holding, quote, onDelete, onEdit }: StockCardProps) {
  const price = quote?.price ?? 0;
  const totalValue = price * holding.shares;
  const totalCost = holding.costBasis * holding.shares;
  const totalGain = totalValue - totalCost;
  const totalGainPct = totalCost > 0 ? (totalGain / totalCost) * 100 : 0;
  const isPositiveDay = (quote?.changePercent ?? 0) >= 0;
  const isPositiveTotal = totalGain >= 0;

  return (
    <Card hover className="group">
      <CardContent className="pt-5">
        <div className="flex items-start justify-between mb-3">
          <Link href={`/stock/${holding.symbol}`} className="flex-1">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="font-bold text-white font-mono text-lg">
                {holding.symbol}
              </span>
              {quote?.marketState === "PRE" && (
                <span className="text-xs text-yellow-400 bg-yellow-400/10 px-1.5 py-0.5 rounded-md">
                  PRE
                </span>
              )}
              {quote?.marketState === "POST" && (
                <span className="text-xs text-orange-400 bg-orange-400/10 px-1.5 py-0.5 rounded-md">
                  AH
                </span>
              )}
            </div>
            <p className="text-gray-400 text-xs truncate max-w-[160px]">
              {quote?.name ?? "—"}
            </p>
          </Link>

          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onEdit(holding.id)}
              className="p-1.5 text-gray-500 hover:text-blue-400 transition-colors rounded-lg hover:bg-blue-400/10"
            >
              <Edit2 size={14} />
            </button>
            <button
              onClick={() => onDelete(holding.id)}
              className="p-1.5 text-gray-500 hover:text-red-400 transition-colors rounded-lg hover:bg-red-400/10"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>

        {/* Current price */}
        <div className="flex items-end justify-between mb-4">
          <div>
            <p className="text-2xl font-bold text-white">
              {price > 0 ? formatCurrency(price) : "—"}
            </p>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant={isPositiveDay ? "gain" : "loss"}>
                {formatPercent(quote?.changePercent ?? 0)} today
              </Badge>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-400">
              {holding.shares} shares
            </p>
            <p className="text-sm font-semibold text-white">
              {totalValue > 0 ? formatCurrency(totalValue) : "—"}
            </p>
          </div>
        </div>

        {/* Performance row */}
        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-border">
          <div className="text-center">
            <p className="text-xs text-gray-500 mb-1">MTD</p>
            <p className={`text-sm font-semibold ${(quote?.mtd ?? 0) >= 0 ? "text-emerald-400" : "text-red-400"}`}>
              {formatPercent(quote?.mtd ?? 0)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 mb-1">YTD</p>
            <p className={`text-sm font-semibold ${(quote?.ytd ?? 0) >= 0 ? "text-emerald-400" : "text-red-400"}`}>
              {formatPercent(quote?.ytd ?? 0)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 mb-1">Total P&L</p>
            <p className={`text-sm font-semibold ${isPositiveTotal ? "text-emerald-400" : "text-red-400"}`}>
              {formatPercent(totalGainPct)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
