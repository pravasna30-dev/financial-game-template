'use client'

import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { useGame } from '@/lib/game-context'

export default function TimeControls() {
  const { simulationState, initializeSimulation: initSim, advanceDay } = useGame()
  const [initializing, setInitializing] = useState(false)
  const [advancing, setAdvancing] = useState(false)

  const handleInitialize = async () => {
    setInitializing(true)
    try {
      const response = await fetch('/api/simulation/init', { method: 'POST' })
      if (response.ok) {
        const data = await response.json()
        await initSim(data.stocks, data.startDate, data.endDate, data.historicalData)
      } else {
        alert('Failed to initialize simulation. Make sure you have internet connection.')
      }
    } catch (error) {
      console.error('Error initializing simulation:', error)
      alert('Failed to initialize simulation. Make sure you have internet connection.')
    } finally {
      setInitializing(false)
    }
  }


  const getProgress = (): number => {
    if (!simulationState) return 0
    const start = new Date(simulationState.startDate).getTime()
    const end = new Date(simulationState.endDate).getTime()
    const current = new Date(simulationState.currentDate).getTime()
    return Math.min(100, Math.max(0, ((current - start) / (end - start)) * 100))
  }

  if (!simulationState) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          ⏱️ Time Simulation
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          Start a new trading simulation using real historical data from Yahoo Finance.
        </p>
        <button
          onClick={handleInitialize}
          disabled={initializing}
          className="w-full px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {initializing ? 'Initializing...' : '🚀 Start New Simulation'}
        </button>
        {initializing && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 text-center">
            Fetching 10 years of historical data... This may take a minute.
          </p>
        )}
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
        ⏱️ Time Simulation
      </h2>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Current Date</span>
            <span className="text-lg font-bold text-gray-900 dark:text-white">
              {format(new Date(simulationState.currentDate), 'MMM dd, yyyy')}
            </span>
          </div>
          <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-400 mb-4">
            <span>Start: {format(new Date(simulationState.startDate), 'MMM dd, yyyy')}</span>
            <span>End: {format(new Date(simulationState.endDate), 'MMM dd, yyyy')}</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-4">
            <div
              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${getProgress()}%` }}
            ></div>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={async () => {
              if (advancing) return
              setAdvancing(true)
              try {
                await advanceDay()
              } finally {
                setAdvancing(false)
              }
            }}
            disabled={advancing}
            className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
              advancing
                ? 'bg-gray-400 cursor-not-allowed text-white'
                : 'bg-primary-600 hover:bg-primary-700 text-white'
            }`}
          >
            {advancing ? '⏳ Advancing...' : '➡️ Next Day'}
          </button>
        </div>

      </div>
    </div>
  )
}
