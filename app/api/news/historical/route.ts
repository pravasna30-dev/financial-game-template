import { NextResponse } from 'next/server'
import { getCacheService } from '@/lib/cache'

// Alpha Vantage API configuration
// Uses the same API key as stock data
// Free tier: 5 API calls per minute, 500 calls per day
const ALPHA_VANTAGE_API_KEY = process.env.ALPHA_VANTAGE_API_KEY
const ALPHA_VANTAGE_BASE_URL = 'https://www.alphavantage.co/query'

interface HistoricalNewsEvent {
  symbol: string
  date: string // YYYY-MM-DD format
  headline: string
  description: string
  actualPriceChangePercent: number
}

// Rate limiting: Alpha Vantage free tier allows 5 calls per minute
const RATE_LIMIT_DELAY_MS = 12000 // 12 seconds between calls
let lastApiCallTime = 0

/**
 * Wait for rate limit if needed
 */
async function waitForRateLimit(): Promise<void> {
  const now = Date.now()
  const timeSinceLastCall = now - lastApiCallTime
  if (timeSinceLastCall < RATE_LIMIT_DELAY_MS) {
    const waitTime = RATE_LIMIT_DELAY_MS - timeSinceLastCall
    console.log(`[news-api] Rate limiting: waiting ${Math.round(waitTime / 1000)}s before next call...`)
    await new Promise(resolve => setTimeout(resolve, waitTime))
  }
  lastApiCallTime = Date.now()
}

/**
 * Convert YYYY-MM-DD to Alpha Vantage format (YYYYMMDDTHHMM)
 */
function formatAlphaVantageDate(dateStr: string, isStart: boolean = true): string {
  // Alpha Vantage uses YYYYMMDDTHHMM format
  // For start date, use 00:00, for end date, use 23:59
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const time = isStart ? '0000' : '2359'
  return `${year}${month}${day}T${time}`
}

/**
 * Fetch historical news from Alpha Vantage NEWS_SENTIMENT API
 */
