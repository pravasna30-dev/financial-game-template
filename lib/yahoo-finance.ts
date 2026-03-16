// @ts-nocheck
import yahooFinance from 'yahoo-finance2'

// Popular stocks to choose from
export const POPULAR_STOCKS = [
  { symbol: 'AAPL', name: 'Apple Inc.' },
  { symbol: 'MSFT', name: 'Microsoft Corporation' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.' },
  { symbol: 'AMZN', name: 'Amazon.com Inc.' },
  { symbol: 'TSLA', name: 'Tesla Inc.' },
  { symbol: 'META', name: 'Meta Platforms Inc.' },
  { symbol: 'NVDA', name: 'NVIDIA Corporation' },
  { symbol: 'JPM', name: 'JPMorgan Chase & Co.' },
  { symbol: 'V', name: 'Visa Inc.' },
  { symbol: 'JNJ', name: 'Johnson & Johnson' },
  { symbol: 'WMT', name: 'Walmart Inc.' },
  { symbol: 'MA', name: 'Mastercard Inc.' },
  { symbol: 'PG', name: 'Procter & Gamble Co.' },
  { symbol: 'DIS', name: 'The Walt Disney Company' },
  { symbol: 'NFLX', name: 'Netflix Inc.' },
]

export interface HistoricalPrice {
  date: Date
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface StockInfo {
  symbol: string
  name: string
  currentPrice: number
  change24h: number
}

/**
 * Fetch historical data for a stock over a date range
 */
/**
 * Fetch historical data for a stock over a date range using the chart API
 * Includes rate limiting and error handling
 */
export async function fetchHistoricalData(
  symbol: string,
  startDate: Date,
  endDate: Date
): Promise<HistoricalPrice[]> {
  try {
    // Format dates as YYYY-MM-DD strings (yahoo-finance2 chart API prefers this format)
    const period1 = startDate.toISOString().split('T')[0]
    const period2 = endDate.toISOString().split('T')[0]
    
    const queryOptions = {
      period1,
      period2,
      interval: '1d' as const,
    }

    console.log(`[yahoo-finance] Fetching ${symbol} using chart API with options:`, {
      period1,
      period2,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
    })

    let chartResult
    try {
      // Use chart API instead of historical (which has been removed)
      chartResult = await yahooFinance.chart(symbol, queryOptions)
    } catch (apiError: any) {
      // Check for rate limit errors
      const errorMessage = apiError?.message || String(apiError)
      if (errorMessage.includes('too many requests') || 
          errorMessage.includes('rate limit') || 
          errorMessage.includes('429') ||
          errorMessage.includes('Throttled')) {
        throw new Error(`RATE_LIMIT: ${errorMessage}`)
      }
      throw apiError
    }
    
    // Chart API returns an object with a quotes array
    const quotes = chartResult?.quotes || []
    console.log(`[yahoo-finance] Received ${quotes.length} quotes for ${symbol}`)
    
    if (!quotes || quotes.length === 0) {
      console.warn(`[yahoo-finance] No quotes returned for ${symbol}`)
      return []
    }
    
    return mapChartData(quotes, symbol)
  } catch (error) {
    // Re-throw rate limit errors so they can be handled with retries
    if (error instanceof Error && error.message.includes('RATE_LIMIT')) {
      throw error
    }
    
    console.error(`[yahoo-finance] Error fetching historical data for ${symbol}:`, error)
    if (error instanceof Error) {
      console.error(`[yahoo-finance] Error message: ${error.message}`)
      console.error(`[yahoo-finance] Error stack: ${error.stack}`)
    }
    throw error // Re-throw so caller can handle retries
  }
}

/**
 * Map chart API quotes data to HistoricalPrice format
 */
function mapChartData(quotes: any[], symbol: string): HistoricalPrice[] {
  const mapped = quotes.map((quote: any) => {
    // Chart API returns quotes with different field names
    const close = quote.close ?? quote.regularMarketClose ?? quote.adjClose
    const open = quote.open ?? quote.regularMarketOpen ?? close
    const high = quote.high ?? quote.regularMarketHigh ?? close
    const low = quote.low ?? quote.regularMarketLow ?? close
    const volume = quote.volume ?? quote.regularMarketVolume ?? 0
    const date = quote.date ?? quote.regularMarketTime
    
    if (!date || close === undefined || close === null || close === 0) {
      console.warn(`[yahoo-finance] Invalid quote for ${symbol}:`, {
        date,
        close,
        open,
        high,
        low,
        volume,
        rawQuote: quote
      })
      return null
    }
    
    return {
      date: new Date(date),
      open: open || close,
      high: high || close,
      low: low || close,
      close: close,
      volume: volume || 0,
    }
  }).filter((item): item is HistoricalPrice => item !== null)
  
  console.log(`[yahoo-finance] Mapped ${mapped.length} valid prices for ${symbol}`)
  if (mapped.length > 0) {
    console.log(`[yahoo-finance] Sample prices for ${symbol}:`, {
      first: { date: mapped[0].date.toISOString(), close: mapped[0].close },
      last: { date: mapped[mapped.length - 1].date.toISOString(), close: mapped[mapped.length - 1].close }
    })
  }
  
  return mapped
}

/**
 * Pick random stocks from the popular stocks list
 */
export function pickRandomStocks(count: number = 5): Array<{ symbol: string; name: string }> {
  const shuffled = [...POPULAR_STOCKS].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}

/**
 * Generate a random 10-year period from available historical data
 * Returns start and end dates
 */
export function generateRandom10YearPeriod(): { startDate: Date; endDate: Date } {
  // Get a random start date between 2010 and 2014 (ensures 10 years of data)
  const minYear = 2010
  const maxYear = 2014
  const startYear = minYear + Math.floor(Math.random() * (maxYear - minYear + 1))
  
  const startDate = new Date(startYear, 0, 1) // January 1st
  const endDate = new Date(startYear + 10, 11, 31) // December 31st, 10 years later
  
  return { startDate, endDate }
}

/**
 * Get current quote for a stock
 */
export async function getCurrentQuote(symbol: string): Promise<StockInfo | null> {
  try {
    const quote = await yahooFinance.quote(symbol)
    return {
      symbol: quote.symbol || symbol,
      name: quote.longName || symbol,
      currentPrice: quote.regularMarketPrice || 0,
      change24h: quote.regularMarketChangePercent || 0,
    }
  } catch (error) {
    console.error(`Error fetching quote for ${symbol}:`, error)
    return null
  }
}
