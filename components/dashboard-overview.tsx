"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  BookOpen,
  Users,
  FileText,
  MessageSquare,
  ImageIcon,
  GraduationCap,
  Plus,
  Clock,
  ArrowLeft,
  Sparkles,
} from "lucide-react"
import { TrackLogo } from "@/components/ui/track-logo"
import { AppleCardMotion } from "@/components/ui/motion"
import { Skeleton } from "@/components/ui/skeleton"
import {
  COLLECTIONS,
  DEFAULT_LEARNING_TRACKS,
  countDocuments,
  listDocuments,
  type LearningTrackRecord,
} from "@/lib/firebase/db"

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

interface RecentItem {
  id: string
  title: string
  typeLabel: string
  href: string
  created_at?: string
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
  const [tracks, setTracks] = useState<Omit<LearningTrackRecord, "id">[]>(DEFAULT_LEARNING_TRACKS)
  const [trackContentCounts, setTrackContentCounts] = useState<Record<string, number>>({})
  const [recent, setRecent] = useState<RecentItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function loadStats() {
      try {
        const [
          courses,
          lecturers,
          articles,
          transcripts,
          meetings,
          fateh,
          diplomas,
          media,
          latestCourses,
          latestMeetings,
          latestArticles,
          latestDiplomas,
          trackDocs,
          trackContentDocs,
        ] = await Promise.all([
          countDocuments(COLLECTIONS.ZAD_COURSES),
          countDocuments(COLLECTIONS.LECTURERS),
          countDocuments(COLLECTIONS.MORTAJEZ_ARTICLES),
          countDocuments(COLLECTIONS.MORTAJEZ_TRANSCRIPTS),
          countDocuments(COLLECTIONS.AJDAL_MEETINGS),
          countDocuments(COLLECTIONS.FATEH_CONTENT),
          countDocuments(COLLECTIONS.SPECIAL_DIPLOMAS),
          countDocuments(COLLECTIONS.MEDIA_LIBRARY),
          listDocuments<any>(COLLECTIONS.ZAD_COURSES, { orderByField: "created_at", orderDirection: "desc", limitCount: 3 }),
          listDocuments<any>(COLLECTIONS.AJDAL_MEETINGS, { orderByField: "created_at", orderDirection: "desc", limitCount: 3 }),
          listDocuments<any>(COLLECTIONS.MORTAJEZ_ARTICLES, { orderByField: "created_at", orderDirection: "desc", limitCount: 3 }),
          listDocuments<any>(COLLECTIONS.SPECIAL_DIPLOMAS, { orderByField: "created_at", orderDirection: "desc", limitCount: 3 }),
          listDocuments<LearningTrackRecord>(COLLECTIONS.LEARNING_TRACKS),
          listDocuments<any>(COLLECTIONS.TRACK_CONTENT),
        ])

        if (!active) return

        setCounts({ courses, lecturers, articles, transcripts, meetings, fateh, diplomas, media })
        if (trackDocs.length > 0) {
          setTracks([...trackDocs].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)))
        }
        const tcMap: Record<string, number> = {}
        for (const item of trackContentDocs) {
          if (item.track_slug) tcMap[item.track_slug] = (tcMap[item.track_slug] || 0) + 1
        }
        setTrackContentCounts(tcMap)

        const merged: RecentItem[] = [
          ...latestCourses.map((c) => ({
            id: `c-${c.id}`,
            title: c.title,
            typeLabel: "دورة زاد الركب",
            href: `/dashboard/zad-alrakb/lectures?courseId=${c.id}`,
            created_at: c.created_at,
          })),
          ...latestMeetings.map((m) => ({
            id: `m-${m.id}`,
            title: m.title,
            typeLabel: "لقاء الأجدل",
            href: `/dashboard/ajdal/edit?id=${m.id}`,
            created_at: m.created_at,
          })),
          ...latestArticles.map((a) => ({
            id: `a-${a.id}`,
            title: a.title,
            typeLabel: "مقال المرتجز",
            href: `/dashboard/mortajez/detail?id=${a.id}&type=article`,
            created_at: a.created_at,
          })),
          ...latestDiplomas.map((d) => ({
            id: `d-${d.id}`,
            title: d.title,
            typeLabel: "دبلومة خاصة",
            href: `/dashboard/diplomas/detail?id=${d.id}`,
            created_at: d.created_at,
          })),
        ]
          .sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")))
          .slice(0, 6)

