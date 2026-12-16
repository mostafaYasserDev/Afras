"use client"

import { useEffect, useState, useCallback } from "react"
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
  Database,
  Loader2,
  CheckCircle2,
  EyeOff,
  Download,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { LogoOnly } from "@/components/ui/logo"
import { TrackLogo } from "@/components/ui/track-logo"
import { AppleCardMotion } from "@/components/ui/motion"
import { Skeleton } from "@/components/ui/skeleton"
import {
  COLLECTIONS,
  DEFAULT_LEARNING_TRACKS,
  listDocuments,
  type LearningTrackRecord,
} from "@/lib/firebase/db"
import { getTrackTheme } from "@/lib/tracks-theme"
import { seedDemoData } from "@/lib/firebase/seed-demo"
import { toast } from "sonner"

interface TrackStats {
  total: number
  published: number
}

interface RecentItem {
  id: string
  title: string
  typeLabel: string
  color: string
  href: string
  isPublished: boolean
  created_at?: string
}

export default function DashboardOverview() {
  const [tracks, setTracks] = useState<Omit<LearningTrackRecord, "id">[]>(DEFAULT_LEARNING_TRACKS)
  const [trackStats, setTrackStats] = useState<Record<string, TrackStats>>({})
  const [summary, setSummary] = useState({ totalItems: 0, publishedItems: 0, lecturers: 0, media: 0 })
  const [recent, setRecent] = useState<RecentItem[]>([])
  const [loading, setLoading] = useState(true)
  const [seeding, setSeeding] = useState(false)
  const [exporting, setExporting] = useState(false)

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    try {
      const [
        trackDocs,
        courses,
        lectures,
        meetings,
        articles,
        transcripts,
        fateh,
        diplomas,
        trackContent,
        lecturers,
        media,
      ] = await Promise.all([
        listDocuments<LearningTrackRecord>(COLLECTIONS.LEARNING_TRACKS),
        listDocuments<any>(COLLECTIONS.ZAD_COURSES, { orderByField: "created_at", orderDirection: "desc" }),
        listDocuments<any>(COLLECTIONS.ZAD_LECTURES),
        listDocuments<any>(COLLECTIONS.AJDAL_MEETINGS, { orderByField: "created_at", orderDirection: "desc" }),
        listDocuments<any>(COLLECTIONS.MORTAJEZ_ARTICLES, { orderByField: "created_at", orderDirection: "desc" }),
        listDocuments<any>(COLLECTIONS.MORTAJEZ_TRANSCRIPTS, { orderByField: "created_at", orderDirection: "desc" }),
        listDocuments<any>(COLLECTIONS.FATEH_CONTENT, { orderByField: "created_at", orderDirection: "desc" }),
        listDocuments<any>(COLLECTIONS.SPECIAL_DIPLOMAS, { orderByField: "created_at", orderDirection: "desc" }),
        listDocuments<any>(COLLECTIONS.TRACK_CONTENT, { orderByField: "created_at", orderDirection: "desc" }),
        listDocuments<any>(COLLECTIONS.LECTURERS),
        listDocuments<any>(COLLECTIONS.MEDIA_LIBRARY),
      ])

      if (trackDocs.length > 0) {
        setTracks([...trackDocs].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)))
      }

      const countPublished = (arr: any[]) => arr.filter((x) => Boolean(x.is_published)).length

      const statsMap: Record<string, TrackStats> = {
        "zad-alrakb": { total: courses.length, published: countPublished(courses) },
        ajdal: { total: meetings.length, published: countPublished(meetings) },
        mortajez: {
          total: articles.length + transcripts.length,
          published: countPublished(articles) + countPublished(transcripts),
        },
        fateh: { total: fateh.length, published: countPublished(fateh) },
        diplomas: { total: diplomas.length, published: countPublished(diplomas) },
      }

      for (const tc of trackContent) {
        const s = tc.track_slug || "alsakb"
        if (!statsMap[s]) statsMap[s] = { total: 0, published: 0 }
        statsMap[s].total += 1
        if (tc.is_published) statsMap[s].published += 1
      }
      setTrackStats(statsMap)

      const allItems = [...courses, ...lectures, ...meetings, ...articles, ...transcripts, ...fateh, ...diplomas, ...trackContent, ...media]
      setSummary({
        totalItems: allItems.length,
        publishedItems: countPublished(allItems),
        lecturers: lecturers.length,
        media: media.length,
      })

      const mergedRecent: RecentItem[] = [
        ...courses.slice(0, 3).map((c) => ({
          id: `c-${c.id}`,
          title: c.title,
          typeLabel: "زاد الركب",
          color: getTrackTheme("zad-alrakb").color,
          href: `/dashboard/zad-alrakb/lectures?courseId=${c.id}`,
          isPublished: Boolean(c.is_published),
          created_at: c.created_at,
        })),
        ...meetings.slice(0, 2).map((m) => ({
          id: `m-${m.id}`,
          title: m.title,
          typeLabel: "الأجدل",
          color: getTrackTheme("ajdal").color,
          href: `/dashboard/ajdal/edit?id=${m.id}`,
          isPublished: Boolean(m.is_published),
          created_at: m.created_at,
        })),
        ...articles.slice(0, 2).map((a) => ({
          id: `a-${a.id}`,
          title: a.title,
          typeLabel: "المرتجز",
          color: getTrackTheme("mortajez").color,
          href: `/dashboard/mortajez/detail?id=${a.id}&type=article`,
          isPublished: Boolean(a.is_published),
          created_at: a.created_at,
        })),
        ...diplomas.slice(0, 2).map((d) => ({
          id: `d-${d.id}`,
          title: d.title,
          typeLabel: "الدبلومات",
          color: getTrackTheme("diplomas").color,
          href: `/dashboard/diplomas/detail?id=${d.id}`,
          isPublished: Boolean(d.is_published),
          created_at: d.created_at,
        })),
        ...fateh.slice(0, 2).map((f) => ({
          id: `f-${f.id}`,
          title: f.title,
          typeLabel: "فاتح",
          color: getTrackTheme("fateh").color,
          href: `/dashboard/fateh/detail?id=${f.id}`,
          isPublished: Boolean(f.is_published),
          created_at: f.created_at,
        })),
      ]
        .sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")))
        .slice(0, 6)

      setRecent(mergedRecent)
    } catch (err) {
      console.error("Failed to load dashboard:", err)
      toast.error("تعذر تحميل بيانات لوحة التحكم")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const handleSeedDemo = async () => {
    setSeeding(true)
    try {
      await seedDemoData()
      toast.success("تمت إضافة البيانات التجريبية في جميع المسارات بنجاح")
      await loadDashboard()
    } catch (err) {
      console.error(err)
      toast.error("حدث خطأ أثناء تهيئة البيانات التجريبية")
    } finally {
      setSeeding(false)
    }
  }

  const handleExportJson = async () => {
    setExporting(true)
    try {
      const [
        learning_tracks,
        lecturers,
        zad_alrakb_courses,
        zad_alrakb_lectures,
        ajdal_meetings,
        mortajez_articles,
        mortajez_transcripts,
        fateh_content,
        special_diplomas,
        special_diploma_lectures,
        track_content,
        media_library,
      ] = await Promise.all([
        listDocuments(COLLECTIONS.LEARNING_TRACKS),
        listDocuments(COLLECTIONS.LECTURERS),
        listDocuments(COLLECTIONS.ZAD_COURSES),
        listDocuments(COLLECTIONS.ZAD_LECTURES),
        listDocuments(COLLECTIONS.AJDAL_MEETINGS),
        listDocuments(COLLECTIONS.MORTAJEZ_ARTICLES),
        listDocuments(COLLECTIONS.MORTAJEZ_TRANSCRIPTS),
        listDocuments(COLLECTIONS.FATEH_CONTENT),
        listDocuments(COLLECTIONS.SPECIAL_DIPLOMAS),
        listDocuments(COLLECTIONS.SPECIAL_DIPLOMA_LECTURES),
        listDocuments(COLLECTIONS.TRACK_CONTENT),
        listDocuments(COLLECTIONS.MEDIA_LIBRARY),
      ])

      const payload = {
        exported_at: new Date().toISOString(),
        project: "afras",
        collections: {
          learning_tracks,
          lecturers,
          zad_alrakb_courses,
          zad_alrakb_lectures,
          ajdal_meetings,
          mortajez_articles,
          mortajez_transcripts,
          fateh_content,
          special_diplomas,
          special_diploma_lectures,
          track_content,
          media_library,
        },
      }

      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      const dateStr = new Date().toISOString().slice(0, 10)
      a.href = url
      a.download = `afras-backup-${dateStr}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      toast.success("تم تصدير النسخة الاحتياطية بنجاح")
    } catch (err) {
      console.error(err)
      toast.error("تعذر تصدير النسخة الاحتياطية")
    } finally {
      setExporting(false)
    }
  }

  const publishRate = summary.totalItems > 0 ? Math.round((summary.publishedItems / summary.totalItems) * 100) : 0

  const getAddHref = (slug: string) => {
    switch (slug) {
      case "zad-alrakb":
        return "/dashboard/zad-alrakb/add"
      case "ajdal":
        return "/dashboard/ajdal/add"
      case "mortajez":
        return "/dashboard/mortajez/add"
      case "fateh":
        return "/dashboard/fateh/add"
      case "diplomas":
        return "/dashboard/diplomas/add"
      default:
        return `/dashboard/track?slug=${slug}`
    }
  }

  return (
    <div className="space-y-6">
      {/* Adaptive Command Center Hero */}
      <div className="ios-card p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute -left-24 -top-24 w-72 h-72 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="p-3 rounded-2xl bg-secondary/80 border border-border shrink-0">
              <LogoOnly width={42} height={42} />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">مركز قيادة أفراس</h1>
                <Badge variant="secondary" className="gap-1 text-primary">
                  <Sparkles className="h-3 w-3" />
                  حي ومباشر
                </Badge>
              </div>
              <p className="text-sm sm:text-base text-muted-foreground">
                متابعة فورية للمسارات التعليمية، حالة النشر، وإدارة المحتوى
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="outline" size="sm" onClick={handleExportJson} disabled={exporting}>
              {exporting ? <Loader2 className="h-4 w-4 animate-spin ml-1" /> : <Download className="h-4 w-4 ml-1 text-primary" />}
              تصدير نسخة احتياطية
            </Button>
            <Button variant="outline" size="sm" onClick={handleSeedDemo} disabled={seeding}>
              {seeding ? <Loader2 className="h-4 w-4 animate-spin ml-1" /> : <Database className="h-4 w-4 ml-1 text-primary" />}
              تهيئة بيانات تجريبية
            </Button>
            <Link href="/dashboard/tracks">
              <Button size="sm">إدارة المسارات</Button>
            </Link>
          </div>
        </div>

        {/* Publishing Health Bar */}
        <div className="mt-6 pt-5 border-t border-border grid grid-cols-1 sm:grid-cols-4 gap-4 items-center">
          <div className="sm:col-span-2 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-muted-foreground">نسبة المحتوى المنشور للزوار</span>
              <span className="font-bold text-foreground">
                {loading ? "..." : `${publishRate}% (${summary.publishedItems} من ${summary.totalItems})`}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-secondary overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${publishRate}%` }}
              />
            </div>
          </div>

          <Link href="/dashboard/lecturers" className="flex items-center justify-between p-3 rounded-2xl bg-secondary/60 hover:bg-secondary transition-colors">
            <div className="flex items-center gap-2.5">
              <Users className="h-4 w-4 text-emerald-500" />
              <span className="text-sm font-medium">المحاضرون</span>
            </div>
            <span className="text-lg font-bold">{loading ? "..." : summary.lecturers}</span>
          </Link>

          <Link href="/dashboard/media" className="flex items-center justify-between p-3 rounded-2xl bg-secondary/60 hover:bg-secondary transition-colors">
            <div className="flex items-center gap-2.5">
              <ImageIcon className="h-4 w-4 text-teal-500" />
              <span className="text-sm font-medium">المكتبة الإعلامية</span>
            </div>
            <span className="text-lg font-bold">{loading ? "..." : summary.media}</span>
          </Link>
        </div>
      </div>

      {/* Branded Tracks Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">المسارات التعليمية وهويتها</h2>
            <p className="text-sm text-muted-foreground">كل مسار بطابعه الخاص وإحصائيات النشر المباشرة</p>
          </div>
          <Link href="/dashboard/tracks">
            <Button variant="ghost" size="sm">
              تخصيص المسارات
              <ArrowLeft className="h-4 w-4 mr-1" />
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-40 rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tracks.map((track, idx) => {
              const theme = getTrackTheme(track.slug)
              const st = trackStats[track.slug] || { total: 0, published: 0 }
              const drafts = Math.max(0, st.total - st.published)
              const href = track.href || `/dashboard/track?slug=${track.slug}`

              return (
                <AppleCardMotion
                  key={track.slug}
                  index={idx}
                  className="ios-card overflow-hidden flex flex-col justify-between"
                >
                  {/* Top Track Color Accent Bar */}
                  <div className="h-1.5 w-full" style={{ backgroundColor: theme.color }} />

                  <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <TrackLogo trackName={track.name} width={30} height={30} />
                        <div className="min-w-0">
                          <h3 className="text-lg font-bold truncate">{track.name}</h3>
                          <p className="text-xs text-muted-foreground line-clamp-1">{track.description}</p>
                        </div>
                      </div>
                      {!track.is_active && <Badge variant="secondary">مخفي</Badge>}
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {st.published} منشور
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary text-muted-foreground font-medium">
                        <EyeOff className="h-3.5 w-3.5" />
                        {drafts} مسودة
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-border gap-2">
                      <Link href={href} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full justify-between">
                          <span>فتح المسار</span>
                          <ArrowLeft className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                      <Link href={getAddHref(track.slug)}>
                        <Button
                          size="sm"
                          className="text-white"
                          style={{ backgroundColor: theme.color }}
                        >
                          <Plus className="h-4 w-4 ml-1" />
                          إضافة
                        </Button>
                      </Link>
                    </div>
                  </div>
                </AppleCardMotion>
              )
            })}
          </div>
        )}
      </div>

      {/* Recent Activity + Quick Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 ios-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">أحدث الإضافات في المنصة</h2>
              <p className="text-sm text-muted-foreground">وصول سريع لآخر المواد المضافة</p>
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
            <div className="text-center py-8 text-sm text-muted-foreground space-y-3">
              <p>لا توجد بيانات بعد. اضغط على "تهيئة بيانات تجريبية" بالأعلى لملء المنصة فوراً!</p>
            </div>
          ) : (
            <div className="ios-inset-group">
              {recent.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="flex items-center justify-between px-4 py-3 hover:bg-secondary/60 transition-colors gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{item.title}</p>
                      <p className="text-xs text-muted-foreground">{item.typeLabel}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant={item.isPublished ? "default" : "secondary"}>
                      {item.isPublished ? "منشور" : "مسودة"}
                    </Badge>
                    <ArrowLeft className="h-4 w-4 text-muted-foreground" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="ios-card p-6 space-y-4">
          <div>
            <h2 className="text-xl font-bold">إجراءات سريعة</h2>
            <p className="text-sm text-muted-foreground">اختصارات الإضافة المباشرة</p>
          </div>
          <div className="grid grid-cols-1 gap-2.5">
            {[
              { label: "إضافة دورة زاد الركب", href: "/dashboard/zad-alrakb/add", icon: BookOpen },
              { label: "إضافة لقاء الأجدل", href: "/dashboard/ajdal/add", icon: MessageSquare },
              { label: "إضافة مقال المرتجز", href: "/dashboard/mortajez/add", icon: FileText },
              { label: "إضافة تفريغ نصي/PDF", href: "/dashboard/mortajez/add?type=transcript", icon: FileText },
              { label: "إضافة دبلومة خاصة", href: "/dashboard/diplomas/add", icon: GraduationCap },
              { label: "إدارة المحاضرين", href: "/dashboard/lecturers", icon: Users },
            ].map((s) => (
              <Link
                key={s.href}
                href={s.href}
                className="flex items-center justify-between p-3 rounded-2xl bg-secondary/50 hover:bg-secondary transition-colors text-sm font-medium"
              >
                <span className="flex items-center gap-2.5">
                  <s.icon className="h-4 w-4 text-primary" />
                  {s.label}
                </span>
                <Plus className="h-4 w-4 text-muted-foreground" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
