import { NextResponse } from 'next/server'
import { pickRandomStocks, generateRandom10YearPeriod, fetchHistoricalData } from '@/lib/alpha-vantage'
import { getCacheService } from '@/lib/cache'

export async function POST() {
  try {
    // Pick 5 random stocks
    const selectedStocks = pickRandomStocks(5)
    
    // Generate random 10-year period
    const { startDate, endDate } = generateRandom10YearPeriod()
    
    // Fetch historical data for all stocks with rate limiting
    const historicalData: Record<string, Array<{
      date: string
      open: number
      high: number
      low: number
      close: number
      volume: number
    }>> = {}

    // Rate limiting: Alpha Vantage free tier allows 5 calls per minute, 500 calls per day
    // We need 12 seconds between calls (60s / 5 calls = 12s)
    const DELAY_MS = 12000 // 12 seconds between requests (Alpha Vantage rate limit)
    const MAX_RETRIES = 3
    const RETRY_DELAY_MS = 60000 // 60 seconds before retry (wait for rate limit to reset)

    for (let i = 0; i < selectedStocks.length; i++) {
      const stock = selectedStocks[i]
      
      let retries = 0
      let success = false

      while (retries < MAX_RETRIES && !success) {
        try {
          // Check cache first
          const cacheService = getCacheService()
          const hasCached = await cacheService.hasStockHistory(stock.symbol, startDate, endDate)
          
          if (hasCached) {
            console.log(`[init] Using cached data for ${stock.symbol} (skipping rate limit)`)
            const cachedData = await cacheService.getStockHistory(stock.symbol, startDate, endDate)
            historicalData[stock.symbol] = cachedData.map(d => ({
              date: d.date,
              open: d.open,
              high: d.high,
              low: d.low,
              close: d.close,
              volume: d.volume,
            }))
            success = true
            break
          }

          // Add delay before API request (except the first one, and only if not using cache)
          if (i > 0) {
            console.log(`[init] Waiting ${DELAY_MS}ms before next API request to avoid rate limiting...`)
            await new Promise(resolve => setTimeout(resolve, DELAY_MS))
          }

          console.log(`[init] Fetching historical data for ${stock.symbol} (attempt ${retries + 1}/${MAX_RETRIES}) from ${startDate.toISOString()} to ${endDate.toISOString()}`)
          const data = await fetchHistoricalData(stock.symbol, startDate, endDate, false)
          console.log(`[init] Received ${data.length} data points for ${stock.symbol}`)
          
          if (data.length === 0) {
            console.warn(`[init] No data returned for ${stock.symbol}`)
            // Don't retry if we got an empty response (might be valid)
            break
          }
          
          // Save to cache
          const entriesToCache = data.map(d => ({
            symbol: stock.symbol,
            date: d.date.toISOString().split('T')[0],
            open: d.open,
            high: d.high,
            low: d.low,
            close: d.close,
            volume: d.volume,
          }))
          await cacheService.saveStockHistory(stock.symbol, entriesToCache)
          
          // Convert dates to ISO strings for JSON serialization
          historicalData[stock.symbol] = data.map(d => ({
            date: d.date.toISOString(),
            open: d.open,
            high: d.high,
            low: d.low,
            close: d.close,
            volume: d.volume,
          }))
          
          success = true
        } catch (error) {
          retries++
          const errorMessage = error instanceof Error ? error.message : String(error)
          console.error(`[init] Error fetching data for ${stock.symbol} (attempt ${retries}/${MAX_RETRIES}):`, errorMessage)
          
          // Check if it's a rate limit error
          if (errorMessage.includes('too many requests') || errorMessage.includes('rate limit') || errorMessage.includes('429') || errorMessage.includes('RATE_LIMIT') || errorMessage.includes('Thank you for using Alpha Vantage')) {
            if (retries < MAX_RETRIES) {
              // Wait 60 seconds for rate limit to reset (Alpha Vantage free tier: 5 calls/minute)
              const waitTime = RETRY_DELAY_MS
              console.log(`[init] Rate limit hit for ${stock.symbol}, waiting ${Math.round(waitTime/1000)}s before retry ${retries + 1}/${MAX_RETRIES}...`)
              await new Promise(resolve => setTimeout(resolve, waitTime))
            } else {
              console.error(`[init] Rate limit exceeded for ${stock.symbol} after ${MAX_RETRIES} retries. Alpha Vantage free tier allows 5 calls per minute.`)
            }
          } else {
            // For other errors, don't retry
            break
          }
        }
      }

      if (!success) {
        console.error(`[init] Failed to fetch data for ${stock.symbol} after ${MAX_RETRIES} attempts`)
      }
    }

    return NextResponse.json({
      success: true,
      stocks: selectedStocks,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      historicalData,
    })
  } catch (error) {
    console.error('Error initializing simulation:', error)
    return NextResponse.json({ error: 'Failed to initialize simulation' }, { status: 500 })
  }
}
