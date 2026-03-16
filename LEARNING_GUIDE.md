# Learning Guide: Building a Trading Game with AI Coach

A 12-week curriculum for building a web-based trading game with Next.js, React, and AI-powered feedback. This project is a joint collaboration between [Puerta Abierta](https://puertaabierta.io) and [ItsAllCode](https://itsallcode.com) for [bluerobins.com](https://bluerobins.com).

## Project Overview

### What You'll Build
A web-based trading game where users:
- Start with virtual money ($10,000)
- Trade simulated assets (stocks or crypto)
- Receive AI feedback on their trading decisions
- Track portfolio value, profit/loss, and trade history
- **No real money involved** - pure learning experience!

### Core Features
- ✅ Virtual cash balance
- ✅ Buy / sell simulated assets
- ✅ Portfolio dashboard
- ✅ Trade history log
- ✅ AI "coach" that explains trades and suggests improvements

### Key Financial Skills You'll Learn
- Understanding markets (buy, sell, price movement)
- Risk vs reward
- Position sizing
- Portfolio diversification
- Basic trading psychology
- Reading gains, losses, and percentages

---

## Prerequisites Checklist

Before starting, make sure you have:
- [ ] Basic understanding of JavaScript/TypeScript
- [ ] Familiarity with HTML and CSS
- [ ] Node.js 18.0.0 or higher installed
- [ ] A code editor (VS Code or Cursor IDE recommended)
- [ ] Basic command line knowledge
- [ ] GitHub account (for deployment)
- [ ] OpenAI API key (or similar AI service) - *Additional cost*

---

## Week 1: Foundations

### Learning Objectives
- Understand what trading is (stocks vs crypto)
- Learn how markets move (supply & demand basics)
- Set up development environment
- Create a new Next.js app

### Todos

#### Todo 1.1: Understanding Trading Basics
- [ ] Read about what stocks are and how they work
- [ ] Learn the difference between stocks and cryptocurrency
- [ ] Understand basic market concepts: buy, sell, price movement
- [ ] Learn about supply and demand basics
- [ ] **Exercise**: Write a short explanation of what happens when you buy a stock

#### Todo 1.2: Project Overview
- [ ] Review the final project outcome and features
- [ ] Understand the tech stack: Next.js, React, Tailwind CSS, SQLite
- [ ] Learn about the AI coach feature
- [ ] **Exercise**: Sketch out what you think the app should look like

#### Todo 1.3: Development Environment Setup
- [ ] Install Node.js (if not already installed)
- [ ] Install a code editor (VS Code or Cursor IDE)
- [ ] Install Git and create a GitHub account
- [ ] Learn basic terminal/command line commands
- [ ] **Exercise**: Create a test folder and navigate to it using terminal

#### Todo 1.4: Create Next.js App
- [ ] Learn what Next.js is and why we use it
- [ ] Create a new Next.js project: `npx create-next-app@latest`
- [ ] Understand the project structure
- [ ] Run the development server: `npm run dev`
- [ ] **Exercise**: Modify the default page to say "Hello Trading Game!"

---

## Week 2: React & UI Basics

### Learning Objectives
- Learn React components and props
- Understand pages and routing in Next.js
- Build basic UI (home, dashboard)
- Style with Tailwind CSS

### Todos

#### Todo 2.1: React Components
- [ ] Learn what React components are
- [ ] Understand JSX syntax
- [ ] Learn about props (passing data to components)
- [ ] Study `components/Portfolio.tsx` - see how components work
- [ ] **Exercise**: Create a simple `<WelcomeMessage>` component

#### Todo 2.2: Next.js Pages and Routing
- [ ] Understand the App Router (`app/` directory)
- [ ] Learn about Server Components vs Client Components
- [ ] Study `app/page.tsx` - the main page
- [ ] Learn about `app/layout.tsx` - root layout
- [ ] **Exercise**: Create a new page at `/about`

#### Todo 2.3: Basic UI Structure
- [ ] Build a home page layout
- [ ] Create a dashboard placeholder
- [ ] Add navigation between pages
- [ ] **Exercise**: Create a header component with navigation

#### Todo 2.4: Styling with Tailwind CSS
- [ ] Learn Tailwind CSS utility classes
- [ ] Understand responsive design (sm:, md:, lg: breakpoints)
- [ ] Study `app/globals.css` - global styles
- [ ] Learn about dark mode styling
- [ ] **Exercise**: Style your home page with Tailwind

---

## Week 3: Game State & Virtual Money

### Learning Objectives
- Understand React state management
- Create virtual cash balance
- Display portfolio value
- Add mock asset prices

### Todos

#### Todo 3.1: React State Basics
- [ ] Learn about `useState` hook
- [ ] Understand component state vs props
- [ ] Learn when to use state
- [ ] **Exercise**: Create a counter component with useState

#### Todo 3.2: Virtual Cash Balance
- [ ] Create a state for cash balance (start with $10,000)
- [ ] Display balance on the dashboard
- [ ] Format currency properly ($10,000.00)
- [ ] **Exercise**: Add a "Reset Balance" button that sets balance back to $10,000

#### Todo 3.3: Portfolio Value Display
- [ ] Create state for portfolio holdings
- [ ] Calculate total portfolio value (cash + assets)
- [ ] Display portfolio value on dashboard
- [ ] **Exercise**: Show portfolio value in a card component

#### Todo 3.4: Mock Asset Prices
- [ ] Create a list of assets (stocks or crypto)
- [ ] Add static prices for each asset
- [ ] Display assets and prices in a list
- [ ] **Exercise**: Create an asset list component showing 5 different assets

---

## Week 4: Buying & Selling Logic

### Learning Objectives
- Implement buy and sell buttons
- Update balances and holdings
- Prevent invalid trades
- Track basic profit/loss

### Todos

#### Todo 4.1: Buy Functionality
- [ ] Create a "Buy" button for each asset
- [ ] Implement buy logic: subtract cash, add to holdings
- [ ] Update portfolio value after purchase
- [ ] **Exercise**: Add quantity input (buy 1, 5, or 10 shares)

#### Todo 4.2: Sell Functionality
- [ ] Create a "Sell" button for each asset
- [ ] Implement sell logic: add cash, subtract from holdings
- [ ] Update portfolio value after sale
- [ ] **Exercise**: Only show sell button if you own the asset

#### Todo 4.3: Trade Validation
- [ ] Prevent buying if not enough cash
- [ ] Prevent selling if not enough shares
- [ ] Show error messages for invalid trades
- [ ] **Exercise**: Add validation: "Insufficient funds" or "Not enough shares"

#### Todo 4.4: Profit/Loss Tracking
- [ ] Calculate profit/loss for each trade
- [ ] Track total profit/loss
- [ ] Display profit/loss with color (green for profit, red for loss)
- [ ] **Exercise**: Show percentage gain/loss for each asset

---

## Week 5: Data & Persistence

### Learning Objectives
- Store trades in database
- Create trade history table
- Persist user portfolio across refreshes

### Todos

#### Todo 5.1: Database Setup
- [ ] Learn what SQLite is and why we use it
- [ ] Understand database schema design
- [ ] Study `lib/db.ts` - database setup
- [ ] Run `npm run db:init` to initialize database
- [ ] **Exercise**: Explore the database file in `data/game.db`

#### Todo 5.2: Database Schema
- [ ] Understand the users table
- [ ] Understand the stocks table
- [ ] Understand the portfolio table
- [ ] Understand the transactions table
- [ ] **Exercise**: Draw a diagram showing table relationships

#### Todo 5.3: Storing Trades
- [ ] Study `app/api/trade/route.ts` - how trades are saved
- [ ] Learn about database transactions
- [ ] Understand prepared statements
- [ ] **Exercise**: Add a new field to transactions table (e.g., notes)

#### Todo 5.4: Trade History
- [ ] Create a trade history component
- [ ] Fetch transactions from database
- [ ] Display trade history in a table
- [ ] **Exercise**: Add filters (show only buys, only sells, or all)

#### Todo 5.5: Persisting Portfolio
- [ ] Understand how portfolio persists across page refreshes
- [ ] Learn about database queries
- [ ] Study `app/api/portfolio/route.ts`
- [ ] **Exercise**: Add a "Clear All Trades" function

---

## Week 6: APIs & Market Data

### Learning Objectives
- Understand APIs
- Fetch real or simulated price data
- Auto-update prices on a timer
- Handle loading and error states

### Todos

#### Todo 6.1: Understanding APIs
- [ ] Learn what REST APIs are
- [ ] Understand HTTP methods (GET, POST)
- [ ] Learn about JSON data format
- [ ] **Exercise**: Use browser to visit a public API and see the JSON response

#### Todo 6.2: Next.js API Routes
- [ ] Understand `app/api/` directory structure
- [ ] Study `app/api/stocks/route.ts` - how to create API routes
- [ ] Learn about request/response handling
- [ ] **Exercise**: Create a simple API route that returns "Hello World"

#### Todo 6.3: Fetching Price Data
- [ ] Study `app/api/stocks/route.ts` - fetching stock data
- [ ] Learn about `fetch()` API
- [ ] Understand async/await
- [ ] **Exercise**: Create an API route that returns current time

#### Todo 6.4: Simulated Price Updates
- [ ] Understand how prices change in the game
- [ ] Learn about random price fluctuations
- [ ] Study price simulation logic
- [ ] **Exercise**: Modify price change algorithm (make prices trend up)

#### Todo 6.5: Auto-Update Prices
- [ ] Learn about `useEffect` and intervals
- [ ] Study `components/StockList.tsx` - auto-refresh logic
- [ ] Set up timer to update prices every 5 seconds
- [ ] **Exercise**: Add a toggle to pause/resume price updates

#### Todo 6.6: Loading and Error States
- [ ] Add loading spinner while fetching data
- [ ] Handle API errors gracefully
- [ ] Show user-friendly error messages
- [ ] **Exercise**: Create a loading component and error component

---

## Week 7: Portfolio Analytics

### Learning Objectives
- Calculate gains, losses, percentages
- Show asset allocation
- Create simple charts (portfolio over time)

### Todos

#### Todo 7.1: Profit/Loss Calculations
- [ ] Calculate profit/loss for each holding
- [ ] Calculate total portfolio profit/loss
- [ ] Calculate percentage gains/losses
- [ ] **Exercise**: Add a "Total Return" display showing percentage

#### Todo 7.2: Asset Allocation
- [ ] Calculate what percentage each asset is of portfolio
- [ ] Display asset allocation visually
- [ ] Show diversification metrics
- [ ] **Exercise**: Create a pie chart showing asset allocation

#### Todo 7.3: Portfolio Charts
- [ ] Learn about D3.js or Chart.js
- [ ] Study `components/PortfolioChart.tsx` - D3 chart implementation
- [ ] Understand how to plot data over time
- [ ] **Exercise**: Create a simple line chart showing cash balance over time

#### Todo 7.4: Trade Analytics
- [ ] Count total number of trades
- [ ] Calculate average trade size
- [ ] Show win/loss ratio
- [ ] **Exercise**: Add analytics dashboard showing trading statistics

---

## Week 8: Intro to AI

### Learning Objectives
- Understand what AI can and can't do
- Use an AI API safely
- Send trade data to AI
- Receive natural language feedback

### Todos

#### Todo 8.1: AI Basics
- [ ] Learn what AI/LLMs are (Large Language Models)
- [ ] Understand OpenAI API (or similar service)
- [ ] Learn about API keys and security
- [ ] **Exercise**: Read OpenAI API documentation

#### Todo 8.2: AI API Setup
- [ ] Get OpenAI API key (or similar service)
- [ ] Store API key securely (environment variables)
- [ ] Install OpenAI SDK: `npm install openai`
- [ ] **Exercise**: Create `.env.local` file with API key

#### Todo 8.3: Sending Data to AI
- [ ] Learn about API requests to OpenAI
- [ ] Understand prompt structure
- [ ] Send trade data as context to AI
- [ ] **Exercise**: Create a test function that sends "Hello" to AI and gets response

#### Todo 8.4: Receiving AI Feedback
- [ ] Parse AI response
- [ ] Display AI feedback in UI
- [ ] Handle AI API errors
- [ ] **Exercise**: Create a component that shows AI response

---

## Week 9: AI Trading Coach

### Learning Objectives
- AI explains recent trades
- AI gives beginner-friendly suggestions
- Learn prompt engineering basics
- Implement guardrails (no financial advice claims)

### Todos

#### Todo 9.1: Trade Explanation Feature
- [ ] Create API route for AI coach
- [ ] Send recent trade data to AI
- [ ] Prompt AI to explain the trade in simple terms
- [ ] Display explanation to user
- [ ] **Exercise**: Add "Explain This Trade" button to trade history

#### Todo 9.2: AI Suggestions
- [ ] Prompt AI to suggest improvements
- [ ] Make suggestions beginner-friendly
- [ ] Focus on learning, not financial advice
- [ ] **Exercise**: Add "Get Trading Tips" button that shows AI suggestions

#### Todo 9.3: Prompt Engineering
- [ ] Learn how to write effective prompts
- [ ] Understand context and instructions
- [ ] Test different prompt variations
- [ ] **Exercise**: Improve AI prompts to be more educational

#### Todo 9.4: AI Guardrails
- [ ] Add disclaimer: "This is not financial advice"
- [ ] Ensure AI doesn't recommend specific investments
- [ ] Focus on educational explanations
- [ ] **Exercise**: Add legal disclaimer to AI coach section

#### Todo 9.5: AI Coach UI
- [ ] Create AI coach component
- [ ] Show AI feedback in a friendly format
- [ ] Add loading state for AI responses
- [ ] **Exercise**: Style AI coach as a chat interface

---

## Week 10: Game Mechanics

### Learning Objectives
- Add daily challenges or goals
- Implement risk levels
- Create achievements or badges
- Add win/lose scenarios

### Todos

#### Todo 10.1: Daily Challenges
- [ ] Design daily trading challenges
- [ ] Examples: "Make 3 trades today", "Diversify your portfolio"
- [ ] Track challenge completion
- [ ] **Exercise**: Create a "Daily Challenge" component

#### Todo 10.2: Risk Levels
- [ ] Define risk levels (Conservative, Moderate, Aggressive)
- [ ] Show risk level based on portfolio
- [ ] Give different challenges for each risk level
- [ ] **Exercise**: Calculate risk level based on asset allocation

#### Todo 10.3: Achievements System
- [ ] Design achievement badges
- [ ] Examples: "First Trade", "Diversified Portfolio", "Profit Master"
- [ ] Track and display achievements
- [ ] **Exercise**: Create an achievements component

#### Todo 10.4: Win/Lose Scenarios
- [ ] Define game objectives
- [ ] Examples: "Reach $15,000", "Don't lose more than 20%"
- [ ] Track progress toward goals
- [ ] **Exercise**: Add a "Game Goals" section to dashboard

---

## Week 11: Polish & UX

### Learning Objectives
- Improve UI/UX
- Add error handling
- Implement loading states
- Ensure mobile responsiveness

### Todos

#### Todo 11.1: UI Improvements
- [ ] Review and improve color scheme
- [ ] Add icons and visual elements
- [ ] Improve spacing and layout
- [ ] **Exercise**: Redesign one component to be more visually appealing

#### Todo 11.2: Error Handling
- [ ] Add try/catch blocks to all API calls
- [ ] Show user-friendly error messages
- [ ] Handle edge cases (empty portfolio, no trades, etc.)
- [ ] **Exercise**: Test error scenarios and fix them

#### Todo 11.3: Loading States
- [ ] Add loading spinners everywhere needed
- [ ] Show skeleton screens while loading
- [ ] Prevent multiple simultaneous requests
- [ ] **Exercise**: Add loading states to all data-fetching components

#### Todo 11.4: Mobile Responsiveness
- [ ] Test on mobile devices
- [ ] Fix layout issues on small screens
- [ ] Ensure buttons are touch-friendly
- [ ] **Exercise**: Use browser DevTools to test mobile view

#### Todo 11.5: User Feedback
- [ ] Add success messages after trades
- [ ] Add confirmation dialogs for important actions
- [ ] Show helpful tooltips
- [ ] **Exercise**: Add toast notifications for trade confirmations

---

## Week 12: Final Project & Demo

### Learning Objectives
- Final cleanup and bug fixes
- Prepare demo walkthrough
- Explain trading decisions
- Showcase AI coach insights
- Reflect on lessons learned

### Todos

#### Todo 12.1: Final Cleanup
- [ ] Fix all known bugs
- [ ] Remove console.logs and debug code
- [ ] Optimize performance
- [ ] **Exercise**: Run through entire app and fix any issues

#### Todo 12.2: Code Documentation
- [ ] Add comments to complex code
- [ ] Update README with setup instructions
- [ ] Document API endpoints
- [ ] **Exercise**: Write documentation for one complex function

#### Todo 12.3: Deployment
- [ ] Deploy to Vercel (or similar platform)
- [ ] Set up environment variables
- [ ] Test deployed version
- [ ] **Exercise**: Get a live URL for your project

#### Todo 12.4: Demo Preparation
- [ ] Prepare demo script
- [ ] Practice explaining your code
- [ ] Prepare to show key features
- [ ] **Exercise**: Record a 5-minute demo video

#### Todo 12.5: Reflection
- [ ] Write about what you learned
- [ ] Explain your trading decisions
- [ ] Showcase AI coach insights
- [ ] **Exercise**: Write a blog post about your project

---

## Deliverables Checklist

By the end of the 12 weeks, you should have:

- [ ] A fully working trading simulation web app
- [ ] Buy/sell trading system
- [ ] Portfolio dashboard
- [ ] Trade history tracking
- [ ] AI-powered feedback system
- [ ] Deployed project with a live URL
- [ ] Understanding of both frontend development and financial basics

---

## Tools & Resources

### Tech Stack
- **Next.js** (React framework)
- **JavaScript / TypeScript**
- **Tailwind CSS** (styling)
- **OpenAI API** (AI coach) - *Additional Cost*
- **Charting library** (D3.js or Chart.js)
- **SQLite** (database) - Free
- **Cursor IDE** - *Additional Cost* (optional)

### Learning Resources

#### Trading Basics
- [Investopedia - Trading Basics](https://www.investopedia.com/trading/)
- [Khan Academy - Finance](https://www.khanacademy.org/economics-finance-domain)
- [Risk vs Reward Explained](https://www.investopedia.com/terms/r/riskrewardratio.asp)

#### React & Next.js
- [React Documentation](https://react.dev)
- [Next.js Documentation](https://nextjs.org/docs)
- [Next.js Learn Course](https://nextjs.org/learn)

#### APIs
- [MDN - Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- [REST API Tutorial](https://restfulapi.net/)

#### AI & Prompt Engineering
- [OpenAI API Documentation](https://platform.openai.com/docs)
- [Prompt Engineering Guide](https://platform.openai.com/docs/guides/prompt-engineering)

#### UX Best Practices
- [Nielsen Norman Group](https://www.nngroup.com/)
- [Material Design Guidelines](https://material.io/design)

---

## Tips for Success

1. **Start Small**: Don't try to build everything at once
2. **Build Daily**: Code a little bit every day, even 30 minutes helps
3. **Ask Questions**: Use Stack Overflow, Discord, or forums
4. **Read Error Messages**: They tell you exactly what's wrong
5. **Use Console.log**: Debug by printing values
6. **Test Often**: Test your code after each feature
7. **Take Breaks**: Programming requires focus - rest helps!
8. **Celebrate Wins**: Each completed todo is an achievement!

---

## Assessment Checklist

Before moving to the next week, make sure you can:

- [ ] Explain what you built this week
- [ ] Run your code without errors
- [ ] Understand the concepts covered
- [ ] Complete the exercises
- [ ] Help someone else understand it

---

## Next Steps After Completion

1. **Add More Features**: Real-time price data, more assets, multiplayer
2. **Improve AI Coach**: Better prompts, more personalized feedback
3. **Build Mobile App**: Create React Native version
4. **Share Your Work**: Post on GitHub, write a blog post
5. **Continue Learning**: Advanced React, databases, AI/ML
6. **Build More Projects**: Apply skills to new projects

---

## Support & Community

- **GitHub Issues**: Report bugs or ask questions
- **Discord/Slack**: Join developer communities
- **Stack Overflow**: Search for solutions
- **Documentation**: Always check official docs first

---

**Remember**: Learning to code is a journey. Take your time, practice regularly, and don't be afraid to make mistakes. Every error is a learning opportunity! 🚀

**Good luck building your trading game!** 📈💰
