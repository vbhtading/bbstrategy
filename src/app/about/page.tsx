import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function AboutPage() {
  return (
    <div className="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
      <header className="mb-8">
        <Link href="/" className="flex items-center gap-2 text-primary hover:underline">
          <ArrowLeft className="h-5 w-5" />
          <span>Back to Dashboard</span>
        </Link>
      </header>

      <main className="space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-primary">About Market Pulse</h1>
          <p className="mt-2 text-lg text-muted-foreground">
            A tool for modern stock trend analysis and strategy backtesting.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>The Dashboard</CardTitle>
            <CardDescription>Your at-a-glance view of market trends.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-card-foreground">
            <p>
              The main dashboard allows you to track multiple stock tickers simultaneously. Each stock card provides a concise summary of its current trend status across three different timeframes: daily, weekly, and monthly.
            </p>
            <p>
              The trend is determined using <strong>Bollinger Bands</strong> with a period of <strong>50</strong> and a standard deviation of <strong>2</strong>. This helps identify whether a stock is in a bullish, bearish, or neutral phase based on its price relative to the bands.
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li><strong>Bullish Zone:</strong> Price is above the middle band.</li>
              <li><strong>Bearish Zone:</strong> Price is below the lower band.</li>
              <li><strong>Watch List:</strong> Price is between the lower and middle bands.</li>
              <li><strong>Correction Watch:</strong> Price has breached the upper band, signaling it's potentially overbought and may correct.</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>The Backtesting Strategy</CardTitle>
            <CardDescription>A quantitative approach to trend following.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-card-foreground">
            <p>
              The "Strategy" page for each stock runs a 15-year backtest of a specific trend-following strategy. This allows you to evaluate the historical performance of the strategy for a given ticker.
            </p>
            <div>
              <h3 className="font-semibold">Entry Condition:</h3>
              <p>
                A buy trade is initiated when the <strong>weekly closing price</strong> of a stock moves above its <strong>upper Bollinger Band (50, 2)</strong>. This signals a strong bullish breakout.
              </p>
            </div>
            <div>
              <h3 className="font-semibold">Exit Conditions:</h3>
              <p>A position is closed based on one of two conditions:</p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>EMA Crossover:</strong> The position is sold if the weekly closing price falls below the <strong>100-week Exponential Moving Average (EMA)</strong>. This acts as a long-term trend filter.
                </li>
                <li>
                  <strong>Trailing Stop-Loss:</strong> A dynamic stop-loss is set using the <strong>Average True Range (ATR)</strong>. The stop is placed <strong>1.8 times the ATR (14)</strong> value below the highest price reached during the trade. This helps to lock in profits while giving the trade room to move.
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Performance Metrics</CardTitle>
            <CardDescription>Understanding the backtest results.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-card-foreground">
            <ul className="list-disc space-y-2 pl-5">
              <li><strong>Cumulative Profit:</strong> The total net profit or loss from all trades over the 15-year period.</li>
              <li><strong>Win Rate:</strong> The percentage of trades that were profitable.</li>
              <li><strong>Profit Factor:</strong> The gross profit divided by the gross loss. A value greater than 1 indicates a profitable system.</li>
              <li><strong>Sharpe Ratio:</strong> Measures the risk-adjusted return, considering the volatility of returns. A higher Sharpe Ratio is better.</li>
              <li><strong>Sortino Ratio:</strong> Similar to the Sharpe Ratio, but it only penalizes for downside volatility, making it a potentially more relevant measure of risk.</li>
              <li><strong>Calmar Ratio:</strong> Measures return relative to the maximum drawdown. A higher Calmar Ratio indicates better performance during the worst periods.</li>
            </ul>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
