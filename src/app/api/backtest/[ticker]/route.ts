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
    const bollingerBands = history.map((_, i) => {
        const slice = closes.slice(0, i+1);
        return calculateBollingerBands(slice, bBandsPeriod, bBandsStdDev);
    });

    // Backtesting logic
    let inTrade = false;
    let entryPrice = 0;
    let trailingStop = 0;
    const trades: { entry: number; exit: number; profit: number, return: number }[] = [];
    const profitHistory: { date: string, cumulativeProfit: number }[] = [];
    let cumulativeProfit = 0;
    let peakProfit = 0;
    let maxDrawdown = 0;

    for (let i = Math.max(bBandsPeriod, emaPeriod); i < history.length; i++) {
        const currentClose = closes[i];
        const currentDate = dates[i].toISOString().split('T')[0];
        const { upper: upperBand } = bollingerBands[i];

        if (inTrade) {
            trailingStop = Math.max(trailingStop, currentClose - (atr[i] * atrMultiplier));
            
            if (currentClose < ema100[i] || currentClose < trailingStop) {
                // Exit condition
                inTrade = false;
                const profit = currentClose - entryPrice;
                const tradeReturn = profit / entryPrice;
                trades.push({ entry: entryPrice, exit: currentClose, profit, return: tradeReturn });
                cumulativeProfit += profit;
            }
        } else {
            // Entry condition
            if (currentClose > upperBand && upperBand > 0) {
                inTrade = true;
                entryPrice = currentClose;
                trailingStop = currentClose - (atr[i] * atrMultiplier);
            }
        }

        const currentTotalProfit = cumulativeProfit + (inTrade ? currentClose - entryPrice : 0);
        peakProfit = Math.max(peakProfit, currentTotalProfit);
        const drawdown = (peakProfit - currentTotalProfit) / (peakProfit || 1);
        maxDrawdown = Math.max(maxDrawdown, drawdown);

        profitHistory.push({ date: currentDate, cumulativeProfit: currentTotalProfit });
    }

    // Calculate metrics
    const returns = trades.map(t => t.return);
    const positiveReturns = returns.filter(r => r > 0);
    const negativeReturns = returns.filter(r => r < 0);
    
    const winCount = positiveReturns.length;
    const totalTrades = trades.length;

    const winPercentage = totalTrades > 0 ? (winCount / totalTrades) * 100 : 0;
    
    const grossProfit = trades.filter(t=>t.profit > 0).reduce((sum, t) => sum + t.profit, 0);
    const grossLoss = Math.abs(trades.filter(t=>t.profit < 0).reduce((sum, t) => sum + t.profit, 0));

    const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : Infinity;

    const riskFreeRate = 0.02; // Approx 2% annual risk-free rate
    const sharpeRatio = calculateSharpeRatio(returns, riskFreeRate / 52); // Weekly risk-free rate
    const sortinoRatio = calculateSortinoRatio(returns, riskFreeRate / 52);
    
    const finalCumulativeProfit = trades.reduce((acc, trade) => acc + trade.profit, 0);
    const calmarRatio = calculateCalmarRatio(finalCumulativeProfit / (entryPrice || 1), maxDrawdown, 15);


    return NextResponse.json({
      ticker,
      totalTrades,
      winPercentage,
      profitFactor,
      cumulativeProfit: finalCumulativeProfit,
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
