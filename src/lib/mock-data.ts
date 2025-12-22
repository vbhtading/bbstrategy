import type { StockData } from './types';

// Simple random walk for price generation
function generatePriceHistory(startPrice: number, numPoints: number, seed: string): number[] {
  const prices = [startPrice];
  let currentPrice = startPrice;

  // A simple pseudo-random generator for deterministic results
  let pseudoRandom = seed.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const random = () => {
    const x = Math.sin(pseudoRandom++) * 10000;
    return x - Math.floor(x);
  };
  
  for (let i = 1; i < numPoints; i++) {
    const volatility = 0.025; // price can change by up to 2.5%
    const drift = 0.0005; // slight upward drift
    const changePercent = (random() - 0.5) * 2 * volatility + drift;
    currentPrice *= 1 + changePercent;
    prices.push(parseFloat(currentPrice.toFixed(2)));
  }
  return prices;
}

export const MOCK_STOCKS: Record<string, StockData> = {
  AAPL: {
    name: 'Apple Inc.',
    history: {
      daily: generatePriceHistory(170, 200, 'aapl_daily'),
      weekly: generatePriceHistory(165, 52, 'aapl_weekly'),
      monthly: generatePriceHistory(150, 24, 'aapl_monthly'),
    },
  },
  GOOGL: {
    name: 'Alphabet Inc.',
    history: {
      daily: generatePriceHistory(140, 200, 'googl_daily'),
      weekly: generatePriceHistory(138, 52, 'googl_weekly'),
      monthly: generatePriceHistory(120, 24, 'googl_monthly'),
    },
  },
  MSFT: {
    name: 'Microsoft Corp.',
    history: {
      daily: generatePriceHistory(380, 200, 'msft_daily'),
      weekly: generatePriceHistory(370, 52, 'msft_weekly'),
      monthly: generatePriceHistory(350, 24, 'msft_monthly'),
    },
  },
  AMZN: {
    name: 'Amazon.com, Inc.',
    history: {
      daily: generatePriceHistory(150, 200, 'amzn_daily'),
      weekly: generatePriceHistory(145, 52, 'amzn_weekly'),
      monthly: generatePriceHistory(130, 24, 'amzn_monthly'),
    },
  },
  TSLA: {
    name: 'Tesla, Inc.',
    history: {
      daily: generatePriceHistory(250, 200, 'tsla_daily'),
      weekly: generatePriceHistory(260, 52, 'tsla_weekly'),
      monthly: generatePriceHistory(240, 24, 'tsla_monthly'),
    },
  },
  NVDA: {
      name: 'NVIDIA Corp.',
      history: {
          daily: generatePriceHistory(480, 200, 'nvda_daily'),
          weekly: generatePriceHistory(470, 52, 'nvda_weekly'),
          monthly: generatePriceHistory(450, 24, 'nvda_monthly'),
      },
  },
};
