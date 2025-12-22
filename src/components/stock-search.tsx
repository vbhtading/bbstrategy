
"use client";

import * as React from "react";
import { PlusCircle, Search } from "lucide-react";
import { POPULAR_STOCKS } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";

interface StockSearchProps {
  onAddStock: (ticker: string) => void;
  addedStocks: string[];
}

export function StockSearch({ onAddStock, addedStocks }: StockSearchProps) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const { toast } = useToast();

  const availableStocks = POPULAR_STOCKS
    .filter((stock) => !addedStocks.includes(stock.ticker))
    .filter((stock) => {
      const query = search.toLowerCase();
      return (
        stock.ticker.toLowerCase().includes(query) ||
        stock.name.toLowerCase().includes(query)
      );
    });

  const handleSelectStock = (ticker: string) => {
    onAddStock(ticker);
    setSearch("");
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-full justify-start md:w-auto bg-card shadow-sm">
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Stock
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-0" align="start">
        <div className="flex items-center border-b px-3">
          <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search stocks..."
            className="flex h-10 w-full rounded-md border-0 bg-transparent px-0 py-3 text-sm shadow-none outline-none ring-0 focus-visible:ring-0"
          />
        </div>
        <ScrollArea className="h-[300px]">
          {availableStocks.length > 0 ? (
            <div className="p-1">
              {availableStocks.map((stock) => {
                return (
                  <div
                    key={stock.ticker}
                    onClick={() => handleSelectStock(stock.ticker)}
                    className="flex cursor-pointer items-center justify-between rounded-sm px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground"
                  >
                    <div>
                      <p className="font-semibold">{stock.ticker}</p>
                      <p className="text-xs text-muted-foreground">{stock.name}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="p-4 text-center text-sm text-muted-foreground">
              No stocks found.
            </p>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
