
import { NextResponse } from 'next/server';
import yahooFinance from 'yahoo-finance2';

export async function GET(
  request: Request,
  { params }: { params: { ticker: string } }
) {
  const { ticker } = params;

  if (!ticker) {
    return NextResponse.json({ error: 'Ticker symbol is required' }, { status: 400 });
  }

  try {
    const now = new Date();
    const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());

    const [quote, history] = await Promise.all([
        yahooFinance.quote(ticker),
        yahooFinance.historical(ticker, { period1: oneYearAgo })
    ]);


    if (!quote || !history || history.length === 0) {
      return NextResponse.json({ error: 'Invalid ticker or no data available' }, { status: 404 });
    }

    const dailyData = history.map(item => item.close);
    
    // Aggregate daily data to weekly and monthly
    const weeklyData = [];
    for (let i = 0; i < history.length; i += 5) {
        if (history[i]) {
            weeklyData.push(history[i].close);
        }
    }

    const monthlyData = [];
    for (let i = 0; i < history.length; i += 21) {
         if (history[i]) {
            monthlyData.push(history[i].close);
        }
    }

    const stockData = {
      name: quote.longName || quote.shortName || ticker,
      price: quote.regularMarketPrice,
      history: {
        daily: dailyData.reverse(),
        weekly: weeklyData.reverse(),
        monthly: monthlyData.reverse(),
      },
    };

    return NextResponse.json(stockData);
  } catch (error) {
    console.error(`Yahoo Finance API error for ${ticker}:`, error);
    let errorMessage = 'Failed to fetch data from Yahoo Finance.';
    if (error instanceof Error && (error.message.includes('404') || error.message.includes('Not Found'))) {
        errorMessage = `No data found for ticker: ${ticker}. It may be an invalid symbol.`;
        return NextResponse.json({ error: errorMessage }, { status: 404 });
    }
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
