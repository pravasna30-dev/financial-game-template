// In-memory store to replace SQLite

interface User {
  id: number
  username: string
  balance: number
  created_at: Date
}

interface Stock {
  id: number
  symbol: string
  name: string
  current_price: number
  updated_at: Date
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
  start_date: string
  end_date: string
  current_date: string
  is_playing: boolean
  speed: number
  selected_stocks: Array<{ symbol: string; name: string }>
  updated_at: Date
}

class Store {
  private users: User[] = []
  private stocks: Stock[] = []
  private portfolio: Portfolio[] = []
  private transactions: Transaction[] = []
  private newsEvents: NewsEvent[] = []
  private simulationState: SimulationState | null = null
  private nextUserId = 1
  private nextStockId = 1
  private nextPortfolioId = 1
  private nextTransactionId = 1
  private nextNewsId = 1

  constructor() {
    // Initialize default user
    this.users.push({
      id: this.nextUserId++,
      username: 'Player1',
      balance: 10000.00,
      created_at: new Date(),
    })
  }

  // User methods
  getUser(userId: number = 1): User | undefined {
    return this.users.find(u => u.id === userId)
  }

  updateUserBalance(userId: number, balance: number): void {
    const user = this.users.find(u => u.id === userId)
    if (user) {
      user.balance = balance
    }
  }

  // Stock methods
  getStockBySymbol(symbol: string): Stock | undefined {
    return this.stocks.find(s => s.symbol === symbol)
  }

  getAllStocks(): Stock[] {
    return this.stocks
  }

  upsertStock(symbol: string, name: string, current_price: number): Stock {
    const existing = this.stocks.find(s => s.symbol === symbol)
    if (existing) {
      existing.name = name
      existing.current_price = current_price
      existing.updated_at = new Date()
      return existing
    } else {
      const stock: Stock = {
        id: this.nextStockId++,
        symbol,
        name,
        current_price,
        updated_at: new Date(),
      }
      this.stocks.push(stock)
      return stock
    }
  }

  // Portfolio methods
  getPortfolio(userId: number = 1): Portfolio[] {
    return this.portfolio.filter(p => p.user_id === userId)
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
    total: number
  ): Transaction {
    const transaction: Transaction = {
      id: this.nextTransactionId++,
      user_id: userId,
      stock_symbol: stockSymbol,
      type,
      quantity,
      price,
      total,
      created_at: new Date(),
    }
    this.transactions.push(transaction)
    return transaction
  }

  getTransactions(userId: number = 1): Transaction[] {
    return this.transactions.filter(t => t.user_id === userId)
  }

  // News methods
  addNewsEvent(
    stockSymbol: string,
    headline: string,
    description: string,
    price_change_percent: number,
    scheduled_time: Date
  ): NewsEvent {
    const news: NewsEvent = {
      id: this.nextNewsId++,
      stock_symbol: stockSymbol,
      headline,
      description,
      price_change_percent,
      created_at: new Date(),
      scheduled_time,
      applied: false,
    }
    this.newsEvents.push(news)
    return news
  }

  getNewsEvents(limit?: number): NewsEvent[] {
    const sorted = [...this.newsEvents].sort((a, b) => b.created_at.getTime() - a.created_at.getTime())
    return limit ? sorted.slice(0, limit) : sorted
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
    return this.simulationState
  }

  setSimulationState(state: SimulationState): void {
    this.simulationState = { ...state, updated_at: new Date() }
  }

  updateSimulationState(updates: Partial<SimulationState>): void {
    if (this.simulationState) {
      this.simulationState = { ...this.simulationState, ...updates, updated_at: new Date() }
    }
  }

  clearSimulationState(): void {
    this.simulationState = null
  }
}

// Singleton instance
const store = new Store()

export default store
