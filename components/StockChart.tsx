'use client'

import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useGame } from '@/lib/game-context'

interface StockChartProps {
  symbol: string
  name: string
}

export default function StockChart({ symbol, name }: StockChartProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { simulationState, getStockHistory } = useGame()
  const data = getStockHistory(symbol)

  const drawChart = () => {
    if (!svgRef.current || data.length === 0) return

    // Clear previous chart
    d3.select(svgRef.current).selectAll('*').remove()

    const margin = { top: 10, right: 20, bottom: 30, left: 50 }
    const width = svgRef.current.clientWidth - margin.left - margin.right
    const height = 150 - margin.top - margin.bottom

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

    // Scales
    const xScale = d3
      .scaleTime()
      .domain(d3.extent(dataWithDates, (d) => d.date) as [Date, Date])
      .range([0, width])

    const yScale = d3
      .scaleLinear()
      .domain([
        d3.min(dataWithDates, (d) => d.price)! * 0.98,
        d3.max(dataWithDates, (d) => d.price)! * 1.02,
      ])
      .nice()
      .range([height, 0])

    // Line generator
    const line = d3
      .line<{ date: Date; price: number }>()
      .x((d) => xScale(d.date))
      .y((d) => yScale(d.price))
      .curve(d3.curveMonotoneX)

    // Add line
    svg
      .append('path')
      .datum(dataWithDates)
      .attr('fill', 'none')
      .attr('stroke', '#3b82f6')
      .attr('stroke-width', 1.5)
      .attr('d', line)

    // Add axes
    const xAxis = d3.axisBottom(xScale).ticks(5).tickFormat(d3.timeFormat('%b %d') as any)
    const yAxis = d3.axisLeft(yScale).ticks(4).tickFormat((d) => `$${d}`)

    svg
      .append('g')
      .attr('transform', `translate(0,${height})`)
      .attr('class', 'axis')
      .call(xAxis)
      .selectAll('text')
      .style('fill', '#6b7280')
      .style('font-size', '10px')

    svg
      .append('g')
      .attr('class', 'axis')
      .call(yAxis)
      .selectAll('text')
      .style('fill', '#6b7280')
      .style('font-size', '10px')

    // Add grid lines
    svg
      .append('g')
      .attr('class', 'grid')
      .attr('transform', `translate(0,${height})`)
      .call(
        d3
          .axisBottom(xScale)
          .tickSize(-height)
          .tickFormat(() => '')
      )
      .selectAll('line')
      .attr('stroke', '#e5e7eb')
      .attr('stroke-dasharray', '2,2')
      .attr('opacity', 0.3)

    svg
      .append('g')
      .attr('class', 'grid')
      .call(
        d3
          .axisLeft(yScale)
          .tickSize(-width)
          .tickFormat(() => '')
      )
      .selectAll('line')
      .attr('stroke', '#e5e7eb')
      .attr('stroke-dasharray', '2,2')
      .attr('opacity', 0.3)
  }

  useEffect(() => {
    if (data.length > 0 && svgRef.current) {
      drawChart()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.length, symbol])

  if (data.length === 0) {
    return null
  }

  const currentPrice = data[data.length - 1]?.price || 0
  const startPrice = data[0]?.price || 0
  const change = startPrice > 0 ? ((currentPrice - startPrice) / startPrice) * 100 : 0

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
      <div className="flex justify-between items-center mb-2">
        <div>
          <h3 className="font-bold text-gray-900 dark:text-white">{symbol}</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">{name}</p>
        </div>
        <div className="text-right">
          <p className="font-semibold text-gray-900 dark:text-white">${currentPrice.toFixed(2)}</p>
          <p className={`text-xs ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {change >= 0 ? '+' : ''}{change.toFixed(2)}%
          </p>
        </div>
      </div>
      <div className="w-full">
        <svg ref={svgRef} className="w-full" style={{ height: '150px' }}></svg>
      </div>
    </div>
  )
}
