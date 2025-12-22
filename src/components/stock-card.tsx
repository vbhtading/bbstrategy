
"use client"
import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Eye,
  TrendingDown,
  TrendingUp,
  X,
  BookOpen,
} from "lucide-react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  YAxis,
} from "recharts";

import type { StockInfo, TrendStatus, Timeframe, StockData } from "@/lib/types";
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
import { calculateBollingerBands, determineTrend } from "@/lib/bollinger";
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
  daily: 50,
  weekly: 50,
  monthly: 50,
};

const BOLLINGER_STD_DEV = 2;

type AllTrends = {
    daily: TrendStatus;
    weekly: TrendStatus;
    monthly: TrendStatus;
}

export function StockCard({ ticker, onRemove }: StockCardProps) {
  const [stock, setStock] = React.useState<StockInfo | null>(null);
  const [allTrends, setAllTrends] = React.useState<AllTrends | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    async function fetchStockData() {
        setIsLoading(true);
        setError(null);
        try {
            const response = await fetch(`/api/stock/${ticker}`);
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `Failed to fetch data for ${ticker}`);
            }
            const stockData: StockData = await response.json();

            if (!stockData || !stockData.history.daily.length) {
                throw new Error(`No data returned for ${ticker}`);
            }

            const trends: Partial<AllTrends> = {};
            const timeframes: Timeframe[] = ['daily', 'weekly', 'monthly'];
            
            timeframes.forEach(tf => {
                const history = stockData.history[tf];
                if (history && history.length > 0) {
                    const currentPrice = stockData.price || history[history.length - 1];
                    const period = TIMEFRAME_PERIODS[tf];
                    const bands = calculateBollingerBands(history, period, BOLLINGER_STD_DEV);
                    trends[tf] = determineTrend(currentPrice, bands);
                } else {
                    trends[tf] = 'N/A';
                }
            });

            setAllTrends(trends as AllTrends);
            
            const dailyHistory = stockData.history.daily;
            const dailyBands = calculateBollingerBands(dailyHistory, TIMEFRAME_PERIODS.daily, BOLLINGER_STD_DEV);
            
            setStock({
                ticker,
                name: stockData.name,
                price: stockData.price,
                bands: dailyBands,
                status: trends.daily as TrendStatus,
                priceHistory: dailyHistory,
            });
        } catch (e: any) {
            setError(e.message);
        } finally {
            setIsLoading(false);
        }
    }

    fetchStockData();
  }, [ticker]);


  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value);

  if (isLoading) {
    return (
        <Card className="flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm transition-all duration-300 hover:shadow-lg p-4">
            <div className="flex justify-between items-start">
              <div className="flex-grow">
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-4 w-24 mt-1" />
              </div>
              <Skeleton className="h-12 w-24" />
            </div>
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

  if(error || !stock || !allTrends) {
    return (
        <Card className="flex flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-destructive/50 bg-card p-6 shadow-sm">
            <AlertTriangle className="h-8 w-8 text-destructive" />
            <p className="mt-2 text-center font-semibold text-destructive">Error loading {ticker}</p>
            <p className="mt-1 text-center text-xs text-muted-foreground">{error}</p>
             <Button
                variant="ghost"
                size="sm"
                className="mt-4 w-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                onClick={() => onRemove(ticker)}
            >
                <X className="mr-2 h-4 w-4" />
                Remove
            </Button>
        </Card>
    )
  }

  const chartData = stock.priceHistory.slice(-30).map((price, index) => ({
    name: `Day ${index + 1}`,
    price,
  }));

  const timeframes: Timeframe[] = ['daily', 'weekly', 'monthly'];

  return (
    <Card className="flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm transition-all duration-300 hover:shadow-lg">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 p-4">
        <div>
          <CardTitle className="text-xl font-bold">{stock.ticker}</CardTitle>
          <CardDescription className="text-sm">{stock.name}</CardDescription>
        </div>
        <div className="flex flex-col items-end text-xs space-y-1 rounded-md bg-muted p-2">
            {timeframes.map(tf => {
                const trend = allTrends[tf];
                const config = statusConfig[trend] || statusConfig["N/A"];
                return (
                    <div key={tf} className={cn("flex items-center gap-1.5 font-semibold", config.color)}>
                        <span className="w-8 capitalize">{tf.charAt(0)}:</span>
                        <span>{config.label}</span>
                    </div>
                )
            })}
        </div>
      </CardHeader>
      <CardContent className="flex-grow p-4 pt-0">
         <div className="flex items-baseline justify-between">
            <p className="mb-2 text-3xl font-bold text-primary">
                {formatCurrency(stock.price)}
            </p>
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
      <CardFooter className="bg-card p-2 border-t grid grid-cols-2 gap-2">
        <Link href={`/strategy/${stock.ticker}`} passHref>
           <Button variant="ghost" size="sm" className="w-full text-muted-foreground hover:bg-accent/10 hover:text-accent">
                <BookOpen className="mr-2 h-4 w-4" />
                Strategy
            </Button>
        </Link>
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
