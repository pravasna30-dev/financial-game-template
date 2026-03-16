# Exercise Implementation Guide

This guide provides step-by-step instructions for implementing the missing functionality in this trading game template.

## Quick Start Checklist

- [ ] Read the README.md for project overview
- [ ] Review the TODO comments in each file
- [ ] Start with API routes (backend logic)
- [ ] Then implement React components (frontend)
- [ ] Test each feature as you implement it

## Implementation Order

### Phase 1: API Routes (Backend)

1. **`/api/stocks/route.ts`** ⭐ Start here
   - Simplest endpoint
   - Returns list of stocks with prices
   - Good introduction to API routes

2. **`/api/portfolio/route.ts`**
   - Get user portfolio data
   - Calculate holdings value
   - Return portfolio summary

3. **`/api/trade/route.ts`** ⭐ Most important
   - Core trading logic
   - Buy/sell functionality
   - Balance and portfolio updates

4. **`/api/portfolio/history/route.ts`**
   - Calculate portfolio history
   - Used for chart visualization
   - More complex logic

### Phase 2: React Components (Frontend)

1. **`Portfolio.tsx`**
   - Display portfolio data
   - Show balance and holdings
   - Calculate profit/loss

2. **`StockList.tsx`** ⭐ Most important
   - Implement trading UI
   - Call trade API
   - Handle user interactions

## Key Concepts to Understand

### API Routes (Next.js)

```typescript
// Basic structure
export async function GET() {
  // 1. Get data from store
  // 2. Process/transform data
  // 3. Return JSON response
  return NextResponse.json({ data: 'value' })
}

export async function POST(request: Request) {
  // 1. Parse request body
  const body = await request.json()
  // 2. Validate input
  // 3. Process request
  // 4. Return response
  return NextResponse.json({ success: true })
}
```

### React Components

```typescript
'use client' // Required for client-side hooks

export default function MyComponent() {
  // 1. Use hooks for state
  const [data, setData] = useState(null)
  
  // 2. Fetch data on mount
  useEffect(() => {
    fetch('/api/endpoint')
      .then(res => res.json())
      .then(data => setData(data))
  }, [])
  
  // 3. Render UI
  return <div>{/* JSX */}</div>
}
```

### Store Methods

The `store` object (from `@/lib/store`) provides these methods:

- `getUser()` - Get default user (id = 1)
- `getStockBySymbol(symbol)` - Get stock by symbol
- `getPortfolio(userId)` - Get user's holdings
- `getPortfolioItem(userId, symbol)` - Get specific holding
- `updateUserBalance(userId, balance)` - Update user balance
- `updatePortfolio(userId, symbol, quantity)` - Update holdings
- `addTransaction(...)` - Record a trade
- `getSimulationState()` - Get current simulation state

## Common Patterns

### Fetching Data in Components

```typescript
useEffect(() => {
  const fetchData = async () => {
    try {
      const response = await fetch('/api/endpoint')
      const data = await response.json()
      if (response.ok) {
        // Handle success
      } else {
        // Handle error
      }
    } catch (error) {
      // Handle network error
    }
  }
  fetchData()
}, [])
```

### Calling API from Component

```typescript
const handleAction = async () => {
  try {
    const response = await fetch('/api/endpoint', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: 'value' }),
    })
    const data = await response.json()
    // Handle response
  } catch (error) {
    // Handle error
  }
}
```

### Error Handling

```typescript
// In API route
if (!user) {
  return NextResponse.json(
    { error: 'User not found' }, 
    { status: 404 }
  )
}

// In component
if (!response.ok) {
  const error = await response.json()
  setError(error.error || 'Something went wrong')
}
```

## Testing Your Implementation

1. **Start the dev server**: `npm run dev`
2. **Open browser**: http://localhost:3000
3. **Open DevTools**: F12 or Cmd+Option+I
4. **Check Network tab**: See API calls
5. **Check Console**: See any errors

### Testing Checklist

- [ ] Stocks endpoint returns data
- [ ] Portfolio endpoint returns data
- [ ] Can buy stocks (check balance decreases)
- [ ] Can sell stocks (check balance increases)
- [ ] Portfolio updates after trades
- [ ] Error messages show for invalid trades
- [ ] UI updates correctly

## Debugging Tips

1. **Use console.log()** to see values:
   ```typescript
   console.log('User:', user)
   console.log('Stock:', stock)
   ```

2. **Check Network tab** in DevTools:
   - See request/response data
   - Check status codes
   - Verify request body

3. **Read error messages**:
   - They often tell you exactly what's wrong
   - Check both browser console and terminal

4. **Check TypeScript types**:
   - Hover over variables to see types
   - Fix type mismatches

## Getting Help

1. **Read the TODO comments** - They explain what to do
2. **Check similar code** - Look at other parts of the codebase
3. **Review the store** - Understand the data structure
4. **Test incrementally** - Implement one piece at a time

## Next Steps After Completion

Once you've implemented all the TODOs:

1. Test all features thoroughly
2. Add error handling improvements
3. Add loading states
4. Improve UI/UX
5. Add additional features (trade history, charts, etc.)

---

**Remember**: The goal is learning! Take your time, understand each concept, and don't hesitate to experiment.
