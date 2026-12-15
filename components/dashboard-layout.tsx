"use client"

import type React from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { motion, AnimatePresence } from "framer-motion"
import {
  BookOpen,
  Users,
  FileText,
  MessageSquare,
  ImageIcon,
  LogOut,
  Menu,
  X,
  Home,
  ShieldCheck,
  Search,
  Sun,
  Moon,
  GraduationCap,
  Sparkles,
  Layers,
  ExternalLink,
} from "lucide-react"
import { COLLECTIONS, DEFAULT_LEARNING_TRACKS, listDocuments, type LearningTrackRecord } from "@/lib/firebase/db"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/components/auth-provider"
import AuthGuard from "@/components/auth-guard"
import { Logo } from "@/components/ui/logo"
import { TrackLogo } from "@/components/ui/track-logo"
import { CommandPalette } from "@/components/command-palette"
import { ApplePageTransition } from "@/components/ui/motion"

const TRACK_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "zad-alrakb": BookOpen,
  ajdal: MessageSquare,
  alsakb: BookOpen,
  mortajez: FileText,
  fateh: Sparkles,
  janah: BookOpen,
  diplomas: GraduationCap,
}

const navigationItems = [
  { href: "/dashboard", icon: Home, label: "الرئيسية" },
  { href: "/dashboard/tracks", icon: Layers, label: "إدارة المسارات" },
  { href: "/dashboard/lecturers", icon: Users, label: "المحاضرون" },
  { href: "/dashboard/media", icon: ImageIcon, label: "المكتبة الإعلامية" },
  { href: "/dashboard/admins", icon: ShieldCheck, label: "إدارة المشرفين" },
]

interface DashboardLayoutProps {
  children: React.ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [tracks, setTracks] = useState<Omit<LearningTrackRecord, "id">[]>(DEFAULT_LEARNING_TRACKS)
  const pathname = usePathname()
  const router = useRouter()
  const { signOut, adminProfile, user } = useAuth()
  const { resolvedTheme, setTheme } = useTheme()

