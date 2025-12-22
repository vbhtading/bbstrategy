export type Timeframe = 'daily' | 'weekly' | 'monthly';

export type TrendStatus =
  | 'Bullish but may correct'
  | 'Bullish Zone'
  | 'Watch List'
  | 'Bearish Zone'
  | 'N/A';

export interface BollingerBands {
  upper: number;
  middle: number;
  lower: number;
}

export interface StockData {
  name: string;
  price: number;
  history: {
    daily: number[];
    weekly: number[];
    monthly: number[];
  };
}

export interface StockInfo {
  ticker: string;
  name: string;
  price: number;
  bands: BollingerBands;
  status: TrendStatus;
  priceHistory: number[];
}
