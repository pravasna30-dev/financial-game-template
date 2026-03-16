// Cache data source types
export type CacheDataSource = 'sqlite' | 'memory'

// Stock history cache entry
export interface StockHistoryEntry {
  symbol: string
  date: string // ISO date string
  open: number
  high: number
  low: number
  close: number
  volume: number
  createdAt: string // ISO timestamp
}

// News article cache entry
export interface NewsArticleEntry {
  id?: number
  symbol: string
  date: string // ISO date string (YYYY-MM-DD)
  headline: string
  description: string
  priceChangePercent: number
  source: string // e.g., 'alpha-vantage', 'newsapi', etc.
  createdAt: string // ISO timestamp
}

// Cache service interface
export interface CacheService {
  // Stock history methods
  saveStockHistory(symbol: string, entries: Omit<StockHistoryEntry, 'createdAt'>[]): Promise<void>
  getStockHistory(symbol: string, startDate?: Date, endDate?: Date): Promise<StockHistoryEntry[]>
  hasStockHistory(symbol: string, startDate?: Date, endDate?: Date): Promise<boolean>
  clearStockHistory(symbol?: string): Promise<void>

  // News article methods
  saveNewsArticles(articles: Omit<NewsArticleEntry, 'id' | 'createdAt'>[]): Promise<void>
  getNewsArticles(symbol: string, startDate?: Date, endDate?: Date): Promise<NewsArticleEntry[]>
  getAllNewsArticles(startDate?: Date, endDate?: Date): Promise<NewsArticleEntry[]>
  hasNewsArticles(symbol: string, startDate?: Date, endDate?: Date): Promise<boolean>
  clearNewsArticles(symbol?: string): Promise<void>
}
