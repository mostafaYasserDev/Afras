"use client"

import type React from "react"
import { TrackLogo } from "@/components/ui/track-logo"
import { getTrackTheme } from "@/lib/tracks-theme"

interface TrackBannerHeaderProps {
  trackSlug: string
  title?: string
  subtitle?: string
  actions?: React.ReactNode
}

export function TrackBannerHeader({ trackSlug, title, subtitle, actions }: TrackBannerHeaderProps) {
  const theme = getTrackTheme(trackSlug)

  return (
    <div
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-l ${theme.gradient} p-6 sm:p-7 text-white shadow-md border border-white/10`}
    >
      <div className="absolute -left-16 -top-16 w-48 h-48 rounded-full bg-white/10 blur-2xl pointer-events-none" />
      <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-white/95 rounded-2xl p-2 shadow-sm shrink-0">
            <TrackLogo trackName={theme.name} width={36} height={36} className="!bg-transparent !p-0" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{title || theme.name}</h1>
            <p className="text-sm sm:text-base text-white/80 mt-0.5">{subtitle || theme.tagline}</p>
          </div>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
      </div>
    </div>
  )
}
