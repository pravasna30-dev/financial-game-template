// Alpha Vantage API integration for historical stock data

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

// Alpha Vantage API configuration
// Note: API key should be set in .env.local (server-side only, not exposed to client)
function getApiKey(): string {
  const apiKey = process.env.ALPHA_VANTAGE_API_KEY
  if (!apiKey) {
    throw new Error('Alpha Vantage API key not configured. Please set ALPHA_VANTAGE_API_KEY in .env.local')
  }
  return apiKey
}

const ALPHA_VANTAGE_BASE_URL = 'https://www.alphavantage.co/query'

// Rate limiting: Alpha Vantage free tier allows 5 calls per minute, 500 calls per day
const RATE_LIMIT_CALLS_PER_MINUTE = 5
const RATE_LIMIT_DELAY_MS = 12000 // 12 seconds between calls (60s / 5 calls = 12s per call)
const RATE_LIMIT_WAIT_MS = 60000 // Wait 60 seconds if rate limited

// Track last API call time for rate limiting
let lastApiCallTime = 0
let apiCallCount = 0
let rateLimitResetTime = 0

/**
 * Wait for rate limit if needed
 * @param skipRateLimit - If true, skip rate limiting (e.g., when using cache)
 */
async function waitForRateLimit(skipRateLimit: boolean = false): Promise<void> {
  if (skipRateLimit) {
    return // Skip rate limiting when using cache
  }
  
  const now = Date.now()
  
  // Check if we've hit the daily limit (500 calls)
  if (apiCallCount >= 500) {
    const waitTime = rateLimitResetTime - now
    if (waitTime > 0) {
      console.log(`[alpha-vantage] Daily limit reached. Waiting ${Math.round(waitTime / 1000)}s...`)
      await new Promise(resolve => setTimeout(resolve, waitTime))
      apiCallCount = 0
      rateLimitResetTime = now + 24 * 60 * 60 * 1000 // Reset in 24 hours
    }
  }
  
  // Wait between calls (5 calls per minute = 12 seconds between calls)
  const timeSinceLastCall = now - lastApiCallTime
  if (timeSinceLastCall < RATE_LIMIT_DELAY_MS) {
    const waitTime = RATE_LIMIT_DELAY_MS - timeSinceLastCall
    console.log(`[alpha-vantage] Rate limiting: waiting ${Math.round(waitTime / 1000)}s before next call...`)
    await new Promise(resolve => setTimeout(resolve, waitTime))
  }
  
  lastApiCallTime = Date.now()
  apiCallCount++
}

/**
 * Fetch historical data for a stock over a date range using Alpha Vantage API
 * @param skipRateLimit - If true, skip rate limiting (e.g., when cache check already done)
 */
