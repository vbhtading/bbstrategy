"use client"
import * as React from "react";
import {
  AlertTriangle,
  Eye,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  YAxis,
} from "recharts";

import type { StockInfo, TrendStatus, Timeframe } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { MOCK_STOCKS } from "@/lib/mock-data";
import { calculateBollingerBands, determineTrend } from "@/lib/bollinger";
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";
import { Skeleton } from "./ui/skeleton";

interface StockCardProps {
  ticker: string;
  onRemove: (ticker: string) => void;
}

const statusConfig: Record<
  TrendStatus,
  { icon: React.ElementType; label: string; color: string; bgColor: string }
> = {
  "Bullish but may correct": {
    icon: AlertTriangle,
    label: "Correction Watch",
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  "Bullish Zone": {
    icon: TrendingUp,
    label: "Bullish",
    color: "text-accent",
    bgColor: "bg-accent/10",
  },
  "Watch List": {
    icon: Eye,
    label: "Watch",
    color: "text-foreground",
    bgColor: "bg-muted",
  },
  "Bearish Zone": {
    icon: TrendingDown,
    label: "Bearish",
    color: "text-destructive",
    bgColor: "bg-destructive/10",
  },
  "N/A": {
    icon: AlertTriangle,
    label: "N/A",
    color: "text-muted-foreground",
    bgColor: "bg-muted/50",
  },
};

const TIMEFRAME_PERIODS: Record<Timeframe, number> = {
  daily: 20,
  weekly: 10,
  monthly: 5,
};

export function StockCard({ ticker, onRemove }: StockCardProps) {
  const [timeframe, setTimeframe] = React.useState<Timeframe>("daily");
  const [stock, setStock] = React.useState<StockInfo | null>(null);

  React.useEffect(() => {
    const stockData = MOCK_STOCKS[ticker];
    if (!stockData) {
      setStock(null);
      return;
    }
    const history = stockData.history[timeframe];
    const currentPrice = history[history.length - 1];
    const period = TIMEFRAME_PERIODS[timeframe];
    
    const bands = calculateBollingerBands(history, period);
    const status = determineTrend(currentPrice, bands);

    setStock({
        ticker,
        name: stockData.name,
        price: currentPrice,
        bands,
        status,
        priceHistory: history,
    });
  }, [ticker, timeframe]);


  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value);

  if (!stock) {
    return (
        <Card className="flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm transition-all duration-300 hover:shadow-lg p-4">
            <Skeleton className="h-6 w-20" />
            <Skeleton className="h-4 w-24 mt-1" />
            <Skeleton className="mt-4 h-8 w-32" />
            <div className="mt-2 h-[100px] w-full">
                <Skeleton className="h-full w-full"/>
            </div>
            <Skeleton className="my-4 h-px w-full" />
             <div className="grid grid-cols-3 gap-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
            </div>
        </Card>
    )
  }

  const config = statusConfig[stock.status] || statusConfig["N/A"];
  
  const chartData = stock.priceHistory.slice(-30).map((price, index) => ({
    name: `Day ${index + 1}`,
    price,
  }));

  return (
    <Card className="flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm transition-all duration-300 hover:shadow-lg">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 p-4">
        <div>
          <CardTitle className="text-xl font-bold">{stock.ticker}</CardTitle>
          <CardDescription className="text-sm">{stock.name}</CardDescription>
        </div>
        <Tabs
            value={timeframe}
            onValueChange={(value) => setTimeframe(value as Timeframe)}
            className="w-auto"
          >
            <TabsList className="grid w-full grid-cols-3 h-8 text-xs">
              <TabsTrigger value="daily" className="h-6 px-2 text-xs">D</TabsTrigger>
              <TabsTrigger value="weekly" className="h-6 px-2 text-xs">W</TabsTrigger>
              <TabsTrigger value="monthly" className="h-6 px-2 text-xs">M</TabsTrigger>
            </TabsList>
          </Tabs>
      </CardHeader>
      <CardContent className="flex-grow p-4 pt-0">
         <div className="flex items-baseline justify-between">
            <p className="mb-2 text-3xl font-bold text-primary">
                {formatCurrency(stock.price)}
            </p>
            <div
                className={cn(
                    "flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold",
                    config.bgColor,
                    config.color
                )}
                >
                <config.icon className="h-4 w-4" />
                <span>{config.label}</span>
            </div>
        </div>
        <div className="h-[100px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={`color-${stock.ticker}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  borderColor: "hsl(var(--border))",
                  borderRadius: "var(--radius)",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                }}
                labelStyle={{ fontWeight: 'bold' }}
                formatter={(value: number) => [formatCurrency(value), "Price"]}
                separator=""
                cursor={{ stroke: 'hsl(var(--accent))', strokeWidth: 1, strokeDasharray: '3 3' }}
              />
              <YAxis hide domain={['dataMin - (dataMax-dataMin)*0.1', 'dataMax + (dataMax-dataMin)*0.1']} />
              <Area
                type="monotone"
                dataKey="price"
                stroke="hsl(var(--accent))"
                strokeWidth={2}
                fillOpacity={1}
                fill={`url(#color-${stock.ticker})`}
                animationDuration={300}
                isAnimationActive={true}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <Separator className="my-4" />
        <div className="grid grid-cols-3 gap-2 text-center text-sm">
          <div>
            <p className="text-xs text-muted-foreground">Lower</p>
            <p className="font-semibold">{stock.bands.lower > 0 ? formatCurrency(stock.bands.lower) : 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Mid</p>
            <p className="font-semibold">{stock.bands.middle > 0 ? formatCurrency(stock.bands.middle): 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Upper</p>
            <p className="font-semibold">{stock.bands.upper > 0 ? formatCurrency(stock.bands.upper): 'N/A'}</p>
          </div>
        </div>
      </CardContent>
      <CardFooter className="bg-card p-2 border-t">
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          onClick={() => onRemove(stock.ticker)}
        >
          <X className="mr-2 h-4 w-4" />
          Remove
        </Button>
      </CardFooter>
    </Card>
  );
}
