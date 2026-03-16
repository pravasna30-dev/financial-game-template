import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'
import { CacheService, StockHistoryEntry, NewsArticleEntry } from './types'

export class SqliteCacheService implements CacheService {
  private db: Database.Database
  private dbPath: string

  constructor(dbPath?: string) {
    // Default to data/cache.db in project root
    this.dbPath = dbPath || path.join(process.cwd(), 'data', 'cache.db')
    
    // Ensure data directory exists
    try {
      const dataDir = path.dirname(this.dbPath)
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true })
      }
    } catch (error) {
      console.warn(`[sqlite-cache] Could not create data directory: ${error}`)
    }

    this.db = new Database(this.dbPath)
    this.initializeSchema()
  }

  private initializeSchema() {
    // Stock history table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS stock_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        symbol TEXT NOT NULL,
        date TEXT NOT NULL,
        open REAL NOT NULL,
        high REAL NOT NULL,
        low REAL NOT NULL,
        close REAL NOT NULL,
        volume INTEGER NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(symbol, date)
      )
    `)

    // News articles table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS news_articles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        symbol TEXT NOT NULL,
        date TEXT NOT NULL,
        headline TEXT NOT NULL,
        description TEXT NOT NULL,
        price_change_percent REAL NOT NULL,
        source TEXT NOT NULL DEFAULT 'alpha-vantage',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Create indexes for better query performance
    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_stock_history_symbol_date ON stock_history(symbol, date);
      CREATE INDEX IF NOT EXISTS idx_news_articles_symbol_date ON news_articles(symbol, date);
      CREATE INDEX IF NOT EXISTS idx_news_articles_date ON news_articles(date);
    `)
  }

  // Stock history methods
  async saveStockHistory(symbol: string, entries: Omit<StockHistoryEntry, 'createdAt'>[]): Promise<void> {
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO stock_history (symbol, date, open, high, low, close, volume, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
    `)

    const insertMany = this.db.transaction((entries: Omit<StockHistoryEntry, 'createdAt'>[]) => {
      for (const entry of entries) {
        stmt.run(
          symbol,
          entry.date,
          entry.open,
          entry.high,
          entry.low,
          entry.close,
          entry.volume
        )
      }
    })

    insertMany(entries)
    console.log(`[sqlite-cache] Saved ${entries.length} stock history entries for ${symbol}`)
  }

  async getStockHistory(symbol: string, startDate?: Date, endDate?: Date): Promise<StockHistoryEntry[]> {
    let query = `SELECT * FROM stock_history WHERE symbol = ?`
    const params: any[] = [symbol]

    if (startDate) {
      query += ` AND date >= ?`
      params.push(startDate.toISOString().split('T')[0])
    }

    if (endDate) {
      query += ` AND date <= ?`
      params.push(endDate.toISOString().split('T')[0])
    }

    query += ` ORDER BY date ASC`

    const rows = this.db.prepare(query).all(...params) as any[]
    
    return rows.map(row => ({
      symbol: row.symbol,
      date: row.date,
      open: row.open,
      high: row.high,
      low: row.low,
      close: row.close,
      volume: row.volume,
      createdAt: row.created_at,
    }))
  }

  async hasStockHistory(symbol: string, startDate?: Date, endDate?: Date): Promise<boolean> {
    let query = `SELECT COUNT(*) as count FROM stock_history WHERE symbol = ?`
    const params: any[] = [symbol]

    if (startDate) {
      query += ` AND date >= ?`
      params.push(startDate.toISOString().split('T')[0])
    }

    if (endDate) {
      query += ` AND date <= ?`
      params.push(endDate.toISOString().split('T')[0])
    }

    const result = this.db.prepare(query).get(...params) as { count: number }
    return result.count > 0
  }

  async clearStockHistory(symbol?: string): Promise<void> {
    if (symbol) {
      this.db.prepare(`DELETE FROM stock_history WHERE symbol = ?`).run(symbol)
      console.log(`[sqlite-cache] Cleared stock history for ${symbol}`)
    } else {
      this.db.prepare(`DELETE FROM stock_history`).run()
      console.log(`[sqlite-cache] Cleared all stock history`)
    }
  }

  // News article methods
  async saveNewsArticles(articles: Omit<NewsArticleEntry, 'id' | 'createdAt'>[]): Promise<void> {
    const stmt = this.db.prepare(`
      INSERT INTO news_articles (symbol, date, headline, description, price_change_percent, source, created_at)
      VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
    `)

    const insertMany = this.db.transaction((articles: Omit<NewsArticleEntry, 'id' | 'createdAt'>[]) => {
      for (const article of articles) {
        stmt.run(
          article.symbol,
          article.date,
          article.headline,
          article.description,
          article.priceChangePercent,
          article.source
        )
      }
    })

    insertMany(articles)
    console.log(`[sqlite-cache] Saved ${articles.length} news articles`)
  }

  async getNewsArticles(symbol: string, startDate?: Date, endDate?: Date): Promise<NewsArticleEntry[]> {
    let query = `SELECT * FROM news_articles WHERE symbol = ?`
    const params: any[] = [symbol]

    if (startDate) {
      query += ` AND date >= ?`
      params.push(startDate.toISOString().split('T')[0])
    }

    if (endDate) {
      query += ` AND date <= ?`
      params.push(endDate.toISOString().split('T')[0])
    }

    query += ` ORDER BY date ASC`

    const rows = this.db.prepare(query).all(...params) as any[]
    
    return rows.map(row => ({
      id: row.id,
      symbol: row.symbol,
      date: row.date,
      headline: row.headline,
      description: row.description,
      priceChangePercent: row.price_change_percent,
      source: row.source,
      createdAt: row.created_at,
    }))
  }

  async getAllNewsArticles(startDate?: Date, endDate?: Date): Promise<NewsArticleEntry[]> {
    let query = `SELECT * FROM news_articles WHERE 1=1`
    const params: any[] = []

    if (startDate) {
      query += ` AND date >= ?`
      params.push(startDate.toISOString().split('T')[0])
    }

    if (endDate) {
      query += ` AND date <= ?`
      params.push(endDate.toISOString().split('T')[0])
    }

    query += ` ORDER BY date ASC`

    const rows = this.db.prepare(query).all(...params) as any[]
    
    return rows.map(row => ({
      id: row.id,
      symbol: row.symbol,
      date: row.date,
      headline: row.headline,
      description: row.description,
      priceChangePercent: row.price_change_percent,
      source: row.source,
      createdAt: row.created_at,
    }))
  }

  async hasNewsArticles(symbol: string, startDate?: Date, endDate?: Date): Promise<boolean> {
    let query = `SELECT COUNT(*) as count FROM news_articles WHERE symbol = ?`
    const params: any[] = [symbol]

    if (startDate) {
      query += ` AND date >= ?`
      params.push(startDate.toISOString().split('T')[0])
    }

    if (endDate) {
      query += ` AND date <= ?`
      params.push(endDate.toISOString().split('T')[0])
    }

    const result = this.db.prepare(query).get(...params) as { count: number }
    return result.count > 0
  }

  async clearNewsArticles(symbol?: string): Promise<void> {
    if (symbol) {
      this.db.prepare(`DELETE FROM news_articles WHERE symbol = ?`).run(symbol)
      console.log(`[sqlite-cache] Cleared news articles for ${symbol}`)
    } else {
      this.db.prepare(`DELETE FROM news_articles`).run()
      console.log(`[sqlite-cache] Cleared all news articles`)
    }
  }

  close() {
    this.db.close()
  }
}
