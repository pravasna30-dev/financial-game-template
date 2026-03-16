'use client'

import Portfolio from '@/components/Portfolio'
import PortfolioChart from '@/components/PortfolioChart'
import StockList from '@/components/StockList'
import NewsFeed from '@/components/NewsFeed'
import SimulationProgress from '@/components/SimulationProgress'
import TypewriterText from '@/components/TypewriterText'
import { GameProvider, useGame } from '@/lib/game-context'

function HomeContent() {
  const { simulationState } = useGame()
  
  const isGameCompleted = (): boolean => {
    if (!simulationState) return false
    const currentDate = new Date(simulationState.currentDate)
    const endDate = new Date(simulationState.endDate)
    return currentDate >= endDate
  }

  return (
    <main className="min-h-screen p-8 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-7xl mx-auto">
        {!simulationState ? (
          <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
            <div className="text-center">
              <TypewriterText
                text="Tradey"
                speed={150}
                className="text-4xl font-bold text-gray-900 dark:text-white mb-8"
              />
              <SimulationProgress />
            </div>
          </div>
        ) : (
          <>
            <header className="mb-6">
              <TypewriterText
                text="Tradey"
                speed={150}
                className="text-4xl font-bold text-gray-900 dark:text-white mb-4"
              />
              <SimulationProgress />
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <Portfolio />
              <PortfolioChart />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              <div className={isGameCompleted() ? "lg:col-span-3" : "lg:col-span-2"}>
                <StockList />
              </div>
              {!isGameCompleted() && (
                <div className="lg:col-span-1">
                  <NewsFeed />
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <footer className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto">
          <p className="text-center text-sm text-gray-600 dark:text-gray-400">
            IP co-owned by{' '}
            <a href="https://puertaabierta.io" className="text-primary-600 dark:text-primary-400 hover:underline" target="_blank" rel="noopener noreferrer">
              PuertaAbierta
            </a>
            {' '}and{' '}
            <a href="https://itsallcode.com" className="text-primary-600 dark:text-primary-400 hover:underline" target="_blank" rel="noopener noreferrer">
              ItsAllCode
            </a>
            {' '}•{' '}
            <a href="https://bluerobins.com" className="text-primary-600 dark:text-primary-400 hover:underline" target="_blank" rel="noopener noreferrer">
              blueRobins
            </a>
            {' '}allowed usage
          </p>
        </div>
      </footer>
    </main>
  )
}

export default function Home() {
  return (
    <GameProvider>
      <HomeContent />
    </GameProvider>
  )
}

