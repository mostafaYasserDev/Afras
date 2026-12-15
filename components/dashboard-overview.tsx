"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, Users, FileText, MessageSquare, ImageIcon, GraduationCap, Loader2 } from "lucide-react"
import { TrackLogo } from "@/components/ui/track-logo"
import { COLLECTIONS, countDocuments } from "@/lib/firebase/db"

interface OverviewCounts {
  courses: number
  lecturers: number
  articles: number
  transcripts: number
  meetings: number
  fateh: number
  diplomas: number
  media: number
}

const INITIAL_COUNTS: OverviewCounts = {
  courses: 0,
  lecturers: 0,
  articles: 0,
  transcripts: 0,
  meetings: 0,
  fateh: 0,
  diplomas: 0,
  media: 0,
}

export default function DashboardOverview() {
  const [counts, setCounts] = useState<OverviewCounts>(INITIAL_COUNTS)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function loadStats() {
      try {
        const [courses, lecturers, articles, transcripts, meetings, fateh, diplomas, media] =
          await Promise.all([
            countDocuments(COLLECTIONS.ZAD_COURSES),
            countDocuments(COLLECTIONS.LECTURERS),
            countDocuments(COLLECTIONS.MORTAJEZ_ARTICLES),
            countDocuments(COLLECTIONS.MORTAJEZ_TRANSCRIPTS),
            countDocuments(COLLECTIONS.AJDAL_MEETINGS),
            countDocuments(COLLECTIONS.FATEH_CONTENT),
            countDocuments(COLLECTIONS.SPECIAL_DIPLOMAS),
            countDocuments(COLLECTIONS.MEDIA_LIBRARY),
          ])
        if (active) {
          setCounts({ courses, lecturers, articles, transcripts, meetings, fateh, diplomas, media })
        }
      } catch (err) {
        console.error("Failed to load overview stats:", err)
      } finally {
        if (active) setLoading(false)
      }
    }
    loadStats()
    return () => {
      active = false
    }
  }, [])

  const stats = [
    {
      title: "دورات زاد الركب",
      value: counts.courses,
      description: "دورة مسجلة",
      icon: BookOpen,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "المحاضرين",
      value: counts.lecturers,
      description: "محاضر مسجل",
      icon: Users,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "مقالات وتفريغات المرتجز",
      value: counts.articles + counts.transcripts,
      description: `${counts.articles} مقال و ${counts.transcripts} تفريغ`,
      icon: FileText,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      title: "لقاءات الأجدل",
      value: counts.meetings,
      description: "لقاء حواري",
      icon: MessageSquare,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
    {
      title: "المكتبة الإعلامية",
      value: counts.media,
      description: "ملف إعلامي",
      icon: ImageIcon,
      color: "text-teal-600",
      bgColor: "bg-teal-50",
    },
    {
      title: "الدبلومات الخاصة",
      value: counts.diplomas,
      description: "دبلوم متخصص",
      icon: GraduationCap,
      color: "text-indigo-600",
      bgColor: "bg-indigo-50",
    },
  ]

  const learningTracks = [
    { id: 1, name: "زاد الركب", count: counts.courses, unit: "دورات", href: "/dashboard/zad-alrakb", disabled: false },
    { id: 2, name: "الأجدل", count: counts.meetings, unit: "لقاءات", href: "/dashboard/ajdal", disabled: false },
    { id: 3, name: "السكب", count: 0, unit: "قريباً", href: "#", disabled: true },
    { id: 4, name: "مجلة المرتجز", count: counts.articles + counts.transcripts, unit: "مواد", href: "/dashboard/mortajez", disabled: false },
    { id: 5, name: "فاتح", count: counts.fateh, unit: "محتوى", href: "/dashboard/fateh", disabled: false },
    { id: 6, name: "جناح", count: 0, unit: "قريباً", href: "#", disabled: true },
    { id: 7, name: "الدبلومات الخاصة", count: counts.diplomas, unit: "دبلومات", href: "/dashboard/diplomas", disabled: false },
  ]

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#111812] to-[#1a2a1a] rounded-lg p-6 text-white flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: "Zain, sans-serif" }}>
            مرحباً بك في لوحة التحكم
          </h1>
          <p className="text-lg text-gray-200" style={{ fontFamily: "Zain, sans-serif" }}>
            إدارة المحتوى التعليمي والمسارات الأكاديمية لأفراس
          </p>
        </div>
        {loading && <Loader2 className="h-6 w-6 animate-spin text-white/80" />}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-gray-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-base font-medium text-gray-600" style={{ fontFamily: "Zain, sans-serif" }}>
                    {stat.title}
                  </p>
                  <p className="text-3xl font-bold text-[#111812]" style={{ fontFamily: "Zain, sans-serif" }}>
                    {loading ? "..." : stat.value}
                  </p>
                  <p className="text-sm text-gray-500" style={{ fontFamily: "Zain, sans-serif" }}>
                    {stat.description}
                  </p>
                </div>
                <div className={`p-3 rounded-full ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-gray-200">
        <CardHeader>
          <CardTitle className="text-xl text-[#111812]" style={{ fontFamily: "Zain, sans-serif" }}>
            المسارات التعليمية
          </CardTitle>
          <CardDescription className="text-base" style={{ fontFamily: "Zain, sans-serif" }}>
            نظرة عامة على المسارات التعليمية والوصول السريع
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {learningTracks.map((track) => {
              const cardContent = (
                <div
                  className={`p-4 rounded-lg border border-gray-200 transition-shadow ${
                    track.disabled ? "opacity-50 cursor-not-allowed" : "hover:shadow-md bg-white"
                  }`}
                >
                  <div className="flex items-center mb-3">
                    <TrackLogo trackName={track.name} width={28} height={28} className="ml-3" />
                    <h3 className="text-lg font-semibold text-[#111812]" style={{ fontFamily: "Zain, sans-serif" }}>
                      {track.name}
                    </h3>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-base text-gray-500" style={{ fontFamily: "Zain, sans-serif" }}>
                      {track.disabled ? track.unit : `${loading ? "..." : track.count} ${track.unit}`}
                    </span>
                    <BookOpen className="h-4 w-4 text-gray-400" />
                  </div>
                </div>
              )

              if (track.disabled) {
                return <div key={track.id}>{cardContent}</div>
              }

              return (
                <Link key={track.id} href={track.href}>
                  {cardContent}
                </Link>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
