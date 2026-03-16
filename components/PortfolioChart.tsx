'use client'

import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useGame } from '@/lib/game-context'

export default function PortfolioChart() {
  const svgRef = useRef<SVGSVGElement>(null)
  const { portfolioHistory, portfolio } = useGame()

  const drawChart = () => {
    if (!svgRef.current || portfolioHistory.length === 0) return

    // Check for dark mode
    const isDarkMode = typeof window !== 'undefined' && document.documentElement.classList.contains('dark')

    // Clear previous chart
    d3.select(svgRef.current).selectAll('*').remove()

    const margin = { top: 5, right: 5, bottom: 15, left: 30 }
    const width = svgRef.current.clientWidth - margin.left - margin.right
    const height = 200 - margin.top - margin.bottom

    if (width <= 0 || height <= 0) return

    const svg = d3
      .select(svgRef.current)
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`)

    // Parse dates - handle both formats
    const parseDate = (dateStr: string) => {
      let parsed = d3.timeParse('%Y-%m-%d %H:%M:%S')(dateStr)
      if (!parsed) {
        parsed = new Date(dateStr)
      }
      return parsed || new Date()
    }
    
    const dataWithDates = portfolioHistory.map((d) => ({
      date: parseDate(d.date),
      value: d.value,
    }))

    if (dataWithDates.length === 0) return

    // Scales
    const xScale = d3
      .scaleTime()
      .domain(d3.extent(dataWithDates, (d) => d.date) as [Date, Date])
      .range([0, width])

    const minValue = d3.min(dataWithDates, (d) => d.value)!
    const maxValue = d3.max(dataWithDates, (d) => d.value)!
    const valueRange = maxValue - minValue
    const padding = valueRange * 0.1 || maxValue * 0.01

    const yScale = d3
      .scaleLinear()
      .domain([minValue - padding, maxValue + padding])
      .nice()
      .range([height, 0])

    // Determine line color based on profit/loss
    const startingValue = dataWithDates[0].value
    const currentValue = dataWithDates[dataWithDates.length - 1].value
    const isPositive = currentValue >= startingValue
    const lineColor = isPositive ? '#10b981' : '#ef4444' // green-500 : red-500

    // Line generator
    const line = d3
      .line<{ date: Date; value: number }>()
      .x((d) => xScale(d.date))
      .y((d) => yScale(d.value))
      .curve(d3.curveMonotoneX)

    // Add area fill
    const area = d3
      .area<{ date: Date; value: number }>()
      .x((d) => xScale(d.date))
      .y0(height)
      .y1((d) => yScale(d.value))
      .curve(d3.curveMonotoneX)

    // Add gradient
    const gradient = svg
      .append('defs')
      .append('linearGradient')
      .attr('id', 'portfolio-gradient')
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
      .attr('fill', 'url(#portfolio-gradient)')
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

    // Create tooltip group (always create, even if no portfolio)
    const tooltip = svg
      .append('g')
      .attr('class', 'tooltip')
      .style('opacity', 0)
      .style('pointer-events', 'none')

    const tooltipBg = tooltip
      .append('rect')
      .attr('rx', 4)
      .style('fill', isDarkMode ? 'rgba(17, 24, 39, 0.95)' : 'rgba(255, 255, 255, 0.95)')
      .style('stroke', isDarkMode ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)')
      .style('stroke-width', 1)

    const tooltipText = tooltip.append('text').style('font-size', '12px')

    // Add invisible overlay for mouse tracking (must be last to be on top)
    const overlay = svg
      .append('rect')
      .attr('class', 'hover-overlay')
      .attr('width', width)
      .attr('height', height)
      .style('fill', 'none')
      .style('pointer-events', 'all')
      .style('cursor', 'crosshair')

    // Mouse move handler
    overlay.on('mousemove', function(event) {
      const [mouseX] = d3.pointer(event, this)
      const date = xScale.invert(mouseX)
      
      // Find closest data point
      let closestPoint = dataWithDates[0]
      let minDistance = Math.abs(date.getTime() - closestPoint.date.getTime())
      
      for (const point of dataWithDates) {
        const distance = Math.abs(date.getTime() - point.date.getTime())
        if (distance < minDistance) {
          minDistance = distance
          closestPoint = point
        }
      }

      const x = xScale(closestPoint.date)
      const y = yScale(closestPoint.value)
      const pointProfit = closestPoint.value - 10000
      const pointProfitPercent = ((pointProfit / 10000) * 100).toFixed(2)
      const dateStr = d3.timeFormat('%b %d, %Y')(closestPoint.date)

      // Clear existing tspans
      tooltipText.selectAll('tspan').remove()

      // Add new tooltip content
      const dateTspan = tooltipText
        .append('tspan')
        .attr('x', 0)
        .attr('dy', '0')
        .style('fill', isDarkMode ? '#9ca3af' : '#6b7280')
        .style('font-size', '12px')
        .text(dateStr)

      const valueTspan = tooltipText
        .append('tspan')
        .attr('x', 0)
        .attr('dy', '16')
        .style('fill', isDarkMode ? '#f9fafb' : '#111827')
        .style('font-size', '14px')
        .style('font-weight', '600')
        .text(`$${closestPoint.value.toFixed(2)}`)

      const profitTspan = tooltipText
        .append('tspan')
        .attr('x', 0)
        .attr('dy', '16')
        .style('fill', pointProfit >= 0 ? '#10b981' : '#ef4444')
        .style('font-size', '12px')
        .style('font-weight', '600')
        .text(`${pointProfit >= 0 ? '+' : ''}$${pointProfit.toFixed(2)} (${pointProfitPercent}%)`)

      // Calculate tooltip dimensions
      const bbox = tooltipText.node()?.getBBox()
      if (bbox) {
        const padding = 8
        tooltipBg
          .attr('x', bbox.x - padding)
          .attr('y', bbox.y - padding)
          .attr('width', bbox.width + padding * 2)
          .attr('height', bbox.height + padding * 2)
      }

      // Position tooltip
      const tooltipX = Math.min(Math.max(x, 60), width - 120)
      const tooltipY = Math.max(y - 60, 20)
      
      tooltip
        .attr('transform', `translate(${tooltipX}, ${tooltipY})`)
        .style('opacity', 1)

      // Add or update hover dot
      let hoverDot = svg.selectAll('.hover-dot')
      if (hoverDot.empty()) {
        svg
          .append('circle')
          .attr('class', 'hover-dot')
          .attr('r', 5)
          .attr('fill', lineColor)
          .attr('stroke', '#fff')
          .attr('stroke-width', 2)
          .attr('cx', x)
          .attr('cy', y)
          .style('opacity', 1)
      } else {
        hoverDot
          .attr('cx', x)
          .attr('cy', y)
          .style('opacity', 1)
      }
    })

    overlay.on('mouseleave', () => {
      tooltip.style('opacity', 0)
      svg.selectAll('.hover-dot').style('opacity', 0)
    })
  }

  useEffect(() => {
    if (portfolioHistory.length > 0 && svgRef.current) {
      // Use requestAnimationFrame to ensure DOM is ready
      requestAnimationFrame(() => {
        drawChart()
      })
    }

    // Redraw on window resize
    const handleResize = () => {
      if (portfolioHistory.length > 0 && svgRef.current) {
        drawChart()
      }
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [portfolioHistory.length, portfolio?.totalValue])

  if (!portfolio) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          Portfolio Value Over Time
        </h2>
        <p className="text-gray-500 dark:text-gray-400">No portfolio data</p>
      </div>
    )
  }

  const profit = portfolio.totalValue - 10000
  const profitPercent = ((profit / 10000) * 100).toFixed(2)

  // Get latest value and percentage change
  const latestValue = portfolioHistory.length > 0 
    ? portfolioHistory[portfolioHistory.length - 1].value 
    : portfolio.totalValue
  const latestProfit = latestValue - 10000
  const latestProfitPercent = ((latestProfit / 10000) * 100).toFixed(2)

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Portfolio Value Over Time
        </h2>
        <div className="text-right">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Total Value</p>
            <p className="text-2xl font-semibold text-gray-900 dark:text-white">
              ${latestValue.toFixed(2)}
            </p>
          </div>
          <div className="mt-1">
            <p className="text-sm text-gray-600 dark:text-gray-400">Total Change</p>
            <p className={`text-xl font-semibold ${latestProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {latestProfit >= 0 ? '+' : ''}${latestProfit.toFixed(2)} ({latestProfitPercent}%)
            </p>
          </div>
        </div>
      </div>
      {portfolioHistory.length === 0 ? (
        <div className="w-full h-52 flex items-center justify-center">
          <p className="text-gray-500 dark:text-gray-400">No data yet. Start a simulation to see your portfolio history.</p>
        </div>
      ) : (
        <div className="w-full h-52 overflow-hidden">
          <svg ref={svgRef} className="w-full h-full" style={{ minHeight: '200px' }}></svg>
        </div>
      )}
    </div>
  )
}
