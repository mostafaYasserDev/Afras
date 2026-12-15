"use client"

import type React from "react"
import { motion, type HTMLMotionProps } from "framer-motion"

export const appleSpring = {
  type: "spring" as const,
  stiffness: 380,
  damping: 30,
  mass: 0.9,
}

export function ApplePageTransition({
  children,
  className = "",
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function AppleCardMotion({
  children,
  index = 0,
  className = "",
  ...props
}: HTMLMotionProps<"div"> & { index?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ ...appleSpring, delay: Math.min(index * 0.035, 0.25) }}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="ios-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="h-5 w-2/3 rounded-lg bg-muted animate-pulse" />
            <div className="h-6 w-14 rounded-full bg-muted animate-pulse" />
          </div>
          <div className="space-y-2">
            <div className="h-3.5 w-full rounded-md bg-muted animate-pulse" />
            <div className="h-3.5 w-4/5 rounded-md bg-muted animate-pulse" />
          </div>
          <div className="flex justify-between pt-3 border-t border-border">
            <div className="h-8 w-20 rounded-xl bg-muted animate-pulse" />
            <div className="h-8 w-20 rounded-xl bg-muted animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  )
}