  useEffect(() => {
    setMounted(true)
    listDocuments<LearningTrackRecord>(COLLECTIONS.LEARNING_TRACKS)
      .then((docs) => {
        if (docs.length > 0) {
          setTracks([...docs].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)))
        }
      })
      .catch(() => {})
  }, [])

  const handleSignOut = async () => {
    await signOut()
    router.replace("/auth/login")
  }

  const isNavActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard" || pathname === "/dashboard/"
    return pathname.startsWith(href)
  }

  const SidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand Header */}
      <div className="flex items-center justify-between h-16 px-5 border-b border-border">
        <Link href="/dashboard" className="flex items-center gap-2.5" onClick={() => setSidebarOpen(false)}>
          <Logo width={32} height={32} />
        </Link>
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden rounded-full"
          onClick={() => setSidebarOpen(false)}
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div className="space-y-1">
          <p className="px-3 text-xs font-semibold text-muted-foreground mb-2">القائمة الرئيسية</p>
          {navigationItems.map((item) => {
            const active = isNavActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`relative flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-xl transition-colors ${
                  active ? "text-primary-foreground" : "text-foreground/80 hover:bg-secondary/80 hover:text-foreground"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-active-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-primary shadow-sm"
                  />
                )}
                <item.icon className="relative z-10 h-4 w-4 shrink-0" />
                <span className="relative z-10">{item.label}</span>
              </Link>
            )
          })}
        </div>

        {/* Learning Tracks */}
        <div className="space-y-1">
          <p className="px-3 text-xs font-semibold text-muted-foreground mb-2">المسارات التعليمية</p>
          {tracks.map((track) => {
            const TrackIcon = TRACK_ICONS[track.slug] || BookOpen
            const href = track.href || `/dashboard/track?slug=${track.slug}`
            const active = track.is_active && isNavActive(href.split("?")[0]) && (
              !href.includes("slug=") || (typeof window !== "undefined" && window.location.search.includes(track.slug))
            )

            return (
              <Link
                key={track.slug}
                href={href}
                onClick={() => setSidebarOpen(false)}
                className={`relative flex items-center justify-between px-3.5 py-2.5 text-sm font-medium rounded-xl transition-colors ${
                  active
                    ? "text-primary-foreground"
                    : track.is_active
                      ? "text-foreground/80 hover:bg-secondary/80 hover:text-foreground"
                      : "text-muted-foreground/60 hover:bg-secondary/50"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-active-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-primary shadow-sm"
                  />
                )}
                <div className="relative z-10 flex items-center gap-3">
                  <TrackLogo trackName={track.name} width={22} height={22} />
                  <span>{track.name}</span>
                </div>
                {!track.is_active ? (
                  <span className="relative z-10 text-[11px] bg-secondary px-2 py-0.5 rounded-full">مخفي</span>
                ) : (
                  <TrackIcon className="relative z-10 h-4 w-4 opacity-75" />
                )}
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Bottom Profile & Logout */}
      <div className="p-3 border-t border-border space-y-2">
        <div className="flex items-center gap-3 px-3 py-2 rounded-2xl bg-secondary/60">
          <div className="w-9 h-9 rounded-full bg-primary/15 text-primary font-bold flex items-center justify-center shrink-0">
            {(adminProfile?.name || user?.email || "أ")[0]?.toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold truncate">{adminProfile?.name || "المشرف"}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
        </div>

        <Button
          type="button"
          variant="ghost"
          onClick={handleSignOut}
          className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10 rounded-xl"
        >
          <LogOut className="h-4 w-4 ml-2" />
          تسجيل الخروج
        </Button>
      </div>
    </div>
  )

  return (
    <AuthGuard>
      <div className="min-h-screen bg-background flex">
        {/* Desktop Frosted Sidebar */}
        <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:fixed lg:inset-y-0 lg:right-0 z-30 ios-glass backdrop-blur-xl backdrop-saturate-150 border-l border-border">
          {SidebarContent}
        </aside>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {sidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSidebarOpen(false)}
                className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
              />
              <motion.aside
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", stiffness: 360, damping: 32 }}
                className="fixed inset-y-0 right-0 z-50 w-72 ios-glass backdrop-blur-xl backdrop-saturate-150 border-l border-border lg:hidden"
              >
                {SidebarContent}
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col lg:pr-72 min-w-0">
          {/* Top Glass Header */}
          <header className="sticky top-0 z-20 h-16 ios-glass backdrop-blur-xl backdrop-saturate-150 border-b border-border px-4 sm:px-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1 max-w-md">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden rounded-xl"
              >
                <Menu className="h-5 w-5" />
              </Button>

              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                className="flex-1 flex items-center justify-between gap-2 px-3.5 py-2 rounded-2xl bg-secondary/80 hover:bg-secondary text-muted-foreground text-sm transition-colors border border-border/60"
              >
                <span className="flex items-center gap-2">
                  <Search className="h-4 w-4" />
                  <span>بحث سريع أو انتقال...</span>
                </span>
                <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 text-[11px] font-medium bg-card rounded-lg border border-border">
                  Ctrl+K
                </kbd>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <Link href="/">
                <Button variant="outline" size="sm" className="hidden sm:inline-flex rounded-2xl">
                  <ExternalLink className="h-4 w-4 ml-1" />
                  الموقع العام
                </Button>
              </Link>
              {mounted && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                  className="rounded-2xl"
                  title={resolvedTheme === "dark" ? "الوضع النهاري" : "الوضع الليلي"}
                >
                  {resolvedTheme === "dark" ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5" />}
                </Button>
              )}
            </div>
          </header>

          {/* Page Content */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
              <ApplePageTransition>{children}</ApplePageTransition>
            </div>
          </main>
        </div>

        <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
      </div>
    </AuthGuard>
  )
}
