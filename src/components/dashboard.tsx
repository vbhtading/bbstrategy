"use client";

import * as React from "react";
import { useToast } from "@/hooks/use-toast";
import { calculateBollingerBands, determineTrend } from "@/lib/bollinger";
import { MOCK_STOCKS } from "@/lib/mock-data";
import type { StockInfo, Timeframe } from "@/lib/types";
import { Logo } from "@/components/icons";
import { StockCard } from "@/components/stock-card";
import { StockSearch } from "@/components/stock-search";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "./ui/skeleton";

const TIMEFRAME_PERIODS: Record<Timeframe, number> = {
  daily: 20,
  weekly: 10,
  monthly: 5,
};

function DashboardSkeleton() {
    return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(3)].map((_, i) => (
                <div key={i} className="rounded-xl border bg-card p-4 shadow-sm">
                    <div className="flex items-center justify-between">
                        <Skeleton className="h-6 w-20" />
                        <Skeleton className="h-6 w-24 rounded-full" />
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
                </div>
            ))}
        </div>
    );
}

export function Dashboard() {
  const [isMounted, setIsMounted] = React.useState(false);
  const [timeframe, setTimeframe] = React.useState<Timeframe>("daily");
  const [trackedStocks, setTrackedStocks] = React.useState<string[]>([
    "AAPL",
    "MSFT",
    "TSLA",
  ]);
  const [stockData, setStockData] = React.useState<StockInfo[]>([]);
  const { toast } = useToast();

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  React.useEffect(() => {
    if (!isMounted) return;

    const data: StockInfo[] = trackedStocks.map((ticker) => {
      const stock = MOCK_STOCKS[ticker];
      if (!stock) {
        return null;
      }
      const history = stock.history[timeframe];
      const currentPrice = history[history.length - 1];
      const period = TIMEFRAME_PERIODS[timeframe];

      const bands = calculateBollingerBands(history, period);
      const status = determineTrend(currentPrice, bands);

      return {
        ticker,
        name: stock.name,
        price: currentPrice,
        bands,
        status,
        priceHistory: history,
      };
    }).filter((s): s is StockInfo => s !== null);

    setStockData(data);
  }, [trackedStocks, timeframe, isMounted]);

  const handleAddStock = (ticker: string) => {
    if (!trackedStocks.includes(ticker)) {
      setTrackedStocks((prev) => [...prev, ticker].sort());
      toast({
        title: "Stock Added",
        description: `${MOCK_STOCKS[ticker].name} (${ticker}) has been added to your dashboard.`,
      });
    } else {
        toast({
            variant: "destructive",
            title: "Already Added",
            description: `${ticker} is already on your dashboard.`,
        });
    }
  };

  const handleRemoveStock = (ticker: string) => {
    setTrackedStocks((prev) => prev.filter((t) => t !== ticker));
     toast({
        title: "Stock Removed",
        description: `${MOCK_STOCKS[ticker].name} (${ticker}) has been removed from your dashboard.`,
      });
  };

  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <header className="mb-8 flex flex-col items-center justify-between gap-4 md:flex-row">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-md">
            <Logo className="h-6 w-6" />
          </div>
          <h1 className="font-headline text-3xl font-bold text-primary">
            Market Pulse
          </h1>
        </div>
        <div className="flex w-full flex-col items-center gap-4 md:w-auto md:flex-row">
          <StockSearch onAddStock={handleAddStock} addedStocks={trackedStocks} />
          <Tabs
            value={timeframe}
            onValueChange={(value) => setTimeframe(value as Timeframe)}
            className="w-full md:w-auto"
          >
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="daily">Daily</TabsTrigger>
              <TabsTrigger value="weekly">Weekly</TabsTrigger>
              <TabsTrigger value="monthly">Monthly</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </header>
      
      {!isMounted ? (
        <DashboardSkeleton />
      ) : stockData.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {stockData.map((stock) => (
            <StockCard
              key={stock.ticker}
              stock={stock}
              onRemove={handleRemoveStock}
            />
          ))}
        </div>
      ) : (
        <div className="flex min-h-[400px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-card p-12 text-center">
            <h2 className="text-xl font-semibold">Dashboard is Empty</h2>
            <p className="mt-2 text-muted-foreground">Use the 'Add Stock' button to begin tracking market trends.</p>
        </div>
      )}
    </div>
  );
}
