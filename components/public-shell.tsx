"use client"

import type React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Compass, Home } from "lucide-react"
import { Logo } from "@/components/ui/logo"
import { ThemeToggle } from "@/components/theme-toggle"
import { ApplePageTransition } from "@/components/ui/motion"

const PUBLIC_NAV = [
  { href: "/", label: "الرئيسية", icon: Home },
  { href: "/explore", label: "استكشاف المسارات", icon: Compass },
]

export function PublicShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-30 h-16 ios-glass backdrop-blur-xl backdrop-saturate-150 border-b border-border">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <Link href="/" className="shrink-0">
            <Logo width={30} height={30} />
          </Link>

          <nav className="flex items-center gap-1">
            {PUBLIC_NAV.map((item) => {
              const active = item.href === "/" ? pathname === "/" || pathname === "" : pathname.startsWith("/explore")
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-sm font-medium transition-colors ${
                    active ? "bg-primary/12 text-primary" : "text-foreground/80 hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 pb-12">
        <ApplePageTransition>{children}</ApplePageTransition>
      </main>

      <footer className="border-t border-border bg-card/60 backdrop-blur-md py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p className="font-medium">منصة أفراس التعليمية — المعرفة الأصيلة بروح عصرية</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/explore?track=zad-alrakb" className="hover:text-foreground transition-colors">
              زاد الركب
            </Link>
            <Link href="/explore?track=ajdal" className="hover:text-foreground transition-colors">
              الأجدل
            </Link>
            <Link href="/explore?track=mortajez" className="hover:text-foreground transition-colors">
              المرتجز
            </Link>
            <Link href="/explore?track=diplomas" className="hover:text-foreground transition-colors">
              الدبلومات
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
