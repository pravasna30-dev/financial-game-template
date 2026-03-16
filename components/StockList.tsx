'use client'

import { useState } from 'react'
import { useGame } from '@/lib/game-context'
import StockChartMini from './StockChartMini'

interface Stock {
  id: number
  symbol: string
  name: string
  currentPrice: number
  change24h?: number
}

/**
 * TODO: Implement the trading functionality in StockList component
 * 
 * This component displays a list of stocks and allows users to buy/sell them.
 * You need to implement the handleTrade function to:
 * 1. Validate the trade (selected stock, quantity, action)
 * 2. Call the /api/trade endpoint with the trade data
 * 3. Handle the response (success or error)
 * 4. Update the UI with feedback
 * 5. Refresh the game data after a successful trade
 * 
 * Hints:
 * - Use fetch() to call the API endpoint
 * - The endpoint expects: { symbol, action: 'buy' | 'sell', quantity }
 * - Use useGame() hook to get executeTrade function or refreshData
 * - Show success/error messages using the message state
 * - Clear the form after successful trade
 */
export default function StockList() {
  const { stocks, executeTrade, portfolio } = useGame()
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null)
  const [quantity, setQuantity] = useState('')
  const [action, setAction] = useState<'buy' | 'sell'>('buy')
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  // Get holdings count for each stock
  const getHoldingsCount = (symbol: string): number => {
    if (!portfolio) return 0
    const holding = portfolio.holdings.find(h => h.symbol === symbol)
    return holding?.quantity || 0
  }

  /**
   * TODO: Implement handleTrade function
   * 
   * This function should:
   * 1. Validate inputs (selectedStock, quantity > 0)
   * 2. Call /api/trade endpoint with POST request
   * 3. Handle response:
   *    - On success: show success message, clear form, refresh data
   *    - On error: show error message
   * 4. Use the executeTrade function from useGame() hook if available,
   *    OR implement fetch() call directly
   */
  const handleTrade = async () => {
    // TODO: Validate inputs
    // if (!selectedStock || !quantity || parseInt(quantity) <= 0) {
    //   setMessage({ type: 'error', text: 'Please select a stock and enter a valid quantity' })
    //   return
    // }

    // TODO: Option 1 - Use executeTrade from useGame hook (if available)
    // const result = executeTrade(selectedStock.symbol, action, parseInt(quantity))
    // if (result.success) {
    //   setMessage({ type: 'success', text: result.message })
    //   setQuantity('')
    //   setSelectedStock(null)
    //   setTimeout(() => setMessage(null), 3000)
    // } else {
    //   setMessage({ type: 'error', text: result.message })
    // }

    // TODO: Option 2 - Call API directly with fetch()
    // try {
    //   const response = await fetch('/api/trade', {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify({
    //       symbol: selectedStock.symbol,
    //       action: action,
    //       quantity: parseInt(quantity),
    //     }),
    //   })
    //   
    //   const data = await response.json()
    //   
    //   if (response.ok) {
    //     setMessage({ type: 'success', text: data.message })
    //     setQuantity('')
    //     setSelectedStock(null)
    //     setTimeout(() => setMessage(null), 3000)
    //     // TODO: Refresh game data here
    //   } else {
    //     setMessage({ type: 'error', text: data.error || 'Trade failed' })
    //   }
    // } catch (error) {
    //   setMessage({ type: 'error', text: 'Failed to execute trade' })
    // }

    // Placeholder - remove this when implementing
    setMessage({ type: 'error', text: 'Trade functionality not implemented yet' })
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
        Available Stocks
      </h2>

      {message && (
        <div
          className={`mb-4 p-4 rounded-lg ${
            message.type === 'success'
              ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
              : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
          }`}
        >
          {message.text}
        </div>
      )}

      {stocks.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500 dark:text-gray-400 mb-2">
            No stocks available. Please start a simulation first.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {stocks.map((stock) => (
          <div
            key={stock.symbol}
            onClick={() => setSelectedStock(stock)}
            className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
              selectedStock?.symbol === stock.symbol
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                : 'border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-600'
            }`}
          >
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                  {stock.symbol}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {stock.name}
                </p>
                {getHoldingsCount(stock.symbol) > 0 && (
                  <p className="text-xs text-primary-600 dark:text-primary-400 font-medium mt-1">
                    {getHoldingsCount(stock.symbol)} shares owned
                  </p>
                )}
              </div>
            </div>
            <div className="mt-2 mb-3">
              <p className="text-xl font-semibold text-gray-900 dark:text-white">
                ${stock.currentPrice.toFixed(2)}
              </p>
              {stock.change24h !== undefined && (
                <p
                  className={`text-sm ${
                    stock.change24h >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {stock.change24h >= 0 ? '+' : ''}
                  {stock.change24h.toFixed(2)}%
                </p>
              )}
            </div>
            <div className="mt-3 -mx-4 -mb-4">
              <StockChartMini symbol={stock.symbol} name={stock.name} />
            </div>
          </div>
        ))}
        </div>
      )}

      {selectedStock && (
        <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Trade {selectedStock.symbol}
          </h3>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex gap-2">
              <button
                onClick={() => setAction('buy')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  action === 'buy'
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300'
                }`}
              >
                Buy
              </button>
              <button
                onClick={() => setAction('sell')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  action === 'sell'
                    ? 'bg-red-600 text-white'
                    : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300'
                }`}
              >
                Sell
              </button>
            </div>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Quantity"
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <button
              onClick={handleTrade}
              className={`px-6 py-2 rounded-lg font-medium text-white ${
                action === 'buy'
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-red-600 hover:bg-red-700'
              } transition-colors`}
            >
              {action === 'buy' ? 'Buy' : 'Sell'} {quantity || '0'} shares
            </button>
          </div>
          {quantity && parseInt(quantity) > 0 && (
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Total: ${(parseInt(quantity) * selectedStock.currentPrice).toFixed(2)}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
