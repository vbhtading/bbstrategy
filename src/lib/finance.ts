
export function calculateEMA(data: number[], period: number): number[] {
  const k = 2 / (period + 1);
  const emaArray: number[] = new Array(data.length).fill(0);
  if (data.length < period) return emaArray;
  
  let sma = 0;
  for (let i = 0; i < period; i++) {
    sma += data[i];
  }
  emaArray[period - 1] = sma / period;

  for (let i = period; i < data.length; i++) {
    emaArray[i] = (data[i] * k) + (emaArray[i - 1] * (1 - k));
  }
  return emaArray;
}

export function calculateATR(highs: number[], lows: number[], closes: number[], period: number): number[] {
  const atrArray: number[] = new Array(closes.length).fill(0);
  const trArray: number[] = new Array(closes.length).fill(0);

  // TR for the first element is just high - low
  if(closes.length > 0) {
      trArray[0] = highs[0] - lows[0];
  }

  for (let i = 1; i < closes.length; i++) {
    const tr1 = highs[i] - lows[i];
    const tr2 = Math.abs(highs[i] - closes[i - 1]);
    const tr3 = Math.abs(lows[i] - closes[i - 1]);
    trArray[i] = Math.max(tr1, tr2, tr3);
  }

  if (closes.length < period) return atrArray;

  let sumOfTRs = 0;
  for (let i = 0; i < period; i++) {
    sumOfTRs += trArray[i];
  }
  atrArray[period - 1] = sumOfTRs / period;

  for (let i = period; i < closes.length; i++) {
    atrArray[i] = (atrArray[i - 1] * (period - 1) + trArray[i]) / period;
  }
  return atrArray;
}


function calculateMean(data: number[]): number {
    if(data.length === 0) return 0;
    return data.reduce((a, b) => a + b, 0) / data.length;
}

function calculateStdDev(data: number[], mean?: number): number {
    if(data.length < 2) return 0;
    const dataMean = mean !== undefined ? mean : calculateMean(data);
    const sqDiff = data.map(n => Math.pow(n - dataMean, 2));
    const avgSqDiff = calculateMean(sqDiff);
    return Math.sqrt(avgSqDiff);
}

export function calculateSharpeRatio(returns: number[], riskFreeRate: number): number {
    if (returns.length < 2) return 0;
    const meanReturn = calculateMean(returns);
    const stdDev = calculateStdDev(returns, meanReturn);
    // Annualize for weekly data
    const annualizedMeanReturn = meanReturn * 52;
    const annualizedStdDev = stdDev * Math.sqrt(52);
    return annualizedStdDev === 0 ? 0 : (annualizedMeanReturn - riskFreeRate) / annualizedStdDev;
}

export function calculateSortinoRatio(returns: number[], riskFreeRate: number): number {
    if (returns.length < 2) return 0;
    const meanReturn = calculateMean(returns);
    const negativeReturns = returns.filter(r => r < 0);
    if(negativeReturns.length < 2) return 0;
    
    // Using population standard deviation for downside deviation
    const squaredDiffs = negativeReturns.map(r => Math.pow(r - 0, 2));
    const downsideDeviation = Math.sqrt(squaredDiffs.reduce((a, b) => a + b, 0) / returns.length);
    const annualizedMeanReturn = meanReturn * 52;
    const annualizedDownsideDeviation = downsideDeviation * Math.sqrt(52);

    return annualizedDownsideDeviation === 0 ? 0 : (annualizedMeanReturn - riskFreeRate) / annualizedDownsideDeviation;
}

export function calculateCalmarRatio(cumulativeReturn: number, maxDrawdown: number, years: number): number {
    if(maxDrawdown <= 0 || years <= 0) return 0;
    const annualizedReturn = Math.pow(1 + cumulativeReturn, 1 / years) - 1;
    return annualizedReturn / maxDrawdown;
}