        setRecent(merged)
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
      color: "text-sky-500",
      bgColor: "bg-sky-500/10",
      href: "/dashboard/zad-alrakb",
    },
    {
      title: "المحاضرون",
      value: counts.lecturers,
      description: "محاضر مسجل",
      icon: Users,
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/10",
      href: "/dashboard/lecturers",
    },
    {
      title: "مجلة المرتجز",
      value: counts.articles + counts.transcripts,
      description: `${counts.articles} مقال • ${counts.transcripts} تفريغ`,
      icon: FileText,
      color: "text-violet-500",
      bgColor: "bg-violet-500/10",
      href: "/dashboard/mortajez",
    },
    {
      title: "لقاءات الأجدل",
      value: counts.meetings,
      description: "لقاء حواري",
      icon: MessageSquare,
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
      href: "/dashboard/ajdal",
    },
    {
      title: "المكتبة الإعلامية",
      value: counts.media,
      description: "ملف إعلامي",
      icon: ImageIcon,
      color: "text-teal-500",
      bgColor: "bg-teal-500/10",
      href: "/dashboard/media",
    },
    {
      title: "الدبلومات الخاصة",
      value: counts.diplomas,
      description: "دبلوم متخصص",
      icon: GraduationCap,
      color: "text-indigo-500",
      bgColor: "bg-indigo-500/10",
      href: "/dashboard/diplomas",
    },
  ]

  const getTrackCount = (slug: string) => {
    switch (slug) {
      case "zad-alrakb":
        return { count: counts.courses, unit: "دورات" }
      case "ajdal":
        return { count: counts.meetings, unit: "لقاءات" }
      case "mortajez":
        return { count: counts.articles + counts.transcripts, unit: "مواد" }
      case "fateh":
        return { count: counts.fateh, unit: "محتوى" }
      case "diplomas":
        return { count: counts.diplomas, unit: "دبلومات" }
      default:
        return { count: trackContentCounts[slug] || 0, unit: "مواد" }
    }
  }

  const quickActions = [
    { label: "دورة زاد الركب", href: "/dashboard/zad-alrakb/add" },
    { label: "لقاء الأجدل", href: "/dashboard/ajdal/add" },
    { label: "مقال / تفريغ", href: "/dashboard/mortajez/add" },
    { label: "محاضر جديد", href: "/dashboard/lecturers/add" },
  ]

  return (
    <div className="space-y-6">
      {/* Telegram / iOS Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-[#1c2b3a] via-[#172330] to-[#0f1720] p-6 sm:p-8 text-white shadow-lg border border-white/10">
        <div className="absolute -left-16 -top-16 w-56 h-56 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-medium text-sky-300 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              لوحة تحكم أفراس
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">مرحباً بك في مساحة الإدارة</h1>
            <p className="text-sm sm:text-base text-white/75">
              إدارة متكاملة وسريعة للمسارات التعليمية والمحاضرين والمكتبة الإعلامية
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {quickActions.map((act) => (
              <Link
                key={act.href}
                href={act.href}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white/10 hover:bg-primary text-white text-xs sm:text-sm font-medium backdrop-blur-md border border-white/10 transition-all active:scale-[0.97]"
              >
                <Plus className="h-3.5 w-3.5" />
                {act.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat, idx) => (
          <AppleCardMotion key={stat.title} index={idx}>
            <Link href={stat.href} className="block ios-card p-5 hover:border-primary/40">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  {loading ? (
                    <Skeleton className="h-8 w-16 my-1" />
                  ) : (
                    <p className="text-3xl font-bold tracking-tight">{stat.value}</p>
                  )}
                  <p className="text-xs text-muted-foreground">{stat.description}</p>
                </div>
                <div className={`p-3.5 rounded-2xl ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </Link>
          </AppleCardMotion>
        ))}
      </div>

      {/* Learning Tracks + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tracks */}
        <div className="lg:col-span-2 ios-card p-6 space-y-4">
          <div>
            <h2 className="text-xl font-bold">المسارات التعليمية</h2>
            <p className="text-sm text-muted-foreground">وصول سريع إلى مسارات المنصة</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {tracks.map((track) => {
              const info = getTrackCount(track.slug)
              const href = track.href || `/dashboard/track?slug=${track.slug}`
              return (
                <Link key={track.slug} href={href}>
                  <div
                    className={`flex items-center justify-between p-4 rounded-2xl border border-border transition-all ${
                      !track.is_active
                        ? "opacity-55 bg-secondary/30 hover:bg-secondary/60"
                        : "bg-secondary/40 hover:bg-secondary/80 hover:border-primary/40 active:scale-[0.98]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <TrackLogo trackName={track.name} width={26} height={26} />
                      <div>
                        <h3 className="font-semibold text-base">{track.name}</h3>
                        <p className="text-xs text-muted-foreground">
                          {loading ? "..." : `${info.count} ${info.unit}`} {!track.is_active ? "• مخفي عن الزوار" : ""}
                        </p>
                      </div>
                    </div>
                    <ArrowLeft className="h-4 w-4 text-muted-foreground" />
                  </div>
                </Link>
              )
            })}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="ios-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">أحدث الإضافات</h2>
              <p className="text-sm text-muted-foreground">آخر العناصر المسجلة في Firestore</p>
            </div>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </div>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : recent.length === 0 ? (
            <div className="text-center py-10 text-sm text-muted-foreground">
              لا توجد إضافات بعد. ابدأ بإضافة أول دورة أو مقال!
            </div>
          ) : (
            <div className="ios-inset-group">
              {recent.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="flex items-center justify-between px-4 py-3 hover:bg-secondary/60 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.typeLabel}</p>
                  </div>
                  <ArrowLeft className="h-4 w-4 text-muted-foreground shrink-0 mr-2" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
