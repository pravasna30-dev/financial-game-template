'use client'

'use client'

import { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react'
import { gameStore } from './game-store'
import { initializeHistoricalNews, getHistoricalNewsForDate, getAllNewsForDate, getCachedNewsInfo } from './news-generator'

// Client-side price cache
const priceCache: Record<string, Array<{
  date: Date
  open: number
  high: number
  low: number
  close: number
  volume: number
}>> = {}

function setPriceCache(symbol: string, prices: Array<{ date: string; open: number; high: number; low: number; close: number; volume: number }>) {
  console.log(`[game-context] setPriceCache called for ${symbol} with ${prices?.length || 0} prices`)
  
  if (!prices || prices.length === 0) {
    console.warn(`[game-context] No prices provided for ${symbol}`)
    return
  }
  
  const mapped = prices.map(p => {
    if (!p || typeof p.close !== 'number' || p.close === 0) {
      console.warn(`[game-context] Invalid price entry for ${symbol}:`, p)
      return null
    }
    return {
      date: new Date(p.date),
      open: p.open || p.close,
      high: p.high || p.close,
      low: p.low || p.close,
      close: p.close,
      volume: p.volume || 0,
    }
  }).filter((item): item is { date: Date; open: number; high: number; low: number; close: number; volume: number } => item !== null)
  
  if (mapped.length === 0) {
    console.error(`[game-context] No valid prices after mapping for ${symbol}`)
    return
  }
  
  priceCache[symbol] = mapped.sort((a, b) => a.date.getTime() - b.date.getTime())
  console.log(`[game-context] Successfully cached ${priceCache[symbol].length} prices for ${symbol}`)
  console.log(`[game-context] First price: ${priceCache[symbol][0]?.close}, Last price: ${priceCache[symbol][priceCache[symbol].length - 1]?.close}`)
}

function getPriceForDate(symbol: string, date: Date) {
  const prices = priceCache[symbol]
  if (!prices || prices.length === 0) {
    console.warn(`[game-context] No cache data for ${symbol} when looking up ${date.toISOString()}`)
    return null
  }

  const targetTimestamp = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()

  for (let i = prices.length - 1; i >= 0; i--) {
    const priceDate = prices[i].date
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
    console.warn(`[game-context] No data before ${date.toISOString()} for ${symbol}, returning earliest: ${earliest.date.toISOString()}`)
  }
  return earliest
}

interface SimulationState {
  startDate: string
  endDate: string
  currentDate: string
  isPlaying: boolean
  speed: number
  selectedStocks: Array<{ symbol: string; name: string }>
}

interface Stock {
  id: number
  symbol: string
  name: string
  currentPrice: number
  change24h: number
}

interface PortfolioData {
  balance: number
  totalValue: number
  holdings: Array<{
    symbol: string
    name: string
    quantity: number
    currentPrice: number
    value: number
  }>
}

interface NewsEvent {
  id: number
  headline: string
  description: string
  price_change_percent: number
  created_at: string
  scheduled_time: string
  applied: number
  symbol: string
  stock_name: string
}

interface PortfolioHistory {
  date: string
  value: number
}

interface GameContextType {
  simulationState: SimulationState | null
  stocks: Stock[]
  portfolio: PortfolioData | null
  portfolioHistory: PortfolioHistory[]
  news: NewsEvent[]
  initializeSimulation: (stocks: Array<{ symbol: string; name: string }>, startDate: string, endDate: string, historicalData: Record<string, Array<{ date: string; open: number; high: number; low: number; close: number; volume: number }>>) => Promise<void>
  advanceDay: (skipDelay?: boolean) => Promise<Array<{ symbol: string; headline: string; sentiment: number }>>
  executeTrade: (symbol: string, action: 'buy' | 'sell', quantity: number) => { success: boolean; message: string }
  refreshData: () => void
  getStockHistory: (symbol: string) => Array<{ date: string; price: number }>
  togglePlayPause: () => void
  setSpeed: (speed: number) => void
}

const GameContext = createContext<GameContextType | null>(null)

export function GameProvider({ children }: { children: ReactNode }) {
  const [simulationState, setSimulationState] = useState<SimulationState | null>(null)
  const [stocks, setStocks] = useState<Stock[]>([])
  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null)
  const [portfolioHistory, setPortfolioHistory] = useState<PortfolioHistory[]>([])
  const [news, setNews] = useState<NewsEvent[]>([])

  const refreshData = useCallback(() => {
    const simState = gameStore.getSimulationState()
    setSimulationState(simState)

    if (!simState) {
      setStocks([])
      setPortfolio(null)
      setNews([])
      return
    }

    const currentDate = new Date(simState.currentDate)
    const previousDate = new Date(currentDate)
    previousDate.setDate(previousDate.getDate() - 1)

    // Calculate stocks with prices
    const stocksWithPrices: Stock[] = simState.selectedStocks.map((stock) => {
      const currentPriceData = getPriceForDate(stock.symbol, currentDate)
      const previousPriceData = getPriceForDate(stock.symbol, previousDate)

      if (!currentPriceData) {
        const storeStock = gameStore.getStockBySymbol(stock.symbol)
        // Ensure stock exists in store, then get its ID
        const stockInStore = storeStock || gameStore.upsertStock(stock.symbol, stock.name, 0)
        return {
          id: stockInStore.id,
          symbol: stock.symbol,
          name: stock.name,
          currentPrice: stockInStore.currentPrice,
          change24h: 0,
        }
      }

      // Start with historical price, but check if store has an updated price (from previous news)
      const storeStock = gameStore.getStockBySymbol(stock.symbol)
      let currentPrice = storeStock?.currentPrice || currentPriceData.close
      
      // If we have historical data, use it as base (news should modify historical prices)
      // But if store price differs significantly, it might have news already applied
      const historicalPrice = currentPriceData.close
      const previousPrice = previousPriceData ? previousPriceData.close : historicalPrice

      // Apply news price changes for today
      const currentDateStr = currentDate.toISOString().split('T')[0]
      const newsEvents = gameStore.getNewsEvents()
      const applicableNews = newsEvents.filter(n => {
        // Ensure scheduled_time is a Date object
        const scheduledDate = n.scheduled_time instanceof Date ? n.scheduled_time : new Date(n.scheduled_time)
        const scheduledDateStr = scheduledDate.toISOString().split('T')[0]
        const matches = n.stock_symbol === stock.symbol &&
          !n.applied &&
          scheduledDateStr === currentDateStr
        
        if (matches) {
          console.log(`[News Apply] Applying news for ${stock.symbol}: ${n.headline} (${n.price_change_percent}%) on ${currentDateStr}`)
        }
        
        return matches
      })

      // Start from historical price and apply all applicable news
      currentPrice = historicalPrice
      const priceBeforeNews = currentPrice
      for (const newsItem of applicableNews) {
        currentPrice = currentPrice * (1 + newsItem.price_change_percent / 100)
        gameStore.markNewsApplied(newsItem.id)
      }
      
      if (applicableNews.length > 0) {
        console.log(`[Stock Price] ${stock.symbol}: ${priceBeforeNews.toFixed(2)} -> ${currentPrice.toFixed(2)} (${applicableNews.length} news items applied)`)
      }

      const stockInStore = gameStore.upsertStock(stock.symbol, stock.name, currentPrice)

      const change24h = previousPrice > 0 ? ((currentPrice - previousPrice) / previousPrice) * 100 : 0

      return {
        id: stockInStore.id,
        symbol: stock.symbol,
        name: stock.name,
        currentPrice,
        change24h,
      }
    })

    setStocks(stocksWithPrices)

    // Calculate portfolio
    const user = gameStore.getUser()
    const portfolioItems = gameStore.getPortfolio(user.id)
    const holdings = portfolioItems.map(p => {
      const priceData = getPriceForDate(p.stock_symbol, currentDate)
      const stock = gameStore.getStockBySymbol(p.stock_symbol)
      const currentPrice = priceData?.close || stock?.currentPrice || 0

      return {
        symbol: p.stock_symbol,
        name: stock?.name || p.stock_symbol,
        quantity: p.quantity,
        currentPrice,
        value: currentPrice * p.quantity,
      }
    }).filter(h => h.quantity > 0)

    const totalValue = user.balance + holdings.reduce((sum, h) => sum + h.value, 0)

    setPortfolio({
      balance: user.balance,
      totalValue,
      holdings,
    })

    // Get news relevant to the current simulation date
    const currentDateStr = currentDate.toISOString().split('T')[0]
    const allNews = gameStore.getNewsEvents()
    
    // Filter news to show:
    // 1. News scheduled for today (current simulation date)
    // 2. News scheduled for yesterday (already applied, but still relevant)
    const yesterday = new Date(currentDate)
    yesterday.setDate(yesterday.getDate() - 1)
    const yesterdayStr = yesterday.toISOString().split('T')[0]
    
    const relevantNews = allNews
      .filter(n => {
        const scheduledDate = n.scheduled_time instanceof Date ? n.scheduled_time : new Date(n.scheduled_time)
        const scheduledDateStr = scheduledDate.toISOString().split('T')[0]
        // Show news for today or yesterday (to see what just happened)
        return scheduledDateStr === currentDateStr || scheduledDateStr === yesterdayStr
      })
      .sort((a, b) => {
        // Sort by scheduled_time descending (most recent first)
        const aTime = a.scheduled_time instanceof Date ? a.scheduled_time : new Date(a.scheduled_time)
        const bTime = b.scheduled_time instanceof Date ? b.scheduled_time : new Date(b.scheduled_time)
        return bTime.getTime() - aTime.getTime()
      })
      .slice(0, 10) // Limit to 10 most recent
      .map(n => ({
        id: n.id,
        headline: n.headline,
        description: n.description,
        price_change_percent: n.price_change_percent,
        created_at: n.created_at.toISOString(),
        scheduled_time: n.scheduled_time.toISOString(),
        applied: n.applied ? 1 : 0,
        symbol: n.stock_symbol,
        stock_name: gameStore.getStockBySymbol(n.stock_symbol)?.name || n.stock_symbol,
      }))

    setNews(relevantNews)

    // Calculate portfolio history
    if (simState) {
      const startDate = new Date(simState.startDate)
      const currentDate = new Date(simState.currentDate)
      const transactions = gameStore.getTransactions(user.id)
      const history: PortfolioHistory[] = []
      let balance = 10000
      const holdings: Record<string, number> = {}
      const date = new Date(startDate)

      history.push({
        date: startDate.toISOString().replace('T', ' ').slice(0, 19),
        value: 10000,
      })

      while (date <= currentDate) {
        const dateStr = date.toISOString().split('T')[0]

        // Process transactions for this date
        transactions.forEach(tx => {
          const txDate = tx.created_at instanceof Date ? tx.created_at : new Date(tx.created_at)
          const txDateStr = txDate.toISOString().split('T')[0]
          if (txDateStr === dateStr) {
            if (tx.type === 'buy') {
              balance -= tx.total
              holdings[tx.stock_symbol] = (holdings[tx.stock_symbol] || 0) + tx.quantity
            } else {
              balance += tx.total
              holdings[tx.stock_symbol] = (holdings[tx.stock_symbol] || 0) - tx.quantity
            }
          }
        })

        // Calculate portfolio value for this date
        let portfolioValue = balance
        let hasValidPrices = false

        for (const symbol of Object.keys(holdings)) {
          const priceData = getPriceForDate(symbol, date)
          if (priceData) {
            portfolioValue += (holdings[symbol] || 0) * priceData.close
            hasValidPrices = true
          }
        }

        // Always add entry for each day if we have valid prices or no holdings
        // This ensures the chart updates properly
        if (hasValidPrices || Object.keys(holdings).length === 0) {
          // Check if we already have an entry for this date (avoid duplicates)
          const existingIndex = history.findIndex(h => {
            const hDate = new Date(h.date).toISOString().split('T')[0]
            return hDate === dateStr
          })
          
          if (existingIndex >= 0) {
            // Update existing entry
            history[existingIndex] = {
              date: date.toISOString().replace('T', ' ').slice(0, 19),
              value: portfolioValue,
            }
          } else {
            // Add new entry
            history.push({
              date: date.toISOString().replace('T', ' ').slice(0, 19),
              value: portfolioValue,
            })
          }
        }

        date.setDate(date.getDate() + 1)
      }

      // Ensure we have an entry for the current date (in case it wasn't added in the loop)
      const currentDateStr = currentDate.toISOString().split('T')[0]
      const hasCurrentDate = history.some(h => {
        const hDate = new Date(h.date).toISOString().split('T')[0]
        return hDate === currentDateStr
      })
      
      if (!hasCurrentDate) {
        // Calculate final portfolio value for current date
        let finalValue = balance
        for (const symbol of Object.keys(holdings)) {
          const priceData = getPriceForDate(symbol, currentDate)
          if (priceData) {
            finalValue += (holdings[symbol] || 0) * priceData.close
          }
        }
        history.push({
          date: currentDate.toISOString().replace('T', ' ').slice(0, 19),
          value: finalValue,
        })
      }

      setPortfolioHistory(history)
    }
  }, [])

  const initializeSimulation = useCallback(async (
    selectedStocks: Array<{ symbol: string; name: string }>,
    startDate: string,
    endDate: string,
    historicalData: Record<string, Array<{ date: string; open: number; high: number; low: number; close: number; volume: number }>>
  ) => {
    console.log(`[game-context] initializeSimulation called with ${Object.keys(historicalData).length} stocks`)
    console.log(`[game-context] Historical data keys:`, Object.keys(historicalData))
    Object.entries(historicalData).forEach(([symbol, prices]) => {
      console.log(`[game-context] Stock ${symbol}: ${prices?.length || 0} data points, first close: ${prices?.[0]?.close}, last close: ${prices?.[prices.length - 1]?.close}`)
    })
    
    // Clear and set price cache
    Object.keys(priceCache).forEach(key => delete priceCache[key])
    Object.entries(historicalData).forEach(([symbol, prices]) => {
      setPriceCache(symbol, prices)
    })
    
    console.log(`[game-context] Price cache after initialization:`, Object.keys(priceCache))
    Object.keys(priceCache).forEach(symbol => {
      console.log(`[game-context] ${symbol}: ${priceCache[symbol]?.length || 0} cached prices`)
    })

    // Initialize historical news for this simulation period (now fetches from API)
    await initializeHistoricalNews(selectedStocks.map(s => s.symbol), new Date(startDate), new Date(endDate))

    gameStore.clearSimulationState()
    gameStore.setSimulationState({
      startDate,
      endDate,
      currentDate: startDate,
      isPlaying: false,
      speed: 1.0,
      selectedStocks,
    })
    refreshData()
  }, [refreshData])

  const advanceDay = useCallback(async (skipDelay: boolean = false): Promise<Array<{ symbol: string; headline: string; sentiment: number }>> => {
    const simState = gameStore.getSimulationState()
    if (!simState) return []

    const currentDate = new Date(simState.currentDate)
    const newDate = new Date(currentDate)
    newDate.setDate(newDate.getDate() + 1)

    const endDate = new Date(simState.endDate)
    if (newDate > endDate) {
      gameStore.updateSimulationState({ isPlaying: false })
      refreshData()
      return []
    }

    // Add delay before advancing (slows down each day) - skip when auto-playing
    if (!skipDelay) {
      await new Promise(resolve => setTimeout(resolve, 500))
    }

    gameStore.updateSimulationState({ currentDate: newDate.toISOString() })

    // Check for historical news events on this new day
    const newDateStr = newDate.toISOString().split('T')[0]
    console.log(`[game-context] Checking for news on ${newDateStr}`)
    
    const historicalNewsForToday = getAllNewsForDate(newDate)
    console.log(`[game-context] Found ${historicalNewsForToday.length} news events for ${newDateStr}`)
    
    const newNewsEvents: Array<{ symbol: string; headline: string; sentiment: number }> = []
    
    if (historicalNewsForToday.length === 0) {
      // Debug: check what news we have cached
      const cacheInfo = getCachedNewsInfo()
      console.log(`[game-context] No news found for ${newDateStr}. Cached news: ${cacheInfo.count} events for ${cacheInfo.symbols.length} symbols`)
      if (cacheInfo.count > 0) {
        console.log(`[game-context] Available news dates: ${cacheInfo.dates.slice(0, 10).join(', ')}${cacheInfo.dates.length > 10 ? '...' : ''}`)
      }
    }
    
    for (const newsEvent of historicalNewsForToday) {
      // Check if this stock is in our selected stocks
      const stock = simState.selectedStocks.find(s => s.symbol === newsEvent.symbol)
      if (!stock) {
        console.log(`[game-context] Skipping news for ${newsEvent.symbol} - not in selected stocks`)
        continue
      }
      
      // Schedule news to apply on this day (same day as historical event)
      // Set time to start of day to avoid timezone issues
      const scheduledTime = new Date(newDate)
      scheduledTime.setHours(0, 0, 0, 0)
      
      gameStore.addNewsEvent(
        newsEvent.symbol,
        newsEvent.headline,
        newsEvent.description,
        newsEvent.priceChangePercent,
        scheduledTime
      )
      
      // Track new news for toast notifications
      newNewsEvents.push({
        symbol: newsEvent.symbol,
        headline: newsEvent.headline,
        sentiment: newsEvent.priceChangePercent,
      })
      
      console.log(`[game-context] Scheduled historical news for ${newsEvent.symbol} on ${newDateStr}: ${newsEvent.headline}`)
    }

    refreshData()
    return newNewsEvents
  }, [refreshData])

  const togglePlayPause = useCallback(() => {
    const simState = gameStore.getSimulationState()
    if (!simState) return

    gameStore.updateSimulationState({ isPlaying: !simState.isPlaying })
    refreshData()
  }, [refreshData])

  const setSpeed = useCallback((speed: number) => {
    gameStore.updateSimulationState({ speed })
    refreshData()
  }, [refreshData])

  const executeTrade = useCallback((
    symbol: string,
    action: 'buy' | 'sell',
    quantity: number
  ): { success: boolean; message: string } => {
    const user = gameStore.getUser()
    const stock = gameStore.getStockBySymbol(symbol)
    const simState = gameStore.getSimulationState()

    if (!stock || !simState) {
      return { success: false, message: 'Stock not found' }
    }

    const currentDate = new Date(simState.currentDate)
    const priceData = getPriceForDate(symbol, currentDate)
    const currentPrice = priceData?.close || stock.currentPrice
    const totalCost = currentPrice * quantity

    try {
      if (action === 'buy') {
        if (user.balance < totalCost) {
          return { success: false, message: 'Insufficient balance' }
        }

        gameStore.updateBalance(user.balance - totalCost)
        const existing = gameStore.getPortfolioItem(user.id, symbol)
        const newQuantity = (existing?.quantity || 0) + quantity
        gameStore.updatePortfolio(user.id, symbol, newQuantity)
        gameStore.addTransaction(user.id, symbol, 'buy', quantity, currentPrice, totalCost, currentDate)
      } else {
        const holding = gameStore.getPortfolioItem(user.id, symbol)
        if (!holding || holding.quantity < quantity) {
          return { success: false, message: 'Insufficient shares' }
        }

        gameStore.updateBalance(user.balance + totalCost)
        const newQuantity = holding.quantity - quantity
        gameStore.updatePortfolio(user.id, symbol, newQuantity)
        gameStore.addTransaction(user.id, symbol, 'sell', quantity, currentPrice, totalCost, currentDate)
      }

      refreshData()
      return { success: true, message: `Successfully ${action === 'buy' ? 'bought' : 'sold'} ${quantity} shares of ${symbol}` }
    } catch (error: any) {
      return { success: false, message: error.message || 'Trade failed' }
    }
  }, [refreshData])

  // Initial load
  useEffect(() => {
    refreshData()
  }, [])

  return (
    <GameContext.Provider
      value={{
        simulationState,
        stocks,
        portfolio,
        portfolioHistory,
        news,
        initializeSimulation,
        advanceDay,
        executeTrade,
        refreshData,
        togglePlayPause,
        setSpeed,
        getStockHistory: (symbol: string) => {
          if (!simulationState) return []
          const startDate = new Date(simulationState.startDate)
          const currentDate = new Date(simulationState.currentDate)
          const history: Array<{ date: string; price: number }> = []
          const date = new Date(startDate)

          while (date <= currentDate) {
            const priceData = getPriceForDate(symbol, date)
            if (priceData) {
              history.push({
                date: date.toISOString().replace('T', ' ').slice(0, 19),
                price: priceData.close,
              })
            }
            date.setDate(date.getDate() + 1)
          }

          return history
        },
      }}
    >
      {children}
    </GameContext.Provider>
  )
}

export function useGame() {
  const context = useContext(GameContext)
  if (!context) {
    throw new Error('useGame must be used within GameProvider')
  }
  return context
}
