"use client"

import type React from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, LogIn, Compass, Users, ImageIcon, Home } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { Logo } from "@/components/ui/logo"
import { useAuth } from "@/components/auth-provider"
import { ApplePageTransition } from "@/components/ui/motion"

const PUBLIC_NAV = [
  { href: "/", label: "الرئيسية", icon: Home },
  { href: "/explore", label: "استكشاف المسارات", icon: Compass },
  { href: "/explore?track=lecturers", label: "المحاضرون", icon: Users },
  { href: "/explore?track=media", label: "المكتبة الإعلامية", icon: ImageIcon },
]

export function PublicShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { user, adminProfile } = useAuth()

  const isAdmin = Boolean(user && adminProfile?.is_active)

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-30 h-16 ios-glass backdrop-blur-xl backdrop-saturate-150 border-b border-border">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <Link href="/" className="shrink-0">
            <Logo width={30} height={30} />
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {PUBLIC_NAV.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith("/explore") && item.href === "/explore"
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-sm font-medium transition-colors ${
                    active ? "bg-primary/12 text-primary" : "text-foreground/80 hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />

            <Link href={isAdmin ? "/dashboard" : "/auth/login"}>
              <Button size="sm" variant={isAdmin ? "default" : "outline"} className="rounded-2xl">
                {isAdmin ? (
                  <>
                    <LayoutDashboard className="h-4 w-4 ml-1" />
                    لوحة التحكم
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4 ml-1" />
                    دخول المشرفين
                  </>
                )}
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <ApplePageTransition>{children}</ApplePageTransition>
      </main>

      <footer className="border-t border-border bg-card/60 backdrop-blur-md py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-muted-foreground">
          <p>منصة أفراس التعليمية — محتوى معرفي متاح للجميع</p>
          <div className="flex items-center gap-4">
            <Link href="/explore" className="hover:text-primary transition-colors">
              تصفح المسارات
            </Link>
            <Link href="/auth/login" className="hover:text-primary transition-colors">
              بوابة الإدارة
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
