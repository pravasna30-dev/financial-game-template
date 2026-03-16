import { NextResponse } from 'next/server'
import store from '@/lib/store'
import { generateRandomNews, shouldGenerateNews, getNewsDelaySeconds } from '@/lib/news-generator'

// Track last news generation time per stock to implement cooldown
const lastNewsGeneration: Record<string, number> = {}
const NEWS_COOLDOWN_MS = 30000 // 30 seconds cooldown between news for same stock

export async function POST() {
  try {
    const simState = store.getSimulationState()
    
    if (!simState) {
      return NextResponse.json({ message: 'Simulation not initialized' }, { status: 200 })
    }

    const selectedStocks = simState.selected_stocks
    const currentSimDate = new Date(simState.current_date)
    
    // Use simulation date as key for cooldown (one news per day per stock)
    const dateKey = currentSimDate.toISOString().split('T')[0] // YYYY-MM-DD
    let newsGenerated = 0

    // Check if we should generate news (15% chance per day)
    if (!shouldGenerateNews()) {
      return NextResponse.json({ message: 'No news generated this day', generated: 0 })
    }

    // Pick one random stock to generate news for
    const randomStock = selectedStocks[Math.floor(Math.random() * selectedStocks.length)]
    
    // Check if we already generated news for this stock today
    const cooldownKey = `${dateKey}-${randomStock.symbol}`
    const lastGeneration = lastNewsGeneration[cooldownKey]
    if (lastGeneration === currentSimDate.getTime()) {
      return NextResponse.json({ 
        message: 'News already generated for this stock today', 
        generated: 0
      })
    }

    // Generate news
    const newsData = generateRandomNews(randomStock.symbol)
    
    if (!newsData) {
      return NextResponse.json({ message: 'No news stories available for this stock', generated: 0 })
    }

    // Schedule news to apply immediately (since we're moving day by day)
    // Price change applies at the start of the next day
    const scheduledTime = new Date(currentSimDate)
    scheduledTime.setDate(scheduledTime.getDate() + 1) // Apply on next day

    // Add news event to store
    store.addNewsEvent(
      randomStock.symbol,
      newsData.headline,
      newsData.description,
      newsData.priceChangePercent,
      scheduledTime
    )

    // Mark as generated for this day
    lastNewsGeneration[cooldownKey] = currentSimDate.getTime()
    newsGenerated++

    return NextResponse.json({ 
      success: true, 
      generated: newsGenerated,
      stock: randomStock.symbol,
      headline: newsData.headline,
      scheduledFor: scheduledTime.toISOString(),
      currentDate: currentSimDate.toISOString()
    })
  } catch (error) {
    console.error('Error generating news:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