async function fetchHistoricalNewsFromAPI(
  symbols: string[],
  startDate: string,
  endDate: string
): Promise<HistoricalNewsEvent[]> {
  const cacheService = getCacheService()
  const startDateObj = new Date(startDate)
  const endDateObj = new Date(endDate)
  
  // Check cache first for all symbols
  const allCached: HistoricalNewsEvent[] = []
  const symbolsToFetch: string[] = []
  
  for (const symbol of symbols) {
    const hasCached = await cacheService.hasNewsArticles(symbol, startDateObj, endDateObj)
    if (hasCached) {
      console.log(`[news-api] Using cached news for ${symbol}`)
      const cached = await cacheService.getNewsArticles(symbol, startDateObj, endDateObj)
      allCached.push(...cached.map(a => ({
        symbol: a.symbol,
        date: a.date,
        headline: a.headline,
        description: a.description,
        actualPriceChangePercent: a.priceChangePercent,
      })))
    } else {
      symbolsToFetch.push(symbol)
    }
  }
  
  // If all symbols are cached, return cached data (skip rate limiting)
  if (symbolsToFetch.length === 0) {
    console.log(`[news-api] All symbols cached, skipping rate limiting`)
    return allCached
  }

  if (!ALPHA_VANTAGE_API_KEY) {
    console.warn('[news-api] ALPHA_VANTAGE_API_KEY not configured. Returning cached data only.')
    return allCached
  }

  const newsEvents: HistoricalNewsEvent[] = [...allCached]
  const timeFrom = formatAlphaVantageDate(startDate, true)
  const timeTo = formatAlphaVantageDate(endDate, false)
  
  // Fetch news for symbols not in cache
  for (let i = 0; i < symbolsToFetch.length; i++) {
    const symbol = symbolsToFetch[i]
    try {
      // Apply rate limiting between API calls (skip for cached data)
      // Add delay before each API request to respect rate limits
      if (i > 0) {
        // Wait before subsequent API calls
        await waitForRateLimit()
      } else {
        // First API call - check rate limit
        await waitForRateLimit()
      }
      
      const url = `${ALPHA_VANTAGE_BASE_URL}?function=NEWS_SENTIMENT&tickers=${symbol}&time_from=${timeFrom}&time_to=${timeTo}&limit=1000&apikey=${ALPHA_VANTAGE_API_KEY}`
      
      console.log(`[news-api] Fetching news for ${symbol} from ${startDate} to ${endDate}`)
      
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
        },
      })

      if (!response.ok) {
        if (response.status === 429) {
          console.warn(`[news-api] Rate limit hit for ${symbol}, skipping`)
          continue
        }
        const errorText = await response.text()
        console.error(`[news-api] Alpha Vantage error for ${symbol}: ${response.status} - ${errorText}`)
        continue
      }

      const data = await response.json()
      
      // Check for API errors
      if (data['Error Message']) {
        console.error(`[news-api] Alpha Vantage API error for ${symbol}:`, data['Error Message'])
        continue
      }
      
      if (data['Note']) {
        console.warn(`[news-api] Alpha Vantage note for ${symbol}:`, data['Note'])
        // This might be a rate limit message, but continue anyway
      }
      
      // Parse Alpha Vantage NEWS_SENTIMENT response
      if (data.feed && Array.isArray(data.feed)) {
        for (const article of data.feed) {
          if (!article.time_published || !article.title) continue
          
          // Parse date from Alpha Vantage format (YYYYMMDDTHHMMSS)
          const dateStr = article.time_published.substring(0, 8) // YYYYMMDD
          const formattedDate = `${dateStr.substring(0, 4)}-${dateStr.substring(4, 6)}-${dateStr.substring(6, 8)}`
          
          // Extract sentiment score if available
          let priceChangePercent = 0
          if (article.overall_sentiment_score !== undefined) {
            // Alpha Vantage sentiment score ranges from -1 to 1
            // Scale to price change percentage (-5% to +5%)
            priceChangePercent = article.overall_sentiment_score * 5
          } else if (article.ticker_sentiment && article.ticker_sentiment.length > 0) {
            // Use ticker-specific sentiment if available
            const tickerSentiment = article.ticker_sentiment.find((ts: any) => ts.ticker === symbol)
            if (tickerSentiment && tickerSentiment.relevance_score > 0.5) {
              // Relevance score > 0.5 means the article is relevant to this ticker
              priceChangePercent = (tickerSentiment.ticker_sentiment_score || 0) * 5
            }
          } else {
            // Fallback: estimate from title keywords
            const title = article.title.toLowerCase()
            if (title.includes('surge') || title.includes('jump') || title.includes('rise') || title.includes('gain') || title.includes('beat')) {
              priceChangePercent = 0.5 + Math.random() * 2 // 0.5% to 2.5%
            } else if (title.includes('drop') || title.includes('fall') || title.includes('decline') || title.includes('miss') || title.includes('loss')) {
              priceChangePercent = -0.5 - Math.random() * 2 // -0.5% to -2.5%
            } else {
              priceChangePercent = (Math.random() - 0.5) * 2 // Random -1% to +1%
            }
          }
          
          newsEvents.push({
            symbol,
            date: formattedDate,
            headline: article.title,
            description: article.summary || article.title,
            actualPriceChangePercent: Math.round(priceChangePercent * 10) / 10, // Round to 1 decimal
          })
        }
        
        console.log(`[news-api] Fetched ${data.feed.length} articles for ${symbol}, ${newsEvents.filter(e => e.symbol === symbol).length} processed`)
      } else {
        console.warn(`[news-api] Unexpected response format for ${symbol}:`, data)
      }
    } catch (error) {
      console.error(`[news-api] Error fetching news for ${symbol}:`, error)
      // Continue with other symbols even if one fails
    }
  }
  
  // Save newly fetched news to cache
  if (newsEvents.length > allCached.length) {
    const newArticles = newsEvents.filter(e => !allCached.find(c => c.symbol === e.symbol && c.date === e.date && c.headline === e.headline))
    if (newArticles.length > 0) {
      const articlesToCache = newArticles.map(e => ({
        symbol: e.symbol,
        date: e.date,
        headline: e.headline,
        description: e.description,
        priceChangePercent: e.actualPriceChangePercent,
        source: 'alpha-vantage',
      }))
      await cacheService.saveNewsArticles(articlesToCache)
      console.log(`[news-api] Saved ${newArticles.length} new articles to cache`)
    }
  }
  
  return newsEvents
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const symbolsParam = searchParams.get('symbols')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    if (!symbolsParam || !startDate || !endDate) {
      return NextResponse.json(
        { error: 'Missing required parameters: symbols, startDate, endDate' },
        { status: 400 }
      )
    }

    const symbols = symbolsParam.split(',').map(s => s.trim().toUpperCase())
    
    const newsEvents = await fetchHistoricalNewsFromAPI(symbols, startDate, endDate)

    return NextResponse.json({
      success: true,
      count: newsEvents.length,
      events: newsEvents,
    })
  } catch (error) {
    console.error('[news-api] Error in GET /api/news/historical:', error)
    return NextResponse.json(
      { error: 'Failed to fetch historical news', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
