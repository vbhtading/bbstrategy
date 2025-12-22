
"use client";

import * as React from "react";
import { PlusCircle, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";

interface StockSearchProps {
  onAddStock: (ticker: string) => void;
  addedStocks: string[];
}

export function StockSearch({ onAddStock, addedStocks }: StockSearchProps) {
  const [open, setOpen] = React.useState(false);
  const [ticker, setTicker] = React.useState("");
  const { toast } = useToast();

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (ticker) {
      const upperTicker = ticker.toUpperCase();
      if (addedStocks.includes(upperTicker)) {
         toast({
            variant: "destructive",
            title: "Already Added",
            description: `${upperTicker} is already on your dashboard.`,
        });
      } else {
        onAddStock(upperTicker);
      }
      setTicker("");
      setOpen(false);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-full justify-start md:w-auto bg-card shadow-sm">
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Stock
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-0" align="start">
        <form onSubmit={handleAdd}>
            <div className="flex items-center border-b px-3">
            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <Input
                value={ticker}
                onChange={(e) => setTicker(e.target.value)}
                placeholder="Enter ticker symbol..."
                className="flex h-10 w-full rounded-md border-0 bg-transparent px-0 py-3 text-sm shadow-none outline-none ring-0 focus-visible:ring-0"
            />
            </div>
            <div className="p-2">
                <Button type="submit" className="w-full" disabled={!ticker}>
                    Add Ticker
                </Button>
            </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}
