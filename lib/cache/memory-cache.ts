import { CacheService, StockHistoryEntry, NewsArticleEntry } from './types'

export class MemoryCacheService implements CacheService {
  private stockHistory: Map<string, StockHistoryEntry[]> = new Map()
  private newsArticles: NewsArticleEntry[] = []

  // Stock history methods
  async saveStockHistory(symbol: string, entries: Omit<StockHistoryEntry, 'createdAt'>[]): Promise<void> {
    const now = new Date().toISOString()
    const entriesWithTimestamp = entries.map(entry => ({
      ...entry,
      createdAt: now,
    }))
    
    const existing = this.stockHistory.get(symbol) || []
    const merged = [...existing, ...entriesWithTimestamp]
      .filter((entry, index, self) => 
        index === self.findIndex(e => e.symbol === entry.symbol && e.date === entry.date)
      )
      .sort((a, b) => a.date.localeCompare(b.date))
    
    this.stockHistory.set(symbol, merged)
    console.log(`[memory-cache] Saved ${entries.length} stock history entries for ${symbol}`)
  }

  async getStockHistory(symbol: string, startDate?: Date, endDate?: Date): Promise<StockHistoryEntry[]> {
    const entries = this.stockHistory.get(symbol) || []
    
    return entries.filter(entry => {
      const entryDate = new Date(entry.date)
      if (startDate && entryDate < startDate) return false
      if (endDate && entryDate > endDate) return false
      return true
    })
  }

  async hasStockHistory(symbol: string, startDate?: Date, endDate?: Date): Promise<boolean> {
    const entries = await this.getStockHistory(symbol, startDate, endDate)
    return entries.length > 0
  }

  async clearStockHistory(symbol?: string): Promise<void> {
    if (symbol) {
      this.stockHistory.delete(symbol)
      console.log(`[memory-cache] Cleared stock history for ${symbol}`)
    } else {
      this.stockHistory.clear()
      console.log(`[memory-cache] Cleared all stock history`)
    }
  }

  // News article methods
  async saveNewsArticles(articles: Omit<NewsArticleEntry, 'id' | 'createdAt'>[]): Promise<void> {
    const now = new Date().toISOString()
    let nextId = Math.max(0, ...this.newsArticles.map(a => a.id || 0)) + 1
    
    const articlesWithIds = articles.map(article => ({
      ...article,
      id: nextId++,
      createdAt: now,
    }))
    
    this.newsArticles.push(...articlesWithIds)
    console.log(`[memory-cache] Saved ${articles.length} news articles`)
  }

  async getNewsArticles(symbol: string, startDate?: Date, endDate?: Date): Promise<NewsArticleEntry[]> {
    return this.newsArticles.filter(article => {
      if (article.symbol !== symbol) return false
      const articleDate = new Date(article.date)
      if (startDate && articleDate < startDate) return false
      if (endDate && articleDate > endDate) return false
      return true
    })
  }

  async getAllNewsArticles(startDate?: Date, endDate?: Date): Promise<NewsArticleEntry[]> {
    return this.newsArticles.filter(article => {
      const articleDate = new Date(article.date)
      if (startDate && articleDate < startDate) return false
      if (endDate && articleDate > endDate) return false
      return true
    })
  }

  async hasNewsArticles(symbol: string, startDate?: Date, endDate?: Date): Promise<boolean> {
    const articles = await this.getNewsArticles(symbol, startDate, endDate)
    return articles.length > 0
  }

  async clearNewsArticles(symbol?: string): Promise<void> {
    if (symbol) {
      this.newsArticles = this.newsArticles.filter(a => a.symbol !== symbol)
      console.log(`[memory-cache] Cleared news articles for ${symbol}`)
    } else {
      this.newsArticles = []
      console.log(`[memory-cache] Cleared all news articles`)
    }
  }
}
