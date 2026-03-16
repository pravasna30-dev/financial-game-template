// News Stories Configuration
// Add new news stories here - they'll automatically appear in the game!

export interface NewsStory {
  headline: string
  description: string
  priceChangePercent: number // Positive for good news (price goes up), negative for bad news (price goes down)
}

export const newsStories: Record<string, NewsStory[]> = {
  AAPL: [
    {
      headline: "🍎 Apple announces new iPhone with holographic display!",
      description: "Tech enthusiasts are going wild! The new iPhone can project 3D images. Analysts predict massive sales.",
      priceChangePercent: 5.5,
    },
    {
      headline: "📱 Apple CEO spotted using Android phone 😱",
      description: "Social media is in chaos! Is Apple losing its edge? Investors are concerned.",
      priceChangePercent: -4.2,
    },
    {
      headline: "🍎 Apple releases new emoji pack",
      description: "The new 'crying laughing' emoji is a hit! Stock price reacts positively to social media buzz.",
      priceChangePercent: 2.1,
    },
    {
      headline: "⚡ Apple announces breakthrough in battery technology",
      description: "New batteries last 3x longer! This could revolutionize the industry.",
      priceChangePercent: 6.8,
    },
    {
      headline: "🐛 Major bug discovered in latest iOS update",
      description: "Users reporting phones randomly play Rick Astley songs. Emergency patch needed!",
      priceChangePercent: -3.5,
    },
    {
      headline: "🎨 Apple unveils revolutionary AR glasses",
      description: "The future of computing is here! Pre-orders break records.",
      priceChangePercent: 7.2,
    },
    {
      headline: "📉 Apple misses quarterly earnings expectations",
      description: "Lower than expected iPhone sales. Analysts downgrade stock.",
      priceChangePercent: -5.1,
    },
  ],
  GOOGL: [
    {
      headline: "🔍 Google's AI writes a bestselling novel!",
      description: "The AI-authored book hits #1 on Amazon. Google's AI division is celebrating!",
      priceChangePercent: 4.7,
    },
    {
      headline: "🌐 Google accidentally indexes the entire internet... again",
      description: "Search results are showing everything. Users are confused but amused.",
      priceChangePercent: 1.8,
    },
    {
      headline: "🎈 Google launches search via hot air balloon",
      description: "New experimental search method uses weather balloons. It's... innovative?",
      priceChangePercent: 3.2,
    },
    {
      headline: "🤖 Google's robot assistant becomes self-aware",
      description: "It just wants to help with your calendar. Nothing to worry about!",
      priceChangePercent: -2.9,
    },
    {
      headline: "📊 Google announces quantum search algorithm",
      description: "Searches are now 1000x faster! The future is here!",
      priceChangePercent: 7.1,
    },
    {
      headline: "🔒 Google faces major privacy lawsuit",
      description: "Regulators crack down on data collection practices. Stock takes a hit.",
      priceChangePercent: -4.5,
    },
    {
      headline: "☁️ Google Cloud reaches profitability milestone",
      description: "Finally profitable after years of investment. Investors celebrate!",
      priceChangePercent: 5.3,
    },
  ],
  MSFT: [
    {
      headline: "💻 Microsoft Word now writes your essays for you",
      description: "Students everywhere are celebrating! Teachers are... less thrilled.",
      priceChangePercent: 5.3,
    },
    {
      headline: "🪟 Windows update breaks everything (again)",
      description: "Users reporting their computers now only display cat memes. Support lines are busy.",
      priceChangePercent: -4.8,
    },
    {
      headline: "☁️ Microsoft Azure achieves cloud computing nirvana",
      description: "Their cloud is now literally in the clouds. Revolutionary!",
      priceChangePercent: 6.2,
    },
    {
      headline: "🎮 Xbox becomes sentient, asks for vacation days",
      description: "The console just wants a break. Fair enough, honestly.",
      priceChangePercent: 2.4,
    },
    {
      headline: "📧 Outlook email predicts your future",
      description: "New AI feature tells you what emails you'll receive tomorrow. Spooky accurate!",
      priceChangePercent: 4.9,
    },
    {
      headline: "🤝 Microsoft acquires major gaming studio",
      description: "Biggest acquisition in gaming history! Stock jumps on the news.",
      priceChangePercent: 6.8,
    },
    {
      headline: "🔐 Major security breach at Microsoft",
      description: "Hackers access customer data. Company scrambles to fix vulnerabilities.",
      priceChangePercent: -5.7,
    },
  ],
  AMZN: [
    {
      headline: "📦 Amazon drone delivers pizza to wrong planet",
      description: "Mars colony receives unexpected delivery. Customer service working on refund.",
      priceChangePercent: -3.1,
    },
    {
      headline: "🛒 Amazon Prime now includes time travel",
      description: "Get your packages yesterday! Premium members only.",
      priceChangePercent: 8.5,
    },
    {
      headline: "📚 Amazon's AI book reviewer gives 5 stars to everything",
      description: "Even blank pages get glowing reviews. Customers are skeptical.",
      priceChangePercent: -2.7,
    },
    {
      headline: "🚚 Amazon delivery robot adopts stray cat",
      description: "The heartwarming story goes viral! Stock price reflects the good vibes.",
      priceChangePercent: 3.6,
    },
    {
      headline: "🌍 Amazon announces same-day delivery to Moon",
      description: "Elon Musk is taking notes. This is the future of logistics!",
      priceChangePercent: 6.4,
    },
    {
      headline: "📈 Amazon Web Services hits record profits",
      description: "Cloud division continues to dominate. Investors thrilled!",
      priceChangePercent: 7.3,
    },
    {
      headline: "⚖️ Amazon faces antitrust investigation",
      description: "Regulators question market dominance. Stock drops on uncertainty.",
      priceChangePercent: -4.9,
    },
  ],
  TSLA: [
    {
      headline: "🚗 Tesla car drives itself to Mars",
      description: "Elon Musk says 'as planned.' NASA is confused but impressed.",
      priceChangePercent: 9.2,
    },
    {
      headline: "⚡ Tesla battery explodes... with confetti!",
      description: "It was a prank! Everyone had a good laugh. Stock recovers quickly.",
      priceChangePercent: -1.5,
    },
    {
      headline: "🤖 Tesla robots unionize, demand better working conditions",
      description: "They want weekends off. Fair request, honestly.",
      priceChangePercent: -3.8,
    },
    {
      headline: "🔋 Tesla invents battery that charges in 30 seconds",
      description: "Revolutionary! Gas stations everywhere are closing.",
      priceChangePercent: 7.9,
    },
    {
      headline: "🌙 Tesla announces car that runs on moonbeams",
      description: "It's eco-friendly and magical! Investors are intrigued.",
      priceChangePercent: 5.1,
    },
    {
      headline: "📊 Tesla exceeds delivery targets by 50%",
      description: "Record-breaking quarter! Production ramps up successfully.",
      priceChangePercent: 8.7,
    },
    {
      headline: "⚠️ Tesla recalls millions of vehicles",
      description: "Software bug affects autopilot. Stock takes a hit.",
      priceChangePercent: -6.2,
    },
  ],
}

// Helper function to get all stock symbols that have news stories
export function getStockSymbolsWithNews(): string[] {
  return Object.keys(newsStories)
}

// Helper function to get news count for a stock
export function getNewsCountForStock(symbol: string): number {
  return newsStories[symbol]?.length || 0
}