export async function fetchHistoricalData(
  symbol: string,
  startDate: Date,
  endDate: Date,
  skipRateLimit: boolean = false
): Promise<HistoricalPrice[]> {
  try {
    const apiKey = getApiKey()
    
    // Wait for rate limit (skip if using cache)
    await waitForRateLimit(skipRateLimit)

    const params = new URLSearchParams({
      function: 'TIME_SERIES_DAILY',
      symbol: symbol,
      outputsize: 'compact', // Free tier: returns last 100 data points (full is premium only)
      datatype: 'json',
      apikey: apiKey,
    })

    const url = `${ALPHA_VANTAGE_BASE_URL}?${params.toString()}`
    
    console.log(`[alpha-vantage] Fetching ${symbol} from ${startDate.toISOString()} to ${endDate.toISOString()}`)

    const response = await fetch(url)
    
    if (!response.ok) {
      if (response.status === 429) {
        throw new Error(`RATE_LIMIT: Too many requests (${response.status})`)
      }
      throw new Error(`API error: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()
    
    // Check for API errors in response
    if (data['Error Message']) {
      throw new Error(`Alpha Vantage API error: ${data['Error Message']}`)
    }
    
    if (data['Note']) {
      // Rate limit or premium feature message
      const note = data['Note']
      if (note.includes('premium') || note.includes('Thank you for using Alpha Vantage')) {
        // This is expected for free tier - compact returns last 100 data points
        console.log(`[alpha-vantage] Note: ${note}`)
      } else {
        // Rate limit message
        throw new Error(`RATE_LIMIT: ${note}`)
      }
    }
    
    if (data['Information']) {
      // Premium feature information
      const info = data['Information']
      console.log(`[alpha-vantage] Information: ${info}`)
      // Continue with compact data (last 100 points)
    }
    
    if (!data['Time Series (Daily)']) {
      console.warn(`[alpha-vantage] No time series data for ${symbol}:`, data)
      return []
    }

    const timeSeries = data['Time Series (Daily)']
    if (!timeSeries) {
      console.warn(`[alpha-vantage] No time series data for ${symbol}:`, data)
      return []
    }
    
    const startDateStr = startDate.toISOString().split('T')[0]
    const endDateStr = endDate.toISOString().split('T')[0]
    
    // Convert Alpha Vantage format to our format
    const prices: HistoricalPrice[] = []
    
    // Note: Free tier only returns last 100 data points (compact)
    // We'll use whatever data is available within the date range
    for (const [dateStr, priceData] of Object.entries(timeSeries)) {
      // Filter by date range
      if (dateStr < startDateStr || dateStr > endDateStr) {
        continue
      }
      
      const price = priceData as any
      const open = parseFloat(price['1. open'])
      const high = parseFloat(price['2. high'])
      const low = parseFloat(price['3. low'])
      const close = parseFloat(price['4. close'])
      const volume = parseFloat(price['5. volume'])
      
      if (isNaN(close) || close === 0) {
        console.warn(`[alpha-vantage] Invalid price data for ${symbol} on ${dateStr}:`, price)
        continue
      }
      
      prices.push({
        date: new Date(dateStr),
        open: isNaN(open) ? close : open,
        high: isNaN(high) ? close : high,
        low: isNaN(low) ? close : low,
        close: close,
        volume: isNaN(volume) ? 0 : volume,
      })
    }
    
    // Sort by date (oldest first)
    prices.sort((a, b) => a.date.getTime() - b.date.getTime())
    
    console.log(`[alpha-vantage] Fetched ${prices.length} data points for ${symbol} (free tier: last 100 days max)`)
    if (prices.length > 0) {
      console.log(`[alpha-vantage] Date range: ${prices[0].date.toISOString()} to ${prices[prices.length - 1].date.toISOString()}`)
      console.log(`[alpha-vantage] Sample prices for ${symbol}:`, {
        first: { date: prices[0].date.toISOString(), close: prices[0].close },
        last: { date: prices[prices.length - 1].date.toISOString(), close: prices[prices.length - 1].close }
      })
      
      // Warn if we don't have enough data for the requested range
      if (prices.length < 100 && prices[0].date.toISOString().split('T')[0] > startDateStr) {
        console.warn(`[alpha-vantage] Limited data for ${symbol}: Free tier only provides last 100 days. Requested range starts ${startDateStr} but data starts ${prices[0].date.toISOString().split('T')[0]}`)
      }
    } else {
      console.warn(`[alpha-vantage] No data points found for ${symbol} in date range ${startDateStr} to ${endDateStr}`)
    }
    
    return prices
  } catch (error) {
    // Re-throw rate limit errors so they can be handled with retries
    if (error instanceof Error && (error.message.includes('RATE_LIMIT') || error.message.includes('429'))) {
      // Update rate limit reset time
      rateLimitResetTime = Date.now() + RATE_LIMIT_WAIT_MS
      throw error
    }
    
    console.error(`[alpha-vantage] Error fetching historical data for ${symbol}:`, error)
    if (error instanceof Error) {
      console.error(`[alpha-vantage] Error message: ${error.message}`)
      console.error(`[alpha-vantage] Error stack: ${error.stack}`)
    }
    throw error
  }
}

/**
 * Pick random stocks from the popular stocks list
 */
export function pickRandomStocks(count: number = 5): Array<{ symbol: string; name: string }> {
  const shuffled = [...POPULAR_STOCKS].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}

/**
 * Generate a random period from available historical data
 * Note: Alpha Vantage free tier only provides last 100 days, so we'll use recent dates
 * Returns start and end dates (approximately 3 months for free tier)
 */
export function generateRandom10YearPeriod(): { startDate: Date; endDate: Date } {
  // For free tier, use recent dates (last 100 days available)
  // Use approximately 3 months (90 days) to stay within free tier limits
  const endDate = new Date()
  endDate.setDate(endDate.getDate() - 1) // Yesterday (most recent trading day)
  
  const startDate = new Date(endDate)
  startDate.setDate(startDate.getDate() - 90) // 90 days ago (approximately 3 months)
  
  // Adjust to start of month for cleaner dates
  startDate.setDate(1)
  
  return { startDate, endDate }
}

/**
 * Get current quote for a stock using Alpha Vantage GLOBAL_QUOTE endpoint
 * @param skipRateLimit - If true, skip rate limiting (e.g., when using cache)
 */
export async function getCurrentQuote(symbol: string, skipRateLimit: boolean = false): Promise<StockInfo | null> {
  try {
    const apiKey = getApiKey()
    
    await waitForRateLimit(skipRateLimit)

    const params = new URLSearchParams({
      function: 'GLOBAL_QUOTE',
      symbol: symbol,
      apikey: apiKey,
    })

    const url = `${ALPHA_VANTAGE_BASE_URL}?${params.toString()}`
    const response = await fetch(url)
    
    if (!response.ok) {
      return null
    }

    const data = await response.json()
    
    if (data['Error Message'] || data['Note']) {
      return null
    }
    
    const quote = data['Global Quote']
    if (!quote) {
      return null
    }

    const price = parseFloat(quote['05. price'] || '0')
    const changePercent = parseFloat(quote['10. change percent']?.replace('%', '') || '0')

    return {
      symbol: quote['01. symbol'] || symbol,
      name: symbol, // Alpha Vantage doesn't provide company name in quote
      currentPrice: price,
      change24h: changePercent,
    }
  } catch (error) {
    console.error(`Error fetching quote for ${symbol}:`, error)
    return null
  }
}
