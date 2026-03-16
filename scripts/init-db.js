const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(process.cwd(), 'data', 'game.db');
const dbDir = path.dirname(dbPath);

// Ensure data directory exists
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize database schema
function initDatabase() {
  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      balance REAL NOT NULL DEFAULT 10000.00,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Stocks table
  db.exec(`
    CREATE TABLE IF NOT EXISTS stocks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      symbol TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      current_price REAL NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Portfolio table (user holdings)
  db.exec(`
    CREATE TABLE IF NOT EXISTS portfolio (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      stock_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (stock_id) REFERENCES stocks(id),
      UNIQUE(user_id, stock_id)
    )
  `);

  // Transactions table
  db.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      stock_id INTEGER NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('buy', 'sell')),
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      total REAL NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (stock_id) REFERENCES stocks(id)
    )
  `);

  // Price history table for charts
  db.exec(`
    CREATE TABLE IF NOT EXISTS price_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      stock_id INTEGER NOT NULL,
      price REAL NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (stock_id) REFERENCES stocks(id)
    )
  `);

  // News events table for market-moving news
  db.exec(`
    CREATE TABLE IF NOT EXISTS news_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      stock_id INTEGER NOT NULL,
      headline TEXT NOT NULL,
      description TEXT NOT NULL,
      price_change_percent REAL NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      scheduled_time DATETIME NOT NULL,
      applied BOOLEAN DEFAULT 0,
      FOREIGN KEY (stock_id) REFERENCES stocks(id)
    )
  `);

  // Initialize default user if none exists
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get();
  if (userCount.count === 0) {
    db.prepare('INSERT INTO users (username, balance) VALUES (?, ?)').run('Player1', 10000.00);
    console.log('Created default user: Player1');
  }

  // Initialize sample stocks if none exist
  const stockCount = db.prepare('SELECT COUNT(*) as count FROM stocks').get();
  if (stockCount.count === 0) {
    const stocks = [
      { symbol: 'AAPL', name: 'Apple Inc.', price: 175.50 },
      { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 142.30 },
      { symbol: 'MSFT', name: 'Microsoft Corporation', price: 378.90 },
      { symbol: 'AMZN', name: 'Amazon.com Inc.', price: 151.20 },
      { symbol: 'TSLA', name: 'Tesla Inc.', price: 248.50 },
    ];

    const insertStock = db.prepare('INSERT INTO stocks (symbol, name, current_price) VALUES (?, ?, ?)');
    const insertHistory = db.prepare('INSERT INTO price_history (stock_id, price) VALUES (?, ?)');
    
    for (const stock of stocks) {
      const result = insertStock.run(stock.symbol, stock.name, stock.price);
      insertHistory.run(result.lastInsertRowid, stock.price);
    }
    console.log(`Initialized ${stocks.length} stocks`);
  }

  console.log('Database initialized successfully!');
}

initDatabase();
db.close();

