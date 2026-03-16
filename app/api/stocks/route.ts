import { NextResponse } from 'next/server'
import store from '@/lib/store'
import { getPriceForDate } from '@/lib/price-cache'

export async function GET() {
  try {
    // Check if simulation is initialized
    const simState = store.getSimulationState()
    if (!simState) {
      return NextResponse.json({ error: 'Simulation not initialized. Please start a new game.' }, { status: 400 })
    }

    // Get current date and selected stocks
    const currentDate = new Date(simState.current_date)
    const selectedStocks = simState.selected_stocks

    // Fetch prices for all stocks
    const stocksWithPrices = selectedStocks.map((stock) => {
      // Get current price
      const priceData = getPriceForDate(stock.symbol, currentDate)
      const currentPrice = priceData?.close || 0

      // Get previous day price for calculating 24h change
      const previousDate = new Date(currentDate)
      previousDate.setDate(previousDate.getDate() - 1)
      const previousPriceData = getPriceForDate(stock.symbol, previousDate)
      const previousPrice = previousPriceData?.close || currentPrice

      // Calculate change24h
      const change24h = previousPrice > 0
        ? ((currentPrice - previousPrice) / previousPrice) * 100
        : 0

      // Ensure stock exists in store
      const storeStock = store.upsertStock(stock.symbol, stock.name, currentPrice)

      return {
        id: storeStock.id,
        symbol: stock.symbol,
        name: stock.name,
        currentPrice,
        change24h,
      }
    })

    return NextResponse.json(stocksWithPrices)
  } catch (error) {
    console.error('Error fetching stocks:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
