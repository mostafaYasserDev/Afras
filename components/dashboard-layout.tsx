"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { BookOpen, Users, FileText, MessageSquare, ImageIcon, LogOut, Menu, X, Home, ShieldCheck } from "lucide-react"
import { useAuth } from "@/components/auth-provider"
import AuthGuard from "@/components/auth-guard"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Logo } from "@/components/ui/logo"
import { TrackLogo } from "@/components/ui/track-logo"

const learningTracks = [
  { id: 1, name: "زاد الركب", color: "#194569" },
  { id: 2, name: "الأجدل", color: "#400d12" },
  { id: 3, name: "السكب", color: "#00441f", disabled: true },
  { id: 4, name: "مجلة المرتجز", color: "#58595b" },
  { id: 5, name: "فاتح", color: "#625ac4" },
  { id: 6, name: "جناح", color: "#229799", disabled: true },
  { id: 7, name: "الدبلومات الخاصة", color: "#8B5CF6" },
] as const

const navigationItems = [
  { href: "/dashboard", icon: Home, label: "الرئيسية" },
  { href: "/dashboard/lecturers", icon: Users, label: "المحاضرين" },
  { href: "/dashboard/media", icon: ImageIcon, label: "المكتبة الإعلامية" },
  { href: "/dashboard/admins", icon: ShieldCheck, label: "إدارة المشرفين" },
]

interface DashboardLayoutProps {
  children: React.ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const { signOut } = useAuth()

  const handleSignOut = async () => {
    await signOut()
    router.replace("/auth/login")
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#f1f1f1] flex">
      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 right-0 z-50 w-80 bg-[#111812] transform ${sidebarOpen ? "translate-x-0" : "translate-x-full"} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-700">
          {/* Afras Logo */}
          <Logo width={36} height={36} />
          <Button
            variant="ghost"
            size="sm"
            className="lg:hidden text-white hover:bg-gray-700"
            onClick={() => setSidebarOpen(false)}
            style={{ fontFamily: 'Zain, sans-serif' }}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <nav className="mt-8 px-4">
          {/* Main Navigation */}
          <div className="flex flex-col h-full">
            <div className="flex-1 space-y-2">
              {navigationItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch
                  className={`flex items-center px-3 py-2 text-base font-medium rounded-md transition-colors ${
                    pathname === item.href
                      ? "bg-gray-800 text-white"
                      : "text-gray-300 hover:bg-gray-700 hover:text-white"
                  }`}
                  style={{ fontFamily: 'Zain, sans-serif' }}
                >
                  <item.icon className="ml-3 h-5 w-5" />
                  {item.label}
                </Link>
              ))}
            </div>

            {/* Learning Tracks Section */}
            <div className="mt-8">
              <h3 className="px-4 text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4" style={{ fontFamily: 'Zain, sans-serif' }}>
                المسارات التعليمية
              </h3>
              <div className="space-y-2">
                {learningTracks.map((track) => {
                  let href = "#"
                  let isActive = false
                  let icon = null as React.ReactNode

                  if (track.id === 1) { // زاد الركب
                    href = "/dashboard/zad-alrakb"
                    isActive = pathname.startsWith("/dashboard/zad-alrakb")
                    icon = <BookOpen className="h-4 w-4 mr-2 text-gray-400" />
                  } else if (track.id === 2) { // الأجدل
                    href = "/dashboard/ajdal"
                    isActive = pathname.startsWith("/dashboard/ajdal")
                    icon = <MessageSquare className="h-4 w-4 mr-2 text-gray-400" />
                  } else if (track.id === 4) { // مجلة المرتجز
                    href = "/dashboard/mortajez"
                    isActive = pathname.startsWith("/dashboard/mortajez")
                    icon = <FileText className="h-4 w-4 mr-2 text-gray-400" />
                  } else if (track.id === 5) { // فاتح
                    href = "/dashboard/fateh"
                    isActive = pathname.startsWith("/dashboard/fateh")
                    icon = <BookOpen className="h-4 w-4 mr-2 text-gray-400" />
                  } else if (track.id === 7) { // الدبلومات الخاصة
                    href = "/dashboard/diplomas"
                    isActive = pathname.startsWith("/dashboard/diplomas")
                    icon = <BookOpen className="h-4 w-4 mr-2 text-gray-400" />
                  }

                  const disabled = Boolean((track as any).disabled)

                  const baseClasses = `flex items-center px-4 py-3 text-base font-medium rounded-lg transition-colors`
                  const activeClasses = isActive ? "bg-gray-800 text-white" : "text-gray-300 hover:bg-gray-700 hover:text-white"
                  const disabledClasses = "opacity-50 cursor-not-allowed text-gray-500"

                  const content = (
                    <div className={`${baseClasses} ${disabled ? disabledClasses : activeClasses}`} style={{ fontFamily: 'Zain, sans-serif' }}>
                      <TrackLogo trackName={track.name} width={24} height={24} className="ml-3" />
                      {track.name}
                      {icon}
                    </div>
                  )

                  if (disabled) {
                    return (
                      <div key={track.id} aria-disabled className="select-none">
                        {content}
                      </div>
                    )
                  }

                  return (
                    <Link key={track.id} href={href} prefetch>
                      {content}
                    </Link>
                  )
                })}
              </div>
            </div>
          </div>
        </nav>

        {/* Logout Button */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <Button
            type="button"
            variant="ghost"
            onClick={handleSignOut}
            className="w-full text-gray-300 hover:bg-gray-700 hover:text-white"
            style={{ fontFamily: 'Zain, sans-serif' }}
          >
            <LogOut className="h-5 w-5 ml-2" />
            تسجيل الخروج
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Mobile Header */}
        <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(true)}
              className="text-gray-600"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <Logo width={32} height={32} className="text-[#111812]" />
          </div>
        </div>

        {/* Page Content */}
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
    </AuthGuard>
  )
}
