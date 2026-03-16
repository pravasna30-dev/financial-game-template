'use client'

import StockChart from './StockChart'
import { useGame } from '@/lib/game-context'

export default function StockCharts() {
  const { simulationState } = useGame()

  if (!simulationState || simulationState.selectedStocks.length === 0) {
    return null
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
        📈 Stock Price Charts
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {simulationState.selectedStocks.map((stock) => (
          <StockChart key={stock.symbol} symbol={stock.symbol} name={stock.name} />
        ))}
      </div>
    </div>
  )
}
