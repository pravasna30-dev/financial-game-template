import { NextResponse } from 'next/server'
import store from '@/lib/store'
import { getPriceForDate } from '@/lib/price-cache'

export async function POST(request: Request) {
  try {
    // Parse request body
    const body = await request.json()
    const { symbol, action, quantity } = body

    // Validate input parameters
    if (!symbol || !action || !quantity) {
      return NextResponse.json({ error: 'Missing required fields: symbol, action, quantity' }, { status: 400 })
    }
    if (typeof quantity !== 'number' || quantity <= 0 || !Number.isInteger(quantity)) {
      return NextResponse.json({ error: 'Quantity must be a positive integer' }, { status: 400 })
    }
    if (action !== 'buy' && action !== 'sell') {
      return NextResponse.json({ error: 'Action must be "buy" or "sell"' }, { status: 400 })
    }

    // Get user from store
    const user = store.getUser()
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    // Get stock from store
    const stock = store.getStockBySymbol(symbol)
    if (!stock) return NextResponse.json({ error: 'Stock not found' }, { status: 404 })

    // Get current price
    const simState = store.getSimulationState()
    const currentDate = simState ? new Date(simState.current_date) : new Date()
    const priceData = getPriceForDate(symbol, currentDate)
    const currentPrice = priceData?.close || stock.current_price
    const totalCost = currentPrice * quantity

    if (action === 'buy') {
      // Check if user has enough balance
      if (user.balance < totalCost) {
        return NextResponse.json({
          error: `Insufficient balance. Need $${totalCost.toFixed(2)} but only have $${user.balance.toFixed(2)}`
        }, { status: 400 })
      }

      // Update balance (subtract cost)
      store.updateUserBalance(user.id, user.balance - totalCost)

      // Update portfolio (add shares)
      const existing = store.getPortfolioItem(user.id, symbol)
      const newQuantity = (existing?.quantity || 0) + quantity
      store.updatePortfolio(user.id, symbol, newQuantity)

      // Record transaction
      store.addTransaction(user.id, symbol, 'buy', quantity, currentPrice, totalCost)
    } else if (action === 'sell') {
      // Check if user has enough shares
      const existing = store.getPortfolioItem(user.id, symbol)
      const currentQuantity = existing?.quantity || 0
      if (currentQuantity < quantity) {
        return NextResponse.json({
          error: `Insufficient shares. You have ${currentQuantity} shares of ${symbol}`
        }, { status: 400 })
      }

      // Update balance (add proceeds)
      store.updateUserBalance(user.id, user.balance + totalCost)

      // Update portfolio (subtract shares)
      store.updatePortfolio(user.id, symbol, currentQuantity - quantity)

      // Record transaction
      store.addTransaction(user.id, symbol, 'sell', quantity, currentPrice, totalCost)
    }

    return NextResponse.json({
      message: `Successfully ${action === 'buy' ? 'bought' : 'sold'} ${quantity} shares of ${symbol} at $${currentPrice.toFixed(2)}`,
      totalCost,
      newBalance: store.getUser()?.balance,
    })
  } catch (error) {
    console.error('Error processing trade:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
