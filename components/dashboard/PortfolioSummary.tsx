"use client";
import { Card, CardContent } from "@/components/ui/Card";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { TrendingUp, TrendingDown, DollarSign, BarChart2 } from "lucide-react";

interface PortfolioSummaryProps {
  holdings: Array<{
    id: string;
    symbol: string;
    shares: number;
    costBasis: number;
  }>;
  quotes: Record<string, {
    price: number;
    changePercent: number;
    mtd: number;
    ytd: number;
  }>;
}

export function PortfolioSummary({ holdings, quotes }: PortfolioSummaryProps) {
  let totalValue = 0;
  let totalCost = 0;
  let totalDayChange = 0;

  for (const h of holdings) {
    const q = quotes[h.symbol];
    if (!q) continue;
    const value = q.price * h.shares;
    const cost = h.costBasis * h.shares;
    totalValue += value;
    totalCost += cost;
    totalDayChange += (q.changePercent / 100) * value;
  }

  const totalGain = totalValue - totalCost;
  const totalGainPct = totalCost > 0 ? (totalGain / totalCost) * 100 : 0;
  const dayChangePct = totalValue > 0 ? (totalDayChange / totalValue) * 100 : 0;

  const stats = [
    {
      label: "Portfolio Value",
      value: formatCurrency(totalValue),
      icon: DollarSign,
      color: "text-blue-400",
      bg: "bg-blue-400/10",
    },
    {
      label: "Today's Change",
      value: `${formatCurrency(totalDayChange)} (${formatPercent(dayChangePct)})`,
      icon: dayChangePct >= 0 ? TrendingUp : TrendingDown,
      color: dayChangePct >= 0 ? "text-emerald-400" : "text-red-400",
      bg: dayChangePct >= 0 ? "bg-emerald-400/10" : "bg-red-400/10",
    },
    {
      label: "Total P&L",
      value: `${formatCurrency(totalGain)} (${formatPercent(totalGainPct)})`,
      icon: totalGain >= 0 ? TrendingUp : TrendingDown,
      color: totalGain >= 0 ? "text-emerald-400" : "text-red-400",
      bg: totalGain >= 0 ? "bg-emerald-400/10" : "bg-red-400/10",
    },
    {
      label: "Positions",
      value: holdings.length.toString(),
      icon: BarChart2,
      color: "text-purple-400",
      bg: "bg-purple-400/10",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
      {stats.map(({ label, value, icon: Icon, color, bg }) => (
        <Card key={label}>
          <CardContent className="pt-4">
            <div className={`inline-flex items-center justify-center w-8 h-8 rounded-lg ${bg} mb-3`}>
              <Icon size={16} className={color} />
            </div>
            <p className="text-xs text-gray-400 mb-1">{label}</p>
            <p className={`text-sm font-bold ${color}`}>{value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
