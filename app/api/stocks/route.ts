import { NextResponse } from 'next/server'
import store from '@/lib/store'
import { getPriceForDate } from '@/lib/price-cache'

/**
 * TODO: Implement the GET handler for fetching stocks
 * 
 * This endpoint should:
 * 1. Check if simulation is initialized (use store.getSimulationState())
 * 2. Get the current simulation date
 * 3. Get the selected stocks from simulation state
 * 4. For each stock:
 *    - Get current price using getPriceForDate(symbol, currentDate)
 *    - Get previous day's price for calculating 24h change
 *    - Calculate the 24h change percentage
 *    - Return stock data with: id, symbol, name, currentPrice, change24h
 * 5. Return the array of stocks
 * 
 * Hints:
 * - Use store.getSimulationState() to get simulation state
 * - If no simulation state, return error: "Simulation not initialized. Please start a new game."
 * - Use getPriceForDate(symbol, date) to get price data
 * - Calculate change24h: ((currentPrice - previousPrice) / previousPrice) * 100
 * - Handle cases where price data might not be available
 * - Use store.upsertStock() to ensure stock exists in store
 */
export async function GET() {
  try {
    // TODO: Check if simulation is initialized
    // const simState = store.getSimulationState()
    // if (!simState) {
    //   return NextResponse.json({ error: 'Simulation not initialized. Please start a new game.' }, { status: 400 })
    // }

    // TODO: Get current date and selected stocks
    // const currentDate = new Date(simState.current_date)
    // const selectedStocks = simState.selected_stocks

    // TODO: Fetch prices for all stocks
    // const stocksWithPrices = selectedStocks.map((stock) => {
    //   // Get current price
    //   // Get previous day price
    //   // Calculate change24h
    //   // Return stock object with id, symbol, name, currentPrice, change24h
    // })

    // TODO: Return stocks array
    // return NextResponse.json(stocksWithPrices)

    // Placeholder response - remove this when implementing
    return NextResponse.json({ error: 'Not implemented yet' }, { status: 501 })
  } catch (error) {
    console.error('Error fetching stocks:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
