// News generator - fetches historical news from API
import { HistoricalNewsEvent } from './historical-news'

export interface NewsEvent {
  headline: string
  description: string
  priceChangePercent: number
  date: string // Historical date of the event
}

// Cache of historical news events for the current simulation period
export let cachedHistoricalNews: HistoricalNewsEvent[] = []
let cachedPeriod: { startDate: string; endDate: string; symbolsKey: string } | null = null

// Export function to get cache info for debugging
export function getCachedNewsInfo() {
  return {
    count: cachedHistoricalNews.length,
    dates: [...new Set(cachedHistoricalNews.map(n => n.date))].sort(),
    symbols: [...new Set(cachedHistoricalNews.map(n => n.symbol))],
  }
}

/**
 * Fetch historical news from API
 */
async function fetchHistoricalNewsFromAPI(
  symbols: string[],
  startDate: Date,
  endDate: Date
): Promise<HistoricalNewsEvent[]> {
  const startDateStr = startDate.toISOString().split('T')[0]
  const endDateStr = endDate.toISOString().split('T')[0]
  const symbolsParam = symbols.join(',')

  try {
    const response = await fetch(
      `/api/news/historical?symbols=${encodeURIComponent(symbolsParam)}&startDate=${startDateStr}&endDate=${endDateStr}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    )

    if (!response.ok) {
      throw new Error(`API returned ${response.status}: ${response.statusText}`)
    }

    const data = await response.json()
    
    if (data.success && data.events) {
      return data.events
    }
    
    return []
  } catch (error) {
    console.error('[news-generator] Error fetching historical news from API:', error)
    // Return empty array on error - simulation can continue without news
    return []
  }
}

/**
 * Initialize historical news cache for the simulation period
 * Now fetches from API instead of hardcoded data
 */
export async function initializeHistoricalNews(
  symbols: string[],
  startDate: Date,
  endDate: Date
): Promise<void> {
  const symbolsKey = symbols.sort().join(',')
  const periodKey = {
    startDate: startDate.toISOString().split('T')[0],
    endDate: endDate.toISOString().split('T')[0],
    symbolsKey
  }
  
  // Only reload if period changed
  if (cachedPeriod && 
      cachedPeriod.startDate === periodKey.startDate &&
      cachedPeriod.endDate === periodKey.endDate &&
      cachedPeriod.symbolsKey === periodKey.symbolsKey) {
    return
  }
  
  console.log(`[news-generator] Fetching historical news from API for period ${periodKey.startDate} to ${periodKey.endDate}`)
  cachedHistoricalNews = await fetchHistoricalNewsFromAPI(symbols, startDate, endDate)
  cachedPeriod = periodKey
  
  console.log(`[news-generator] Loaded ${cachedHistoricalNews.length} historical news events from API`)
}

/**
 * Get historical news event for a specific date
 */
export function getHistoricalNewsForDate(
  symbol: string,
  date: Date
): NewsEvent | null {
  const dateStr = date.toISOString().split('T')[0]
  
  // Find news event for this symbol on this date
  const event = cachedHistoricalNews.find(
    e => e.symbol === symbol && e.date === dateStr
  )
  
  if (!event) {
    return null
  }
  
  return {
    headline: event.headline,
    description: event.description,
    priceChangePercent: event.actualPriceChangePercent,
    date: event.date,
  }
}

/**
 * Get all historical news events for a date (across all stocks)
 * Returns both NewsEvent and the original HistoricalNewsEvent for matching
 */
export function getAllNewsForDate(date: Date): Array<NewsEvent & { symbol: string }> {
  // Normalize date to YYYY-MM-DD format, handling timezone issues
  const dateStr = date.toISOString().split('T')[0]
  
  const matchingNews = cachedHistoricalNews.filter(e => e.date === dateStr)
  
  if (matchingNews.length === 0 && cachedHistoricalNews.length > 0) {
    // Debug: only log when we expect news but don't find it
    const uniqueDates = [...new Set(cachedHistoricalNews.map(n => n.date))].sort()
    console.log(`[news-generator] No news found for ${dateStr}. Available dates: ${uniqueDates.slice(0, 5).join(', ')}${uniqueDates.length > 5 ? '...' : ''}`)
  }
  
  return matchingNews.map(e => ({
    symbol: e.symbol,
    headline: e.headline,
    description: e.description,
    priceChangePercent: e.actualPriceChangePercent,
    date: e.date,
  }))
}

/**
 * @deprecated Use getHistoricalNewsForDate instead
 * Kept for backward compatibility
 */
export function generateRandomNews(stockSymbol: string): NewsEvent | null {
  // Return null - we should use historical news instead
  console.warn('[news-generator] generateRandomNews is deprecated. Use getHistoricalNewsForDate instead.')
  return null
}

export function shouldGenerateNews(): boolean {
  // 15% chance to generate news (when cooldown allows)
  // Combined with 30-second cooldown, this creates slower, more manageable news flow
  return Math.random() < 0.15
}

export function getNewsDelaySeconds(): number {
  // Random delay between 3-8 seconds (quick enough to react, but gives time to think)
  return Math.floor(Math.random() * 5) + 3
}
