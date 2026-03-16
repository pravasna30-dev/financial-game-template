'use client'

import { useEffect, useRef } from 'react'
import { useSimulation } from './simulation-context'

/**
 * Hook to continuously poll news generation, stocks, and state
 * when simulation is running
 */
export function useSimulationPolling() {
  const { state: simState, refresh } = useSimulation()
  const newsIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const stocksIntervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (!simState?.isPlaying) {
      // Clear intervals when paused
      if (newsIntervalRef.current) {
        clearInterval(newsIntervalRef.current)
        newsIntervalRef.current = null
      }
      if (stocksIntervalRef.current) {
        clearInterval(stocksIntervalRef.current)
        stocksIntervalRef.current = null
      }
      return
    }

    // Poll news generation every 5 seconds when playing
    newsIntervalRef.current = setInterval(async () => {
      try {
        await fetch('/api/news/generate', { method: 'POST' })
      } catch (error) {
        console.error('Error generating news:', error)
      }
    }, 5000)

    // Poll simulation state every 2 seconds
    const stateInterval = setInterval(() => {
      refresh()
    }, 2000)

    return () => {
      if (newsIntervalRef.current) {
        clearInterval(newsIntervalRef.current)
      }
      if (stocksIntervalRef.current) {
        clearInterval(stocksIntervalRef.current)
      }
      clearInterval(stateInterval)
    }
  }, [simState?.isPlaying, refresh])
}
