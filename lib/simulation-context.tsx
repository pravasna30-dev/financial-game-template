'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'

interface SimulationState {
  startDate: string
  endDate: string
  currentDate: string
  isPlaying: boolean
  speed: number
  selectedStocks: Array<{ symbol: string; name: string }>
}

interface SimulationContextType {
  state: SimulationState | null
  refresh: () => void
}

const SimulationContext = createContext<SimulationContextType>({
  state: null,
  refresh: () => {},
})

export function SimulationProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SimulationState | null>(null)

  const fetchState = async () => {
    try {
      const response = await fetch('/api/simulation/state')
      if (response.ok) {
        const data = await response.json()
        setState(data)
      } else {
        setState(null)
      }
    } catch (error) {
      console.error('Error fetching simulation state:', error)
      setState(null)
    }
  }

  useEffect(() => {
    fetchState()
    // Poll for updates every second
    const interval = setInterval(fetchState, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <SimulationContext.Provider value={{ state, refresh: fetchState }}>
      {children}
    </SimulationContext.Provider>
  )
}

export function useSimulation() {
  return useContext(SimulationContext)
}
