import { HistoricalPrice } from './alpha-vantage'

// In-memory cache for historical prices
// Key: symbol, Value: array of historical prices sorted by date
const priceCache: Record<string, HistoricalPrice[]> = {}

// Expose cache for debugging (in development only)
if (typeof global !== 'undefined') {
  (global as any).priceCache = priceCache
}

export function setPriceCache(symbol: string, prices: HistoricalPrice[]) {
  console.log(`[price-cache] setPriceCache called for ${symbol} with ${prices?.length || 0} prices`)
  
  if (!prices || prices.length === 0) {
    console.warn(`[price-cache] Attempted to cache empty data for ${symbol}`)
    return
  }
  
  // Validate prices
  const validPrices = prices.filter(p => {
    if (!p || !(p.date instanceof Date) || typeof p.close !== 'number') {
      console.warn(`[price-cache] Invalid price entry for ${symbol}:`, p)
      return false
    }
    return true
  })
  
  if (validPrices.length === 0) {
    console.error(`[price-cache] No valid prices to cache for ${symbol}`)
    return
  }
  
  // Sort by date to ensure correct order
  const sorted = [...validPrices].sort((a, b) => a.date.getTime() - b.date.getTime())
  priceCache[symbol] = sorted
  
  // Also update global cache for debugging
  if (typeof global !== 'undefined') {
    (global as any).priceCache = priceCache
  }
  
  console.log(`[price-cache] Successfully cached ${sorted.length} prices for ${symbol}`)
  console.log(`[price-cache] Date range: ${sorted[0]?.date.toISOString()} to ${sorted[sorted.length - 1]?.date.toISOString()}`)
  console.log(`[price-cache] Cache keys now:`, Object.keys(priceCache))
  console.log(`[price-cache] Cache sizes:`, Object.entries(priceCache).map(([k, v]) => `${k}: ${v.length}`))
}

export function getPriceForDate(symbol: string, date: Date): HistoricalPrice | null {
  const prices = priceCache[symbol]
  if (!prices || prices.length === 0) {
    console.warn(`[price-cache] No cache data for ${symbol}`)
    return null
  }

  // Convert date to timestamp (ignore time component)
  const targetTimestamp = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()

  // Find the closest price on or before the target date
  for (let i = prices.length - 1; i >= 0; i--) {
    const priceDate = prices[i].date
    if (!(priceDate instanceof Date)) {
      console.warn(`[price-cache] Invalid date format for ${symbol} at index ${i}`)
      continue
    }

    const itemTimestamp = new Date(
      priceDate.getFullYear(),
      priceDate.getMonth(),
      priceDate.getDate()
    ).getTime()

    if (itemTimestamp <= targetTimestamp) {
      return prices[i]
    }
  }

  // If no data before target date, return earliest available
  const earliest = prices[0] || null
  if (earliest) {
    console.warn(`[price-cache] No data before ${date.toISOString()} for ${symbol}, returning earliest: ${earliest.date.toISOString()}`)
  }
  return earliest
}

export function clearCache() {
  Object.keys(priceCache).forEach(key => delete priceCache[key])
}

export function hasCache(symbol: string): boolean {
  return symbol in priceCache && priceCache[symbol].length > 0
}
