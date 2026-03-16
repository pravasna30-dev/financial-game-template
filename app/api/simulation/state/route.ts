import { NextResponse } from 'next/server'
import store from '@/lib/store'

export async function GET() {
  try {
    const state = store.getSimulationState()

    if (!state) {
      return NextResponse.json({ error: 'Simulation not initialized' }, { status: 404 })
    }

    return NextResponse.json({
      startDate: state.start_date,
      endDate: state.end_date,
      currentDate: state.current_date,
      isPlaying: state.is_playing,
      speed: state.speed,
      selectedStocks: state.selected_stocks,
    })
  } catch (error) {
    console.error('Error fetching simulation state:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { currentDate, isPlaying, speed } = await request.json()

    const updates: any = {}
    if (currentDate !== undefined) {
      updates.current_date = currentDate
    }
    if (isPlaying !== undefined) {
      updates.is_playing = isPlaying
    }
    if (speed !== undefined) {
      updates.speed = speed
    }

    store.updateSimulationState(updates)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error updating simulation state:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
