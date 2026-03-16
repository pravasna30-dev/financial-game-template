import { NextResponse } from 'next/server'
import store from '@/lib/store'
import { getPriceForDate } from '@/lib/price-cache'

export async function GET() {
  try {
    // Get simulation state
    const simState = store.getSimulationState()
    if (!simState) {
      return NextResponse.json({ error: 'Simulation not initialized' }, { status: 404 })
    }

    // Get user
    const user = store.getUser()
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Get date range
    const startDate = new Date(simState.start_date)
    const currentDate = new Date(simState.current_date)

    // Get transactions
    const transactions = store.getTransactions(user.id)

    // Initialize history and tracking variables
    const history: Array<{ date: string; value: number }> = []
    let currentBalance = 10000 // Starting balance
    const holdings: Record<string, number> = {}

    // Add starting value
    history.push({
      date: startDate.toISOString().replace('T', ' ').slice(0, 19),
      value: 10000,
    })

    // Iterate through each day
    const date = new Date(startDate)
    date.setDate(date.getDate() + 1) // Start from day after start
    while (date <= currentDate) {
      // Process transactions for this date
      const dayStr = date.toISOString().split('T')[0]
      const dayTransactions = transactions.filter(t => {
        const tDate = new Date(t.created_at).toISOString().split('T')[0]
        return tDate === dayStr
      })

      for (const t of dayTransactions) {
        if (t.type === 'buy') {
          currentBalance -= t.total
          holdings[t.stock_symbol] = (holdings[t.stock_symbol] || 0) + t.quantity
        } else if (t.type === 'sell') {
          currentBalance += t.total
          holdings[t.stock_symbol] = (holdings[t.stock_symbol] || 0) - t.quantity
        }
      }

      // Calculate portfolio value for this day
      let holdingsValue = 0
      for (const [symbol, qty] of Object.entries(holdings)) {
        if (qty > 0) {
          const priceData = getPriceForDate(symbol, date)
          const price = priceData?.close || 0
          holdingsValue += price * qty
        }
      }

      history.push({
        date: date.toISOString().replace('T', ' ').slice(0, 19),
        value: currentBalance + holdingsValue,
      })

      // Move to next day
      date.setDate(date.getDate() + 1)
    }

    return NextResponse.json(history)
  } catch (error) {
    console.error('Error fetching portfolio history:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
