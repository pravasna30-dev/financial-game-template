import { NextResponse } from 'next/server'
import store from '@/lib/store'
import { getPriceForDate } from '@/lib/price-cache'

/**
 * TODO: Implement the GET handler for fetching portfolio data
 * 
 * This endpoint should:
 * 1. Get the user from store (use store.getUser())
 * 2. Get portfolio holdings for the user (use store.getPortfolio(userId))
 * 3. Get the current simulation date
 * 4. For each holding:
 *    - Get current price using getPriceForDate(symbol, currentDate)
 *    - Calculate the value (price * quantity)
 *    - Return holding data with: symbol, name, quantity, currentPrice, value
 * 5. Calculate total portfolio value (balance + sum of all holding values)
 * 6. Return portfolio data: { balance, totalValue, holdings }
 * 
 * Hints:
 * - Use store.getUser() to get the default user (id = 1)
 * - Use store.getPortfolio(userId) to get holdings
 * - Use store.getSimulationState() to get current date
 * - Filter out holdings with quantity 0
 * - Use getPriceForDate() to get current prices
 * - Calculate totalValue = balance + sum of all holding values
 */
export async function GET() {
  try {
    // TODO: Get user from store
    const user = store.getUser()
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // TODO: Get portfolio holdings
    const portfolio = store.getPortfolio(user.id)

    // TODO: Get current date from simulation state
    const simState = store.getSimulationState()
    const currentDate = simState ? new Date(simState.current_date) : new Date()

    // TODO: Calculate holdings with current prices
    // Replace the empty array below with portfolio.map() logic:
    // const holdings = portfolio.map(p => {
    //   // Get current price using getPriceForDate(p.symbol, currentDate)
    //   // Calculate value = price * quantity
    //   // Return holding object with: symbol, name, quantity, currentPrice, value
    // }).filter(h => h.quantity > 0)
    const holdings: Array<{ symbol: string; name: string; quantity: number; currentPrice: number; value: number }> = []

    // TODO: Calculate total portfolio value
    const totalValue = user.balance + holdings.reduce((sum: number, holding) => sum + holding.value, 0)

    // TODO: Return portfolio data (update this once holdings logic is implemented)
    return NextResponse.json({
      balance: user.balance,
      totalValue,
      holdings,
    })
  } catch (error) {
    console.error('Error fetching portfolio:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
