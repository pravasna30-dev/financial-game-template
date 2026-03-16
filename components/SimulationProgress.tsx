'use client'

import { useState, useEffect, useRef } from 'react'
import { format } from 'date-fns'
import { motion } from 'framer-motion'
import { useGame } from '@/lib/game-context'
import ToastContainer, { Toast } from './Toast'

export default function SimulationProgress() {
  const { simulationState, initializeSimulation: initSim, advanceDay, togglePlayPause, setSpeed, portfolio, refreshData } = useGame()
  
  // Check if user has holdings for a stock symbol
  const hasHoldings = (symbol: string): boolean => {
    if (!portfolio) return false
    return portfolio.holdings.some(h => h.symbol === symbol && h.quantity > 0)
  }
  const [initializing, setInitializing] = useState(false)
  const [advancing, setAdvancing] = useState(false)
  const [toasts, setToasts] = useState<Toast[]>([])
  const [newsMuted, setNewsMuted] = useState(false)
  const [showScore, setShowScore] = useState(false)
  const [scoreShownForDate, setScoreShownForDate] = useState<string | null>(null)
  const autoPlayIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Check if simulation has ended
  useEffect(() => {
    if (!simulationState || showScore) return
    
    const currentDate = new Date(simulationState.currentDate)
    const endDate = new Date(simulationState.endDate)
    const currentDateStr = currentDate.toISOString()
    
    // Check if we've reached or passed the end date
    // Only show score once per simulation (track by currentDate)
    if (currentDate >= endDate && scoreShownForDate !== currentDateStr) {
      setShowScore(true)
      setScoreShownForDate(currentDateStr)
      // Stop auto-play if it's running
      if (simulationState.isPlaying) {
        togglePlayPause()
      }
    }
  }, [simulationState?.currentDate, simulationState?.endDate, showScore, togglePlayPause, simulationState?.isPlaying, scoreShownForDate])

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

  const isGameCompleted = (): boolean => {
    if (!simulationState) return false
    const currentDate = new Date(simulationState.currentDate)
    const endDate = new Date(simulationState.endDate)
    return currentDate >= endDate
  }

  const addToast = (news: { symbol: string; headline: string; sentiment: number }) => {
    // Don't add toasts if news is muted
    if (newsMuted) return
    
    setToasts(prev => {
      // Always keep max 3 toasts - remove oldest if at limit
      const maxToasts = 3
      const currentCount = prev.length
      
      // If already at max, remove oldest (first item)
      const trimmed = currentCount >= maxToasts ? prev.slice(1) : prev
      
      // Add new toast
      return [...trimmed, {
        id: `${Date.now()}-${Math.random()}`,
        symbol: news.symbol,
        headline: news.headline,
        sentiment: news.sentiment,
      }]
    })
  }

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }

  // Auto-remove toasts after 5 seconds
  useEffect(() => {
    if (toasts.length === 0) return

    const timers = toasts.map(toast => {
      return setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== toast.id))
      }, 5000)
    })

    return () => {
      timers.forEach(timer => clearTimeout(timer))
    }
  }, [toasts])

  // Auto-play logic
  useEffect(() => {
    if (!simulationState || !simulationState.isPlaying) {
      if (autoPlayIntervalRef.current) {
        clearInterval(autoPlayIntervalRef.current)
        autoPlayIntervalRef.current = null
      }
      return
    }

    // Calculate delay based on speed (faster speed = shorter delay)
    // Speed 1x = 2000ms, 2x = 1000ms, 3x = 667ms, 4x = 500ms, 5x = 400ms
    const delay = Math.max(200, 2000 / simulationState.speed)

    const autoAdvance = async () => {
      if (advancing) return
      setAdvancing(true)
      try {
        const newNews = await advanceDay(true) // Skip delay for auto-play
        // Only show toasts for stocks the user owns
        const relevantNews = newNews.filter(news => hasHoldings(news.symbol))
        // Batch add toasts - add all news at once to enforce limit properly
        if (relevantNews.length > 0 && !newsMuted) {
          setToasts(prev => {
            const maxToasts = 3
            // Remove oldest toasts if needed to make room
            const trimmed = prev.length >= maxToasts 
              ? prev.slice(Math.max(0, prev.length - maxToasts + relevantNews.length))
              : prev
            
            // Add all new toasts
            const newToasts = relevantNews.map(news => ({
              id: `${Date.now()}-${Math.random()}-${news.symbol}`,
              symbol: news.symbol,
              headline: news.headline,
              sentiment: news.sentiment,
            }))
            
            return [...trimmed, ...newToasts].slice(-maxToasts)
          })
        }
      } finally {
        setAdvancing(false)
      }
    }

    autoPlayIntervalRef.current = setInterval(autoAdvance, delay)

    return () => {
      if (autoPlayIntervalRef.current) {
        clearInterval(autoPlayIntervalRef.current)
        autoPlayIntervalRef.current = null
      }
    }
  }, [simulationState?.isPlaying, simulationState?.speed, advanceDay, advancing])

  if (!simulationState) {
    return (
      <div className="mb-8 flex flex-col items-center">
        <div className="relative inline-block">
          {/* Multiple wave animations emanating from the button */}
          {[
            { scale: [0.8, 1.8, 2.2], opacity: [0.7, 0.4, 0] },
            { scale: [0.9, 2.2, 2.8], opacity: [0.6, 0.3, 0] },
            { scale: [0.85, 2.5, 3.0], opacity: [0.5, 0.25, 0] },
          ].map((waveConfig, index) => (
            <motion.div
              key={index}
              className="absolute rounded-lg border-2 border-primary-400"
              initial={{
                scale: waveConfig.scale[0],
                opacity: waveConfig.opacity[0],
                x: '-50%',
                y: '-50%',
              }}
              animate={{
                scale: waveConfig.scale,
                opacity: waveConfig.opacity,
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: 'easeOut',
                delay: index * 1.5, // Stagger the waves
              }}
              style={{
                left: '50%',
                top: '50%',
                width: '200px',
                height: '48px',
                borderRadius: '8px',
              }}
            />
          ))}
          
          {/* Pulsing glow background */}
          <motion.div
            className="absolute rounded-lg"
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.5, 0.8, 0.5],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              width: '100%',
              height: '100%',
              background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.3), rgba(147, 51, 234, 0.3))',
              filter: 'blur(10px)',
              borderRadius: '8px',
            }}
          />
          
          <motion.button
            onClick={handleInitialize}
            disabled={initializing}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="relative px-8 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg z-10"
          >
            {initializing ? 'Initializing...' : '🚀 Start Simulation'}
          </motion.button>
        </div>
        {initializing && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-sm text-gray-500 dark:text-gray-400 mt-2 text-center"
          >
            Fetching historical data... This may take a minute.
          </motion.p>
        )}
      </div>
    )
  }

  return (
    <>
      <div className="mb-8 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1">
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${getProgress()}%` }}
              ></div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isGameCompleted() ? (
              /* Show Results button when game is completed */
              <button
                onClick={() => {
                  setShowScore(true)
                  if (simulationState) {
                    setScoreShownForDate(new Date(simulationState.currentDate).toISOString())
                  }
                }}
                className="px-6 py-2 rounded-lg font-medium transition-colors bg-primary-600 hover:bg-primary-700 text-white"
              >
                📊 See Results
              </button>
            ) : (
              <>
                {/* Speed control */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Speed:</span>
                  <select
                    value={simulationState.speed}
                    onChange={(e) => setSpeed(parseFloat(e.target.value))}
                    className="px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  >
                    <option value={1}>1x</option>
                    <option value={2}>2x</option>
                    <option value={3}>3x</option>
                    <option value={4}>4x</option>
                    <option value={5}>5x</option>
                  </select>
                </div>
                {/* Mute/Unmute News button */}
                <button
                  onClick={() => {
                    const newMutedState = !newsMuted
                    setNewsMuted(newMutedState)
                    // Clear all toasts when muting
                    if (newMutedState) {
                      setToasts([])
                    }
                  }}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    newsMuted
                      ? 'bg-gray-600 hover:bg-gray-700 text-white'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                  title={newsMuted ? 'Unmute news notifications' : 'Mute news notifications'}
                >
                  {newsMuted ? '🔇 Muted' : '🔔 News'}
                </button>
                {/* Play/Pause button */}
                <button
                  onClick={togglePlayPause}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    simulationState.isPlaying
                      ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
                      : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                >
                  {simulationState.isPlaying ? '⏸️ Pause' : '▶️ Play'}
                </button>
                {/* Next Day button */}
                <button
                  onClick={async () => {
                    if (advancing) return
                    setAdvancing(true)
                    try {
                  const newNews = await advanceDay()
                  // Batch add toasts - only for stocks the user owns
                  const relevantNews = newNews.filter(news => hasHoldings(news.symbol))
                  if (relevantNews.length > 0 && !newsMuted) {
                    setToasts(prev => {
                      const maxToasts = 3
                      const trimmed = prev.length >= maxToasts 
                        ? prev.slice(Math.max(0, prev.length - maxToasts + relevantNews.length))
                        : prev
                      
                      const newToasts = relevantNews.map(news => ({
                        id: `${Date.now()}-${Math.random()}-${news.symbol}`,
                        symbol: news.symbol,
                        headline: news.headline,
                        sentiment: news.sentiment,
                      }))
                      
                      return [...trimmed, ...newToasts].slice(-maxToasts)
                    })
                  }
                    } finally {
                      setAdvancing(false)
                    }
                  }}
                  disabled={advancing || simulationState.isPlaying}
                  className={`px-6 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
                    advancing || simulationState.isPlaying
                      ? 'bg-gray-400 cursor-not-allowed text-white'
                      : 'bg-primary-600 hover:bg-primary-700 text-white'
                  }`}
                >
                  {advancing ? '⏳ Advancing...' : '➡️ Next Day'}
                </button>
              </>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
          <span>{format(new Date(simulationState.currentDate), 'MMM dd, yyyy')}</span>
          <span className="text-xs">
            {format(new Date(simulationState.startDate), 'MMM dd')} - {format(new Date(simulationState.endDate), 'MMM dd, yyyy')}
          </span>
        </div>
      </div>
      {!newsMuted && <ToastContainer toasts={toasts} onRemove={removeToast} />}
      
      {/* Score Modal */}
      {showScore && portfolio && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl p-8 max-w-md w-full mx-4"
          >
            <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-4">
              🎉 Simulation Complete!
            </h2>
            <div className="text-center mb-6">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Final Score</p>
              <p className="text-5xl font-bold text-primary-600 dark:text-primary-400">
                ${portfolio.totalValue.toFixed(2)}
              </p>
            </div>
            <div className="space-y-2 mb-6 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Starting Balance:</span>
                <span className="font-medium text-gray-900 dark:text-white">$10,000.00</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Cash Balance:</span>
                <span className="font-medium text-gray-900 dark:text-white">${portfolio.balance.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Stock Value:</span>
                <span className="font-medium text-gray-900 dark:text-white">
                  ${(portfolio.totalValue - portfolio.balance).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">Profit/Loss:</span>
                <span className={`font-bold ${portfolio.totalValue >= 10000 ? 'text-green-600' : 'text-red-600'}`}>
                  {portfolio.totalValue >= 10000 ? '+' : ''}
                  ${(portfolio.totalValue - 10000).toFixed(2)} (
                  {((portfolio.totalValue - 10000) / 10000 * 100).toFixed(2)}%)
                </span>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowScore(false)
                  // Mark that we've shown the score for this date to prevent reopening
                  if (simulationState) {
                    setScoreShownForDate(new Date(simulationState.currentDate).toISOString())
                  }
                }}
                className="flex-1 px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-lg transition-colors"
              >
                Close
              </button>
              <button
                onClick={async () => {
                  // Clear auto-play interval if running
                  if (autoPlayIntervalRef.current) {
                    clearInterval(autoPlayIntervalRef.current)
                    autoPlayIntervalRef.current = null
                  }
                  
                  // Clear the game store state first (this will clear simulationState)
                  const { gameStore } = await import('@/lib/game-store')
                  gameStore.clearSimulationState()
                  
                  // Refresh data to clear UI state (this sets simulationState to null)
                  refreshData()
                  
                  // Reset all local state AFTER clearing game state
                  setShowScore(false)
                  setScoreShownForDate(null) // Reset score tracking
                  setToasts([])
                  setNewsMuted(false)
                  setAdvancing(false)
                  
                  // Wait a bit to ensure state is cleared before initializing
                  await new Promise(resolve => setTimeout(resolve, 300))
                  
                  // Initialize a new simulation
                  await handleInitialize()
                }}
                className="flex-1 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
              >
                🎮 Play Again
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  )
}
