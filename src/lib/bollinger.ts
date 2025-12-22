import type { BollingerBands, TrendStatus } from './types';

function calculateSMA(data: number[], period: number): number {
  if (data.length < period) return 0;
  const periodData = data.slice(data.length - period);
  const sum = periodData.reduce((acc, val) => acc + val, 0);
  return sum / period;
}

function calculateStdDev(data: number[], period: number): number {
  if (data.length < period) return 0;
  const periodData = data.slice(data.length - period);
  const mean = calculateSMA(data, period);
  if (mean === 0) return 0;
  const variance =
    periodData.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / period;
  return Math.sqrt(variance);
}

export function calculateBollingerBands(
  data: number[],
  period = 50,
  stdDevMultiplier = 2
): BollingerBands {
  if (data.length < period) {
    return { upper: 0, middle: 0, lower: 0 };
  }
  const middle = calculateSMA(data, period);
  const stdDev = calculateStdDev(data, period);

  const upper = middle + stdDev * stdDevMultiplier;
  const lower = middle - stdDev * stdDevMultiplier;

  return { upper, middle, lower };
}

export function determineTrend(
  price: number,
  bands: BollingerBands
): TrendStatus {
  if (bands.middle === 0) return 'N/A';
  if (price > bands.upper) return 'Bullish but may correct';
  if (price > bands.middle) return 'Bullish Zone';
  if (price > bands.lower) return 'Watch List';
  return 'Bearish Zone';
}
