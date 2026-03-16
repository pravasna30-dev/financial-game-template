'use client'

import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export interface Toast {
  id: string
  symbol: string
  headline: string
  sentiment: number // price_change_percent
}

interface ToastContainerProps {
  toasts: Toast[]
  onRemove: (id: string) => void
}

export default function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-md">
      <AnimatePresence>
        {toasts.map((toast) => {
          const isPositive = toast.sentiment > 0
          const isNegative = toast.sentiment < 0
          const bgColor = isPositive
            ? 'bg-green-500'
            : isNegative
            ? 'bg-red-500'
            : 'bg-gray-500'

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 100, scale: 0.8 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, scale: 0.8 }}
              transition={{ duration: 0.3 }}
              className={`${bgColor} text-white rounded-lg shadow-lg p-4 cursor-pointer`}
              onClick={() => onRemove(toast.id)}
            >
              <div className="flex items-start gap-2">
                <span className="font-bold text-sm">{toast.symbol}</span>
                <span className="flex-1 text-sm">{toast.headline}</span>
              </div>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
