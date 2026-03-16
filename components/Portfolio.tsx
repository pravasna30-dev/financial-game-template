'use client'

import { useState } from 'react'
import { useGame } from '@/lib/game-context'

export default function Portfolio() {
  const { portfolio } = useGame()
  const [holdingsExpanded, setHoldingsExpanded] = useState(true)

  const displayPortfolio = portfolio

  if (!displayPortfolio) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <p className="text-gray-500 dark:text-gray-400">Loading portfolio...</p>
      </div>
    )
  }

  // Calculate profit/loss
  const profit = displayPortfolio.totalValue - 10000
  const profitPercent = ((profit / 10000) * 100).toFixed(2)

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
        Portfolio
      </h2>

      <div className="space-y-4">
        <div>
          <p className="text-sm text-gray-600 dark:text-gray-400">Cash Balance</p>
          <p className="text-2xl font-semibold text-gray-900 dark:text-white">
            ${displayPortfolio.balance.toFixed(2)}
          </p>
        </div>

        <div>
          <p className="text-sm text-gray-600 dark:text-gray-400">Total Portfolio Value</p>
          <p className="text-2xl font-semibold text-gray-900 dark:text-white">
            ${displayPortfolio.totalValue.toFixed(2)}
          </p>
        </div>

        <div>
          <p className="text-sm text-gray-600 dark:text-gray-400">Profit/Loss</p>
          <p className={`text-xl font-semibold ${profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {profit >= 0 ? '+' : ''}${profit.toFixed(2)} ({profitPercent}%)
          </p>
        </div>

        <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setHoldingsExpanded(!holdingsExpanded)}
            className="flex items-center justify-between w-full text-left mb-3"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Holdings {displayPortfolio.holdings.length > 0 && `(${displayPortfolio.holdings.length})`}
            </h3>
            <svg
              className={`w-5 h-5 text-gray-500 dark:text-gray-400 transition-transform ${
                holdingsExpanded ? 'rotate-180' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {holdingsExpanded && (
            <>
              {displayPortfolio.holdings.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  No holdings yet. Start trading!
                </p>
              ) : (
                <div className="space-y-2">
                  {displayPortfolio.holdings.map((holding) => (
                    <div
                      key={holding.symbol}
                      className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-700 rounded"
                    >
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {holding.symbol} <span className="text-sm text-gray-500 dark:text-gray-400">({holding.quantity} shares)</span>
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          ${holding.currentPrice.toFixed(2)} per share
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-gray-900 dark:text-white">
                          ${holding.value.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
