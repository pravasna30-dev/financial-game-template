import { NextResponse } from 'next/server'
import store from '@/lib/store'

export async function GET() {
  try {
    // Clean up old news (older than 2 minutes)
    const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000)
    store.deleteOldNews(twoMinutesAgo)

    // Get recent news events (only show news that's less than 90 seconds old)
    const ninetySecondsAgo = new Date(Date.now() - 90 * 1000)
    const allNews = store.getNewsEvents()
    
    const recentNews = allNews
      .filter(n => n.created_at > ninetySecondsAgo)
      .slice(0, 10)
      .map(n => ({
        id: n.id,
        headline: n.headline,
        description: n.description,
        price_change_percent: n.price_change_percent,
        created_at: n.created_at.toISOString(),
        scheduled_time: n.scheduled_time.toISOString(),
        applied: n.applied ? 1 : 0,
        symbol: n.stock_symbol,
        stock_name: store.getStockBySymbol(n.stock_symbol)?.name || n.stock_symbol,
      }))

    return NextResponse.json(recentNews)
  } catch (error) {
    console.error('Error fetching news:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
