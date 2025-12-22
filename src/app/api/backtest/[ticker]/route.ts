import { NextResponse } from 'next/server';
import yahooFinance from 'yahoo-finance2';
import { calculateBollingerBands } from '@/lib/bollinger';
import {
  calculateATR,
  calculateEMA,
  calculateSharpeRatio,
  calculateSortinoRatio,
  calculateCalmarRatio,
} from '@/lib/finance';
import type { HistoricalHistoryResult } from 'yahoo-finance2/dist/esm/src/modules/historical';

export async function GET(
  request: Request,
  { params }: { params: { ticker: string } }
) {
  const { ticker } = params;

  if (!ticker) {
    return NextResponse.json({ error: 'Ticker symbol is required' }, { status: 400 });
  }

  try {
    const fifteenYearsAgo = new Date();
    fifteenYearsAgo.setFullYear(fifteenYearsAgo.getFullYear() - 15);

    const history: HistoricalHistoryResult = await yahooFinance.historical(ticker, {
      period1: fifteenYearsAgo,
      interval: '1wk',
    });

    if (!history || history.length === 0) {
      return NextResponse.json({ error: 'No historical data available for the given period.' }, { status: 404 });
    }

    // Prepare data for indicators
    const closes = history.map(item => item.close);
    const highs = history.map(item => item.high);
    const lows = history.map(item => item.low);
    const dates = history.map(item => item.date);

    // Calculate indicators
    const bBandsPeriod = 50;
    const bBandsStdDev = 2;
    const emaPeriod = 100;
    const atrPeriod = 14;
    const atrMultiplier = 1.8;

    const ema100 = calculateEMA(closes, emaPeriod);
    const atr = calculateATR(highs, lows, closes, atrPeriod);

    // Backtesting logic
    let inTrade = false;
    let entryPrice = 0;
    let trailingStop = 0;
    const trades: { entry: number; exit: number; profit: number }[] = [];
    const profitHistory: { date: string, cumulativeProfit: number }[] = [];
    let cumulativeProfit = 0;

    for (let i = bBandsPeriod; i < history.length; i++) {
        const currentClose = closes[i];
        const currentDate = dates[i].toISOString().split('T')[0];
        const currentHigh = highs[i];
        const currentLow = lows[i];

        const historySlice = closes.slice(0, i + 1);
        const { upper: upperBand } = calculateBollingerBands(historySlice, bBandsPeriod, bBandsStdDev);

        if (inTrade) {
            trailingStop = Math.max(trailingStop, currentClose - (atr[i] * atrMultiplier));
            
            if (currentClose < ema100[i] || currentClose < trailingStop) {
                // Exit condition
                inTrade = false;
                const profit = currentClose - entryPrice;
                trades.push({ entry: entryPrice, exit: currentClose, profit });
                cumulativeProfit += profit;
            }
        } else {
            // Entry condition
            if (currentClose > upperBand) {
                inTrade = true;
                entryPrice = currentClose;
                trailingStop = currentClose - (atr[i] * atrMultiplier);
            }
        }
        profitHistory.push({ date: currentDate, cumulativeProfit });
    }

    // Calculate metrics
    const profits = trades.map(t => t.profit);
    const returns = trades.map(t => (t.exit - t.entry) / t.entry);
    const positiveReturns = returns.filter(r => r > 0);
    const negativeReturns = returns.filter(r => r < 0);
    
    const winCount = positiveReturns.length;
    const lossCount = negativeReturns.length;
    const totalTrades = trades.length;

    const winPercentage = totalTrades > 0 ? (winCount / totalTrades) * 100 : 0;
    
    const grossProfit = positiveReturns.reduce((sum, r) => sum + r, 0) * 100;
    const grossLoss = Math.abs(negativeReturns.reduce((sum, r) => sum + r, 0) * 100);

    const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : Infinity;

    // Assuming risk-free rate of 0 for simplicity. Adjust as needed.
    const riskFreeRate = 0;
    const sharpeRatio = calculateSharpeRatio(returns, riskFreeRate);
    const sortinoRatio = calculateSortinoRatio(returns, riskFreeRate);
    
    const peakProfit = Math.max(...profitHistory.map(p => p.cumulativeProfit), 0);
    const maxDrawdown = Math.abs(Math.min(...profitHistory.map(p => p.cumulativeProfit), 0));
    const calmarRatio = calculateCalmarRatio(cumulativeProfit, maxDrawdown, 15);


    return NextResponse.json({
      ticker,
      totalTrades,
      winPercentage,
      profitFactor,
      cumulativeProfit,
      sharpeRatio,
      sortinoRatio,
      calmarRatio,
      profitHistory,
    });

  } catch (error) {
    console.error(`Backtest API error for ${ticker}:`, error);
    let errorMessage = 'Failed to perform backtest.';
    if (error instanceof Error && (error.message.includes('404') || error.message.includes('Not Found'))) {
        errorMessage = `No data found for ticker: ${ticker}. It may be an invalid symbol.`;
        return NextResponse.json({ error: errorMessage }, { status: 404 });
    }
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
