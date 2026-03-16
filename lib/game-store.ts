'use client'

// Client-side game state management (replaces API routes)

interface User {
  id: number
  username: string
  balance: number
}

interface Stock {
  id: number
  symbol: string
  name: string
  currentPrice: number
}

interface Portfolio {
  id: number
  user_id: number
  stock_symbol: string
  quantity: number
}

interface Transaction {
  id: number
  user_id: number
  stock_symbol: string
  type: 'buy' | 'sell'
  quantity: number
  price: number
  total: number
  created_at: Date
}

interface NewsEvent {
  id: number
  stock_symbol: string
  headline: string
  description: string
  price_change_percent: number
  created_at: Date
  scheduled_time: Date
  applied: boolean
}

interface SimulationState {
  startDate: string
  endDate: string
  currentDate: string
  isPlaying: boolean
  speed: number
  selectedStocks: Array<{ symbol: string; name: string }>
}

class GameStore {
  private user: User = {
    id: 1,
    username: 'Player1',
    balance: 10000,
  }

  private stocks: Stock[] = []
  private portfolio: Portfolio[] = []
  private transactions: Transaction[] = []
  private newsEvents: NewsEvent[] = []
  private simulationState: SimulationState | null = null

  private nextStockId = 1
  private nextPortfolioId = 1
  private nextTransactionId = 1
  private nextNewsId = 1

  // User methods
  getUser(): User {
    return { ...this.user }
  }

  updateBalance(balance: number): void {
    this.user.balance = balance
  }

  // Stock methods
  getStockBySymbol(symbol: string): Stock | undefined {
    return this.stocks.find(s => s.symbol === symbol)
  }

  getAllStocks(): Stock[] {
    return [...this.stocks]
  }

  upsertStock(symbol: string, name: string, currentPrice: number): Stock {
    const existing = this.stocks.find(s => s.symbol === symbol)
    if (existing) {
      existing.name = name
      existing.currentPrice = currentPrice
      return { ...existing }
    } else {
      const stock: Stock = {
        id: this.nextStockId++,
        symbol,
        name,
        currentPrice,
      }
      this.stocks.push(stock)
      return { ...stock }
    }
  }

  // Portfolio methods
  getPortfolio(userId: number = 1): Portfolio[] {
    return this.portfolio.filter(p => p.user_id === userId).map(p => ({ ...p }))
  }

  getPortfolioItem(userId: number, stockSymbol: string): Portfolio | undefined {
    return this.portfolio.find(p => p.user_id === userId && p.stock_symbol === stockSymbol)
  }

  updatePortfolio(userId: number, stockSymbol: string, quantity: number): void {
    const existing = this.portfolio.find(p => p.user_id === userId && p.stock_symbol === stockSymbol)
    if (existing) {
      if (quantity === 0) {
        this.portfolio = this.portfolio.filter(p => p !== existing)
      } else {
        existing.quantity = quantity
      }
    } else if (quantity > 0) {
      this.portfolio.push({
        id: this.nextPortfolioId++,
        user_id: userId,
        stock_symbol: stockSymbol,
        quantity,
      })
    }
  }

  // Transaction methods
  addTransaction(
    userId: number,
    stockSymbol: string,
    type: 'buy' | 'sell',
    quantity: number,
    price: number,
    total: number,
    date?: Date
  ): Transaction {
    const transaction: Transaction = {
      id: this.nextTransactionId++,
      user_id: userId,
      stock_symbol: stockSymbol,
      type,
      quantity,
      price,
      total,
      created_at: date || new Date(),
    }
    this.transactions.push(transaction)
    return { ...transaction }
  }

  getTransactions(userId: number = 1): Transaction[] {
    return this.transactions.filter(t => t.user_id === userId).map(t => ({ ...t }))
  }

  // News methods
  addNewsEvent(
    stockSymbol: string,
    headline: string,
    description: string,
    priceChangePercent: number,
    scheduledTime: Date
  ): NewsEvent {
    const news: NewsEvent = {
      id: this.nextNewsId++,
      stock_symbol: stockSymbol,
      headline,
      description,
      price_change_percent: priceChangePercent,
      created_at: new Date(),
      scheduled_time: scheduledTime,
      applied: false,
    }
    this.newsEvents.push(news)
    return { ...news }
  }

  getNewsEvents(limit?: number): NewsEvent[] {
    const sorted = [...this.newsEvents].sort((a, b) => b.created_at.getTime() - a.created_at.getTime())
    return (limit ? sorted.slice(0, limit) : sorted).map(n => ({ ...n }))
  }

  markNewsApplied(newsId: number): void {
    const news = this.newsEvents.find(n => n.id === newsId)
    if (news) {
      news.applied = true
    }
  }

  deleteOldNews(olderThan: Date): void {
    this.newsEvents = this.newsEvents.filter(n => n.created_at > olderThan)
  }

  // Simulation state methods
  getSimulationState(): SimulationState | null {
    return this.simulationState ? { ...this.simulationState } : null
  }

  setSimulationState(state: SimulationState): void {
    this.simulationState = { ...state }
  }

  updateSimulationState(updates: Partial<SimulationState>): void {
    if (this.simulationState) {
      this.simulationState = { ...this.simulationState, ...updates }
    }
  }

  clearSimulationState(): void {
    this.simulationState = null
    this.stocks = []
    this.portfolio = []
    this.transactions = []
    this.newsEvents = []
    this.user.balance = 10000
    this.nextStockId = 1
    this.nextPortfolioId = 1
    this.nextTransactionId = 1
    this.nextNewsId = 1
  }
}

// Singleton instance
export const gameStore = new GameStore()
