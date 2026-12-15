"use client"

import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

export interface TelegramTabItem {
  value: string
  label: string
  count?: number
}

interface TelegramFolderTabsProps {
  items: TelegramTabItem[]
  value: string
  onChange: (val: string) => void
  layoutId?: string
  className?: string
}

export function TelegramFolderTabs({
  items,
  value,
  onChange,
  layoutId = "telegram-tab-pill",
  className,
}: TelegramFolderTabsProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-2xl bg-secondary/80 p-1 backdrop-blur-md border border-border overflow-x-auto max-w-full",
        className
      )}
    >
      {items.map((item) => {
        const active = item.value === value
        return (
          <button
            key={item.value}
            type="button"
            onClick={() => onChange(item.value)}
            className={cn(
              "relative px-4 py-1.5 text-sm font-medium rounded-xl transition-colors whitespace-nowrap flex items-center gap-1.5",
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-xl bg-card shadow-sm border border-border/60"
              />
            )}
            <span className="relative z-10">{item.label}</span>
            {typeof item.count === "number" && (
              <span
                className={cn(
                  "relative z-10 text-xs px-1.5 py-0.2 rounded-full",
                  active ? "bg-primary/15 text-primary font-semibold" : "bg-muted text-muted-foreground"
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
