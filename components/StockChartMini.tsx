'use client'

import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useGame } from '@/lib/game-context'

interface StockChartMiniProps {
  symbol: string
  name: string
}

export default function StockChartMini({ symbol, name }: StockChartMiniProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { getStockHistory } = useGame()
  const data = getStockHistory(symbol)

  const drawChart = () => {
    if (!svgRef.current || data.length === 0) return

    // Clear previous chart
    d3.select(svgRef.current).selectAll('*').remove()

    const margin = { top: 5, right: 5, bottom: 15, left: 30 }
    const width = svgRef.current.clientWidth - margin.left - margin.right
    const height = 80 - margin.top - margin.bottom

    if (width <= 0 || height <= 0) return

    const svg = d3
      .select(svgRef.current)
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`)

    // Parse dates
    const parseDate = (dateStr: string) => {
      let parsed = d3.timeParse('%Y-%m-%d %H:%M:%S')(dateStr)
      if (!parsed) {
        parsed = new Date(dateStr)
      }
      return parsed || new Date()
    }

    const dataWithDates = data.map((d) => ({
      date: parseDate(d.date),
      price: d.price,
    }))

    if (dataWithDates.length === 0) return

    // Scales
    const xScale = d3
      .scaleTime()
      .domain(d3.extent(dataWithDates, (d) => d.date) as [Date, Date])
      .range([0, width])

    const minPrice = d3.min(dataWithDates, (d) => d.price)!
    const maxPrice = d3.max(dataWithDates, (d) => d.price)!
    const priceRange = maxPrice - minPrice
    const padding = priceRange * 0.1 || maxPrice * 0.01

    const yScale = d3
      .scaleLinear()
      .domain([minPrice - padding, maxPrice + padding])
      .nice()
      .range([height, 0])

    // Determine line color based on trend
    const firstPrice = dataWithDates[0].price
    const lastPrice = dataWithDates[dataWithDates.length - 1].price
    const isPositive = lastPrice >= firstPrice
    const lineColor = isPositive ? '#10b981' : '#ef4444' // green-500 : red-500

    // Line generator
    const line = d3
      .line<{ date: Date; price: number }>()
      .x((d) => xScale(d.date))
      .y((d) => yScale(d.price))
      .curve(d3.curveMonotoneX)

    // Add area fill
    const area = d3
      .area<{ date: Date; price: number }>()
      .x((d) => xScale(d.date))
      .y0(height)
      .y1((d) => yScale(d.price))
      .curve(d3.curveMonotoneX)

    // Add gradient
    const gradient = svg
      .append('defs')
      .append('linearGradient')
      .attr('id', `gradient-${symbol}`)
      .attr('gradientUnits', 'userSpaceOnUse')
      .attr('x1', 0)
      .attr('y1', 0)
      .attr('x2', 0)
      .attr('y2', height)

    gradient
      .append('stop')
      .attr('offset', '0%')
      .attr('stop-color', lineColor)
      .attr('stop-opacity', 0.3)

    gradient
      .append('stop')
      .attr('offset', '100%')
      .attr('stop-color', lineColor)
      .attr('stop-opacity', 0)

    // Add area
    svg
      .append('path')
      .datum(dataWithDates)
      .attr('fill', `url(#gradient-${symbol})`)
      .attr('d', area)

    // Add line
    svg
      .append('path')
      .datum(dataWithDates)
      .attr('fill', 'none')
      .attr('stroke', lineColor)
      .attr('stroke-width', 2)
      .attr('d', line)

    // Add simplified y-axis (just show min/max)
    const yAxis = d3.axisLeft(yScale).ticks(2).tickFormat((d) => `$${Number(d).toFixed(0)}`)

    svg
      .append('g')
      .attr('class', 'axis')
      .call(yAxis)
      .selectAll('text')
      .style('fill', '#9ca3af')
      .style('font-size', '9px')

    svg
      .selectAll('.axis line, .axis path')
      .style('stroke', '#e5e7eb')
      .style('stroke-width', '1')
  }

  useEffect(() => {
    if (data.length > 0 && svgRef.current) {
      // Use requestAnimationFrame to ensure DOM is ready
      requestAnimationFrame(() => {
        drawChart()
      })
    }

    // Redraw on window resize
    const handleResize = () => {
      if (data.length > 0 && svgRef.current) {
        drawChart()
      }
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.length, symbol])

  if (data.length === 0) {
    return (
      <div className="h-20 flex items-center justify-center text-xs text-gray-400 dark:text-gray-500">
        No data
      </div>
    )
  }

  return (
    <div className="w-full h-20 overflow-hidden">
      <svg ref={svgRef} className="w-full h-full" style={{ minHeight: '80px' }}></svg>
    </div>
  )
}
