import { NextResponse } from 'next/server'
import store from '@/lib/store'
import { getPriceForDate } from '@/lib/price-cache'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const symbol = searchParams.get('symbol')

    if (!symbol) {
      return NextResponse.json({ error: 'Symbol parameter required' }, { status: 400 })
    }

    // Get simulation state
    const simState = store.getSimulationState()

    if (!simState) {
      return NextResponse.json({ error: 'Simulation not initialized' }, { status: 404 })
    }

    const startDate = new Date(simState.start_date)
    const currentDate = new Date(simState.current_date)

    // Get price history day by day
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

    return NextResponse.json(history)
  } catch (error) {
    console.error('Error fetching stock history:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
