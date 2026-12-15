"use client"

import { motion } from "framer-motion"
import { Check } from "lucide-react"
import { Input } from "@/components/ui/input"

const PRESET_COLORS = [
  { hex: "#2aabee", label: "أزرق تليجرام" },
  { hex: "#194569", label: "كحلي زاد الركب" },
  { hex: "#7a1c24", label: "عنابي الأجدل" },
  { hex: "#0b6e35", label: "زمردي السكب" },
  { hex: "#58595b", label: "رمادي المرتجز" },
  { hex: "#625ac4", label: "نيلي فاتح" },
  { hex: "#229799", label: "تركوازي جناح" },
  { hex: "#8B5CF6", label: "بنفسجي الدبلومات" },
  { hex: "#e11d48", label: "وردي عميق" },
  { hex: "#d97706", label: "كهرماني" },
  { hex: "#0f766e", label: "أخضر داكن" },
  { hex: "#334155", label: "رمادي صخري" },
]

interface ColorPickerProps {
  value: string
  onChange: (color: string) => void
  id?: string
}

export function ColorPicker({ value, onChange, id }: ColorPickerProps) {
  const normalized = (value || "#2aabee").toLowerCase()

  return (
    <div className="space-y-2.5 p-3 rounded-2xl bg-secondary/40 border border-border">
      <div className="flex flex-wrap gap-2">
        {PRESET_COLORS.map((c) => {
          const active = normalized === c.hex.toLowerCase()
          return (
            <motion.button
              key={c.hex}
              type="button"
              whileTap={{ scale: 0.88 }}
              whileHover={{ scale: 1.1 }}
              onClick={() => onChange(c.hex)}
              title={c.label}
              aria-label={c.label}
              className="relative size-8 rounded-full flex items-center justify-center shadow-xs transition-shadow"
              style={{
                backgroundColor: c.hex,
                boxShadow: active ? `0 0 0 2px var(--card), 0 0 0 4px ${c.hex}` : undefined,
              }}
            >
              {active && <Check className="h-4 w-4 text-white drop-shadow" />}
            </motion.button>
          )
        })}
      </div>

      <div className="flex items-center gap-2 pt-1">
        <span
          className="size-7 rounded-xl border border-border shrink-0 shadow-xs"
          style={{ backgroundColor: value || "#2aabee" }}
        />
        <Input
          id={id}
          dir="ltr"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="#2aabee"
          className="h-8 text-xs text-left font-mono rounded-xl"
        />
      </div>
    </div>
  )
}
