import { NextResponse } from 'next/server'
import store from '@/lib/store'
import { getPriceForDate } from '@/lib/price-cache'

export async function GET() {
  try {
    // Get user from store
    const user = store.getUser()
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Get portfolio holdings
    const portfolio = store.getPortfolio(user.id)

    // Get current date from simulation state
    const simState = store.getSimulationState()
    const currentDate = simState ? new Date(simState.current_date) : new Date()

    // Calculate holdings with current prices
    const holdings = portfolio.map(p => {
      const stock = store.getStockBySymbol(p.stock_symbol)
      const priceData = getPriceForDate(p.stock_symbol, currentDate)
      const currentPrice = priceData?.close || stock?.current_price || 0
      const value = currentPrice * p.quantity

      return {
        symbol: p.stock_symbol,
        name: stock?.name || p.stock_symbol,
        quantity: p.quantity,
        currentPrice,
        value,
      }
    }).filter(h => h.quantity > 0)

    // Calculate total portfolio value
    const totalValue = user.balance + holdings.reduce((sum: number, holding) => sum + holding.value, 0)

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
