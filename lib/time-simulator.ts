import { HistoricalPrice } from './alpha-vantage'

export interface TimeSimulationState {
  currentDate: Date
  startDate: Date
  endDate: Date
  isPlaying: boolean
  speed: number // Days per second
  historicalData: Record<string, HistoricalPrice[]> // symbol -> price history
}

export class TimeSimulator {
  private state: TimeSimulationState
  private intervalId: NodeJS.Timeout | null = null
  private onTickCallback?: (date: Date) => void

  constructor(
    startDate: Date,
    endDate: Date,
    historicalData: Record<string, HistoricalPrice[]>
  ) {
    this.state = {
      currentDate: new Date(startDate),
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      isPlaying: false,
      speed: 1, // 1 day per second by default
      historicalData,
    }
  }

  /**
   * Get current price for a stock at the current simulation date
   */
  getCurrentPrice(symbol: string): number | null {
    const prices = this.state.historicalData[symbol]
    if (!prices || prices.length === 0) return null

    // Find the price closest to current date (or before)
    const currentDate = this.state.currentDate
    let closestPrice = prices[0]

    for (const price of prices) {
      if (price.date <= currentDate) {
        closestPrice = price
      } else {
        break
      }
    }

    return closestPrice.close
  }

  /**
   * Get price change percentage for a stock
   */
  getPriceChange(symbol: string, days: number = 1): number {
    const prices = this.state.historicalData[symbol]
    if (!prices || prices.length === 0) return 0

    const currentPrice = this.getCurrentPrice(symbol)
    if (!currentPrice) return 0

    // Find price N days ago
    const targetDate = new Date(this.state.currentDate)
    targetDate.setDate(targetDate.getDate() - days)

    let previousPrice = prices[0]
    for (const price of prices) {
      if (price.date <= targetDate) {
        previousPrice = price
      } else {
        break
      }
    }

    if (previousPrice.close === 0) return 0
    return ((currentPrice - previousPrice.close) / previousPrice.close) * 100
  }

  /**
   * Get all stocks with their current prices
   */
  getAllCurrentPrices(): Array<{ symbol: string; price: number; change24h: number }> {
    const symbols = Object.keys(this.state.historicalData)
    return symbols.map((symbol) => ({
      symbol,
      price: this.getCurrentPrice(symbol) || 0,
      change24h: this.getPriceChange(symbol, 1),
    }))
  }

  /**
   * Start the simulation
   */
  start(onTick?: (date: Date) => void) {
    if (this.state.isPlaying) return

    this.onTickCallback = onTick
    this.state.isPlaying = true

    const tick = () => {
      // Advance by speed days
      const newDate = new Date(this.state.currentDate)
      newDate.setDate(newDate.getDate() + this.state.speed)

      if (newDate > this.state.endDate) {
        this.pause()
        return
      }

      this.state.currentDate = newDate
      this.onTickCallback?.(this.state.currentDate)
    }

    // Run every second
    this.intervalId = setInterval(tick, 1000)
  }

  /**
   * Pause the simulation
   */
  pause() {
    this.state.isPlaying = false
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
  }

  /**
   * Set simulation speed
   */
  setSpeed(daysPerSecond: number) {
    this.state.speed = Math.max(0.1, Math.min(30, daysPerSecond)) // Clamp between 0.1 and 30
  }

  /**
   * Jump to a specific date
   */
  jumpToDate(date: Date) {
    if (date >= this.state.startDate && date <= this.state.endDate) {
      this.state.currentDate = new Date(date)
      this.onTickCallback?.(this.state.currentDate)
    }
  }

  /**
   * Get current state
   */
  getState(): TimeSimulationState {
    return { ...this.state }
  }

  /**
   * Get progress percentage (0-100)
   */
  getProgress(): number {
    const total = this.state.endDate.getTime() - this.state.startDate.getTime()
    const current = this.state.currentDate.getTime() - this.state.startDate.getTime()
    return Math.min(100, Math.max(0, (current / total) * 100))
  }

  /**
   * Cleanup
   */
  destroy() {
    this.pause()
  }
}
