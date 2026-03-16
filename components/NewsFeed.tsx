'use client'

import { useState } from 'react'
import { useGame } from '@/lib/game-context'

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

export default function NewsFeed() {
  const { news, simulationState } = useGame()
  const [expandedNews, setExpandedNews] = useState<Set<number>>(new Set())

  const getTimeUntilUpdate = (scheduledTime: string): number => {
    // Use simulation date instead of real-time
    if (!simulationState) return 0
    
    const scheduled = new Date(scheduledTime)
    const simDate = new Date(simulationState.currentDate)
    const diff = Math.max(0, Math.floor((scheduled.getTime() - simDate.getTime()) / 1000))
    return diff
  }

  const getSentimentLabel = (priceChangePercent: number): string => {
    const absChange = Math.abs(priceChangePercent)
    if (priceChangePercent > 0) {
      if (absChange >= 3) return 'Very Bullish'
      if (absChange >= 1.5) return 'Bullish'
      return 'Slightly Bullish'
    } else if (priceChangePercent < 0) {
      if (absChange >= 3) return 'Very Bearish'
      if (absChange >= 1.5) return 'Bearish'
      return 'Slightly Bearish'
    }
    return 'Neutral'
  }

  const toggleExpand = (newsId: number) => {
    setExpandedNews(prev => {
      const newSet = new Set(prev)
      if (newSet.has(newsId)) {
        newSet.delete(newsId)
      } else {
        newSet.add(newsId)
      }
      return newSet
    })
  }
  
  // Filter news to only show events for current simulation date or yesterday
  const currentSimDate = simulationState ? new Date(simulationState.currentDate) : new Date()
  const currentDateStr = currentSimDate.toISOString().split('T')[0]
  const yesterday = new Date(currentSimDate)
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayStr = yesterday.toISOString().split('T')[0]
  
  const relevantNews = news.filter(item => {
    const scheduledDate = new Date(item.scheduled_time)
    const scheduledDateStr = scheduledDate.toISOString().split('T')[0]
    return scheduledDateStr === currentDateStr || scheduledDateStr === yesterdayStr
  })


  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
        📰 Market News
      </h2>

      {relevantNews.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          {simulationState 
            ? `No news for ${currentDateStr}. Historical events will appear on their actual dates.`
            : 'No news at the moment. Check back soon!'}
        </p>
      ) : (
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {relevantNews.map((item) => {
            const timeUntilUpdate = getTimeUntilUpdate(item.scheduled_time)
            const isApplied = item.applied === 1
            const isUpcoming = !isApplied && timeUntilUpdate > 0

            return (
              <div
                key={item.id}
                className={`p-4 rounded-lg border-2 ${
                  isUpcoming
                    ? 'border-yellow-400 bg-yellow-50 dark:bg-yellow-900/20'
                    : isApplied
                    ? 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'
                    : 'border-blue-400 bg-blue-50 dark:bg-blue-900/20'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold text-primary-600 dark:text-primary-400">
                        {item.symbol}
                      </span>
                      {isUpcoming && (
                        <span className="text-xs bg-yellow-200 dark:bg-yellow-800 text-yellow-800 dark:text-yellow-200 px-2 py-1 rounded">
                          ⏰ {timeUntilUpdate}s until price change
                        </span>
                      )}
                      {isApplied && (
                        <span className="text-xs bg-green-200 dark:bg-green-800 text-green-800 dark:text-green-200 px-2 py-1 rounded">
                          ✓ Applied
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-gray-900 dark:text-white text-sm mb-1">
                      {item.headline}
                    </h3>
                    <div className="mb-2">
                      <p 
                        className={`text-xs text-gray-600 dark:text-gray-400 ${
                          expandedNews.has(item.id) ? '' : 'line-clamp-3'
                        }`}
                      >
                        {item.description}
                      </p>
                      {item.description.length > 150 && (
                        <button
                          onClick={() => toggleExpand(item.id)}
                          className="text-xs text-primary-600 dark:text-primary-400 hover:underline mt-1"
                        >
                          {expandedNews.has(item.id) ? 'Show less' : 'Show more'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded ${
                        item.price_change_percent > 0
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                          : item.price_change_percent < 0
                          ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {item.price_change_percent >= 0 ? '📈' : '📉'} {getSentimentLabel(item.price_change_percent)}
                    </span>
                    {item.price_change_percent !== 0 && (
                      <span className={`text-xs font-medium ${
                        item.price_change_percent >= 0
                          ? 'text-green-600 dark:text-green-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}>
                        {item.price_change_percent >= 0 ? '+' : ''}{item.price_change_percent.toFixed(1)}%
                      </span>
                    )}
                  </div>
                  {isUpcoming && (
                    <span className="text-xs bg-yellow-200 dark:bg-yellow-800 text-yellow-800 dark:text-yellow-200 px-2 py-1 rounded">
                      ⏰ {timeUntilUpdate}s
                    </span>
                  )}
                  {isApplied && (
                    <span className="text-xs bg-green-200 dark:bg-green-800 text-green-800 dark:text-green-200 px-2 py-1 rounded">
                      ✓ Applied
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
