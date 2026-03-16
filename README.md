# Tradey - Student Exercise Template

A stock trading game template built with Next.js 16, Tailwind CSS, and D3 charts. **This is a learning exercise where you'll implement the missing functionality!**

This project is a collaboration between [PuertaAbierta.io](https://puertaabierta.io) and [itsallcode.com](https://itsallcode.com) for [bluerobins.com](https://bluerobins.com).

## 🎯 Learning Objectives

By completing this exercise, you will learn:
- **React Fundamentals**: Components, state management, hooks (useState, useEffect, useContext)
- **Next.js API Routes**: Creating REST endpoints, handling requests/responses
- **TypeScript**: Type safety, interfaces, async/await
- **API Integration**: Fetching data, error handling
- **State Management**: Context API, data flow
- **UI/UX**: Building responsive interfaces with Tailwind CSS

## 📋 Exercise Overview

This template provides the **structure** and **UI components**, but **you need to implement**:

### ✅ What's Already Done
- Project setup and configuration
- UI components (structure and styling)
- Database/store structure
- Type definitions
- Basic routing

### 🚧 What You Need to Implement

#### **API Routes** (`app/api/`)
1. **`/api/trade/route.ts`** - Implement buy/sell trading logic
   - Validate trade requests
   - Check user balance/shares
   - Update portfolio and balance
   - Record transactions

2. **`/api/stocks/route.ts`** - Fetch and return stock data
   - Get current stock prices
   - Calculate 24h price changes
   - Return formatted stock list

3. **`/api/portfolio/route.ts`** - Get user portfolio data
   - Fetch user balance
   - Calculate holdings value
   - Return portfolio summary

4. **`/api/portfolio/history/route.ts`** - Get portfolio value history
   - Calculate portfolio value over time
   - Return data for chart visualization

#### **React Components** (`components/`)
1. **`StockList.tsx`** - Stock trading interface
   - Implement trade execution
   - Handle buy/sell actions
   - Display trade feedback

2. **`Portfolio.tsx`** - Portfolio display
   - Fetch and display portfolio data
   - Show holdings and balance
   - Calculate profit/loss

## 🚀 Getting Started

### Prerequisites
- Node.js 18.0.0 or higher
- npm or yarn
- Basic knowledge of JavaScript/TypeScript
- Basic understanding of React

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd financial-game-template
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` and add your Alpha Vantage API key:
```
ALPHA_VANTAGE_API_KEY=your_api_key_here
```

Get your free API key from [Alpha Vantage](https://www.alphavantage.co/support/#api-key).

### Development

Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📚 Exercise Instructions

### Step 1: Understand the Structure

1. **Explore the project structure**:
   - `app/api/` - API routes (endpoints you'll implement)
   - `components/` - React components (UI you'll complete)
   - `lib/` - Utility functions and store

2. **Read the existing code**:
   - Look at `lib/store.ts` to understand the data structure
   - Check `lib/game-context.tsx` to see how state is managed
   - Review `app/page.tsx` to understand the app flow

### Step 2: Implement API Routes

Start with the API routes. Each route file has **TODO comments** indicating what needs to be implemented.

#### `/api/trade/route.ts`
- [ ] Parse request body (symbol, action, quantity)
- [ ] Validate input parameters
- [ ] Get user and stock data from store
- [ ] Check if user has enough balance (buy) or shares (sell)
- [ ] Update user balance
- [ ] Update portfolio holdings
- [ ] Record transaction
- [ ] Return success/error response

#### `/api/stocks/route.ts`
- [ ] Get simulation state
- [ ] Fetch current stock prices
- [ ] Calculate 24h price changes
- [ ] Return formatted stock list

#### `/api/portfolio/route.ts`
- [ ] Get user from store
- [ ] Fetch portfolio holdings
- [ ] Calculate current value of holdings
- [ ] Calculate total portfolio value
- [ ] Return portfolio data

#### `/api/portfolio/history/route.ts`
- [ ] Get user transactions
- [ ] Calculate portfolio value for each day
- [ ] Return history array for chart

### Step 3: Implement React Components

#### `StockList.tsx`
- [ ] Implement `handleTrade` function
- [ ] Call `/api/trade` endpoint
- [ ] Handle success/error responses
- [ ] Update UI with feedback
- [ ] Refresh stock data after trade

#### `Portfolio.tsx`
- [ ] Fetch portfolio data from `/api/portfolio`
- [ ] Display balance and holdings
- [ ] Calculate and show profit/loss
- [ ] Handle loading states

### Step 4: Testing

1. **Test each API route**:
   - Use browser DevTools Network tab
   - Test with different inputs
   - Verify error handling

2. **Test components**:
   - Try buying stocks
   - Try selling stocks
   - Check portfolio updates
   - Verify error messages

## 📖 Learning Resources

### React & Next.js
- [React Documentation](https://react.dev)
- [Next.js Documentation](https://nextjs.org/docs)
- [Next.js API Routes](https://nextjs.org/docs/app/building-your-application/routing/route-handlers)

### TypeScript
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [TypeScript with React](https://react-typescript-cheatsheet.netlify.app/)

### API Development
- [MDN - Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- [REST API Tutorial](https://restfulapi.net/)

## 🎓 Tips for Success

1. **Read the TODO comments** - They guide you on what to implement
2. **Check existing code** - Look at similar implementations for patterns
3. **Use TypeScript types** - They tell you what data structures to expect
4. **Test incrementally** - Implement one feature, test it, then move on
5. **Use console.log** - Debug by logging values
6. **Read error messages** - They often tell you exactly what's wrong

## 🐛 Common Issues

### "Cannot find module '@/lib/store'"
- Make sure TypeScript paths are configured in `tsconfig.json`
- Restart your dev server after changes

### "API route not found"
- Check file is in correct location: `app/api/[route]/route.ts`
- Ensure function is exported correctly

### "Type error"
- Check TypeScript types match your implementation
- Use the types defined in the interfaces

## 📝 Project Structure

```
financial-game-template/
├── app/
│   ├── api/              # API routes (implement these!)
│   │   ├── portfolio/    # Portfolio endpoints
│   │   ├── stocks/       # Stock data endpoints
│   │   └── trade/        # Trading endpoints
│   ├── globals.css       # Global styles
│   ├── layout.tsx        # Root layout
│   └── page.tsx         # Home page
├── components/
│   ├── Portfolio.tsx     # Portfolio component (complete this!)
│   ├── StockList.tsx    # Stock list component (complete this!)
│   └── ...              # Other UI components
├── lib/
│   ├── store.ts         # Data store (already implemented)
│   └── game-context.tsx # Game context (already implemented)
└── README.md            # This file
```

## ✅ Completion Checklist

Before submitting, make sure:

- [ ] All API routes are implemented and working
- [ ] StockList component can buy and sell stocks
- [ ] Portfolio component displays correct data
- [ ] Error handling works for invalid inputs
- [ ] UI updates correctly after trades
- [ ] No TypeScript errors
- [ ] No console errors in browser

## 🤝 Getting Help

1. **Read the code comments** - They explain what's needed
2. **Check the learning guide** - See `LEARNING_GUIDE.md` for detailed tutorials
3. **Review similar code** - Look at other parts of the codebase
4. **Ask questions** - Don't hesitate to ask for clarification

## 📄 License

Copyright (c) 2024 PuertaAbierta.io, itsAllCode.com, and blueRobins.com. All rights reserved.

This software is licensed for exclusive use by puertaAbierta.io, itsAllCode.com, and blueRobins.com only. See [LICENSE](LICENSE) for full terms.

---

**Happy Coding! 🚀**

Remember: The goal is to learn, not to finish quickly. Take your time, understand each concept, and don't be afraid to experiment!
