// Historical news events with actual dates and price impacts
// These are real events that affected stock prices

export interface HistoricalNewsEvent {
  symbol: string
  date: string // YYYY-MM-DD format
  headline: string
  description: string
  actualPriceChangePercent: number // Actual historical price change
}

// Real historical news events for major stocks
export const HISTORICAL_NEWS_EVENTS: HistoricalNewsEvent[] = [
  // Apple Events
  {
    symbol: 'AAPL',
    date: '2010-06-07',
    headline: 'Apple unveils iPhone 4',
    description: 'Steve Jobs introduces the iPhone 4 with Retina display at WWDC 2010. Revolutionary design and features.',
    actualPriceChangePercent: 2.1,
  },
  {
    symbol: 'AAPL',
    date: '2011-10-05',
    headline: 'Steve Jobs passes away',
    description: 'Apple co-founder and visionary Steve Jobs dies at age 56. Stock drops on concerns about future innovation.',
    actualPriceChangePercent: -0.2,
  },
  {
    symbol: 'AAPL',
    date: '2012-09-12',
    headline: 'iPhone 5 launches with larger screen',
    description: 'Apple releases iPhone 5 with 4-inch display and LTE support. Breaks pre-order records.',
    actualPriceChangePercent: 1.2,
  },
  {
    symbol: 'AAPL',
    date: '2014-09-09',
    headline: 'Apple Watch and iPhone 6 Plus announced',
    description: 'Apple enters wearables market and introduces larger iPhone models. Stock surges on expansion into new categories.',
    actualPriceChangePercent: 0.8,
  },
  {
    symbol: 'AAPL',
    date: '2015-07-21',
    headline: 'Apple reports record quarterly earnings',
    description: 'Q3 2015 earnings beat expectations with $49.6B revenue. iPhone sales exceed 47 million units.',
    actualPriceChangePercent: 2.6,
  },
  {
    symbol: 'AAPL',
    date: '2016-01-26',
    headline: 'Apple reports first revenue decline in 13 years',
    description: 'Q1 2016 revenue falls year-over-year. iPhone sales slow in China. Stock drops significantly.',
    actualPriceChangePercent: -6.6,
  },
  
  // Tesla Events
  {
    symbol: 'TSLA',
    date: '2010-06-29',
    headline: 'Tesla Motors IPO',
    description: 'Tesla goes public at $17 per share. First American car company IPO since Ford in 1956.',
    actualPriceChangePercent: 40.5,
  },
  {
    symbol: 'TSLA',
    date: '2012-06-22',
    headline: 'Tesla Model S deliveries begin',
    description: 'First Model S sedans delivered to customers. Receives Motor Trend Car of the Year award.',
    actualPriceChangePercent: 10.0,
  },
  {
    symbol: 'TSLA',
    date: '2013-05-08',
    headline: 'Tesla reports first quarterly profit',
    description: 'Q1 2013 marks first profitable quarter in company history. Model S production ramps up.',
    actualPriceChangePercent: 24.4,
  },
  {
    symbol: 'TSLA',
    date: '2014-06-12',
    headline: 'Tesla opens patents to accelerate EV adoption',
    description: 'Elon Musk announces all Tesla patents are now open source. Stock rises on positive sentiment.',
    actualPriceChangePercent: 1.1,
  },
  {
    symbol: 'TSLA',
    date: '2015-09-29',
    headline: 'Tesla Model X deliveries begin',
    description: 'Falcon-wing doors and autopilot features debut. Production challenges cause delays.',
    actualPriceChangePercent: -2.2,
  },
  
  // Microsoft Events
  {
    symbol: 'MSFT',
    date: '2011-05-10',
    headline: 'Microsoft acquires Skype for $8.5 billion',
    description: 'Largest acquisition in Microsoft history. Stock rises on expansion into communications.',
    actualPriceChangePercent: 0.4,
  },
  {
    symbol: 'MSFT',
    date: '2012-10-26',
    headline: 'Windows 8 launches',
    description: 'New touch-optimized operating system released. Mixed reception from users.',
    actualPriceChangePercent: -1.8,
  },
  {
    symbol: 'MSFT',
    date: '2013-09-03',
    headline: 'Microsoft acquires Nokia devices division',
    description: '$7.2 billion acquisition to strengthen Windows Phone. Stock drops on concerns.',
    actualPriceChangePercent: -4.6,
  },
  {
    symbol: 'MSFT',
    date: '2014-02-04',
    headline: 'Satya Nadella becomes CEO',
    description: 'Third CEO in company history. Focus shifts to cloud and mobile-first strategy.',
    actualPriceChangePercent: 7.3,
  },
  {
    symbol: 'MSFT',
    date: '2015-07-29',
    headline: 'Windows 10 launches globally',
    description: 'Free upgrade program and universal apps strategy. Positive reception drives stock up.',
    actualPriceChangePercent: 5.3,
  },
  
  // Amazon Events
  {
    symbol: 'AMZN',
    date: '2011-11-15',
    headline: 'Kindle Fire tablet launches',
    description: 'Amazon enters tablet market with $199 device. Challenges iPad dominance.',
    actualPriceChangePercent: 4.3,
  },
  {
    symbol: 'AMZN',
    date: '2012-05-31',
    headline: 'Amazon acquires Kiva Systems',
    description: '$775M acquisition of warehouse robotics company. Automation improves fulfillment efficiency.',
    actualPriceChangePercent: 1.2,
  },
  {
    symbol: 'AMZN',
    date: '2014-06-18',
    headline: 'Amazon Fire Phone launches',
    description: 'First Amazon smartphone with 3D display. Poor sales lead to $170M write-down.',
    actualPriceChangePercent: -2.4,
  },
  {
    symbol: 'AMZN',
    date: '2015-07-23',
    headline: 'Amazon reports first profit in years',
    description: 'Q2 2015 shows unexpected profit. AWS cloud services drive growth.',
    actualPriceChangePercent: 17.0,
  },
  
  // Google/Alphabet Events
  {
    symbol: 'GOOGL',
    date: '2011-08-15',
    headline: 'Google acquires Motorola Mobility',
    description: '$12.5 billion acquisition for patents and hardware capabilities. Stock drops on concerns.',
    actualPriceChangePercent: -1.2,
  },
  {
    symbol: 'GOOGL',
    date: '2012-06-27',
    headline: 'Google I/O announces Google Glass',
    description: 'Revolutionary wearable computing device demoed. Mixed reactions from public.',
    actualPriceChangePercent: 0.8,
  },
  {
    symbol: 'GOOGL',
    date: '2014-01-26',
    headline: 'Google acquires Nest Labs',
    description: '$3.2 billion acquisition of smart home company. Expands into IoT market.',
    actualPriceChangePercent: 2.3,
  },
  {
    symbol: 'GOOGL',
    date: '2015-08-10',
    headline: 'Google restructures as Alphabet',
    description: 'New holding company structure. Larry Page becomes Alphabet CEO. Stock rises.',
    actualPriceChangePercent: 4.2,
  },
  
  // Meta/Facebook Events
  {
    symbol: 'META',
    date: '2012-05-18',
    headline: 'Facebook IPO',
    description: 'Largest tech IPO in history at $38 per share. Stock struggles initially.',
    actualPriceChangePercent: 0.6,
  },
  {
    symbol: 'META',
    date: '2013-07-24',
    headline: 'Facebook reports strong mobile ad revenue',
    description: 'Q2 2013 shows mobile ads now 41% of revenue. Stock surges on mobile success.',
    actualPriceChangePercent: 29.6,
  },
  {
    symbol: 'META',
    date: '2014-02-19',
    headline: 'Facebook acquires WhatsApp for $19B',
    description: 'Largest acquisition in Facebook history. Expands messaging platform globally.',
    actualPriceChangePercent: -2.8,
  },
  {
    symbol: 'META',
    date: '2015-07-29',
    headline: 'Facebook reaches 1 billion daily users',
    description: 'Milestone achievement in user engagement. Stock reaches all-time high.',
    actualPriceChangePercent: 5.2,
  },
  
  // NVIDIA Events
  {
    symbol: 'NVDA',
    date: '2012-03-22',
    headline: 'NVIDIA launches Kepler GPU architecture',
    description: 'New graphics architecture improves performance and power efficiency. Stock rises.',
    actualPriceChangePercent: 3.1,
  },
  {
    symbol: 'NVDA',
    date: '2014-09-18',
    headline: 'NVIDIA announces Tegra X1 for automotive',
    description: 'Expansion into self-driving car market. Partnership with Audi and Tesla.',
    actualPriceChangePercent: 2.4,
  },
  {
    symbol: 'NVDA',
    date: '2015-05-06',
    headline: 'NVIDIA reports record gaming revenue',
    description: 'Q1 2016 earnings beat expectations. Gaming GPU sales surge.',
    actualPriceChangePercent: 5.1,
  },
]

/**
 * Get historical news events for a stock within a date range
 */
export function getHistoricalNewsForPeriod(
  symbol: string,
  startDate: Date,
  endDate: Date
): HistoricalNewsEvent[] {
  const startStr = startDate.toISOString().split('T')[0]
  const endStr = endDate.toISOString().split('T')[0]
  
  return HISTORICAL_NEWS_EVENTS.filter(event => {
    return event.symbol === symbol &&
           event.date >= startStr &&
           event.date <= endStr
  }).sort((a, b) => a.date.localeCompare(b.date))
}

/**
 * Get all historical news events for multiple stocks within a date range
 */
export function getAllHistoricalNewsForPeriod(
  symbols: string[],
  startDate: Date,
  endDate: Date
): HistoricalNewsEvent[] {
  const allNews: HistoricalNewsEvent[] = []
  
  for (const symbol of symbols) {
    const news = getHistoricalNewsForPeriod(symbol, startDate, endDate)
    allNews.push(...news)
  }
  
  return allNews.sort((a, b) => a.date.localeCompare(b.date))
}
