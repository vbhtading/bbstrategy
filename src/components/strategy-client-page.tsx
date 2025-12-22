"use client";

import * as React from "react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, TrendingUp, Hash, Target, Scale, Percent } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface BacktestResult {
  ticker: string;
  totalTrades: number;
  winPercentage: number;
  profitFactor: number;
  cumulativeProfit: number;
  sharpeRatio: number;
  sortinoRatio: number;
  calmarRatio: number;
  profitHistory: { date: string; cumulativeProfit: number }[];
}

function MetricCard({ title, value, icon: Icon, description }: { title: string; value: string; icon: React.ElementType, description?: string }) {
    return (
        <Card className="bg-card/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                {description && <p className="text-xs text-muted-foreground">{description}</p>}
            </CardContent>
        </Card>
    )
}

function StrategyPageSkeleton() {
    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-4 w-64 mt-2" />
                </CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[...Array(7)].map((_, i) => (
                       <Card key={i} className="bg-card/50">
                           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                               <Skeleton className="h-4 w-24" />
                               <Skeleton className="h-4 w-4" />
                           </CardHeader>
                           <CardContent>
                               <Skeleton className="h-7 w-32" />
                           </CardContent>
                       </Card>
                    ))}
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-40" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-72 w-full" />
                </CardContent>
            </Card>
        </div>
    )
}


export function StrategyClientPage({ ticker }: { ticker: string }) {
  const [result, setResult] = React.useState<BacktestResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    async function runBacktest() {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/backtest/${ticker}`);
        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || "Failed to run backtest.");
        }
        const data: BacktestResult = await response.json();
        setResult(data);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setIsLoading(false);
      }
    }

    runBacktest();
  }, [ticker]);

  if (isLoading) {
    return <StrategyPageSkeleton />;
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!result) {
    return <p>No results to display.</p>;
  }

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

  const formatNumber = (value: number) => 
    new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);


  return (
    <div className="space-y-6">
        <Card>
            <CardHeader>
                <CardTitle className="text-2xl">Backtest Results for {result.ticker}</CardTitle>
                 <CardDescription>
                    Strategy: Enter on weekly close &gt; 50-week upper Bollinger Band. Exit on close &lt; 100-week EMA or trailing ATR(14, 1.8) stop.
                </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
               <MetricCard title="Cumulative Profit" value={formatCurrency(result.cumulativeProfit)} icon={TrendingUp} />
               <MetricCard title="Total Trades" value={result.totalTrades.toString()} icon={Hash} />
               <MetricCard title="Win Rate" value={`${formatNumber(result.winPercentage)}%`} icon={Target} />
               <MetricCard title="Profit Factor" value={isFinite(result.profitFactor) ? formatNumber(result.profitFactor) : "∞"} icon={Scale} />
               <MetricCard title="Sharpe Ratio" value={formatNumber(result.sharpeRatio)} icon={Percent} />
               <MetricCard title="Sortino Ratio" value={formatNumber(result.sortinoRatio)} icon={Percent} />
               <MetricCard title="Calmar Ratio" value={formatNumber(result.calmarRatio)} icon={Percent} />
            </CardContent>
        </Card>

      <Card>
        <CardHeader>
          <CardTitle>Equity Curve</CardTitle>
           <CardDescription>Cumulative profit over 15 years</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-72 w-full">
            <ResponsiveContainer>
              <AreaChart data={result.profitHistory}>
                <defs>
                  <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(str) => {
                      const date = new Date(str);
                      return date.getFullYear().toString();
                  }}
                  interval="preserveStartEnd"
                  minTickGap={80}
                  stroke="hsl(var(--muted-foreground))"
                  />
                <YAxis 
                    tickFormatter={(val) => formatCurrency(val)}
                    stroke="hsl(var(--muted-foreground))"
                    domain={['auto', 'auto']}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    borderColor: "hsl(var(--border))",
                  }}
                  labelFormatter={(label) => new Date(label).toLocaleDateString()}
                  formatter={(value: number) => [formatCurrency(value), "Cumulative Profit"]}
                />
                <Area
                  type="monotone"
                  dataKey="cumulativeProfit"
                  stroke="hsl(var(--accent))"
                  fill="url(#profitGradient)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
