"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { PublicShell } from "@/components/public-shell"
import { COLLECTIONS, listPublicDocuments } from "@/lib/firebase/db"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { TelegramFolderTabs } from "@/components/ui/tabs"
import { AppleCardMotion, CardGridSkeleton } from "@/components/ui/motion"
import { Search, ArrowLeft, BookOpen } from "lucide-react"

interface ExploreItem {
  id: string
  title: string
  description?: string
  trackSlug: string
  viewType: string
  badge: string
  externalUrl?: string
}

function ExploreContent() {
  const searchParams = useSearchParams()
  const initialTrack = searchParams.get("track") || "all"
  const initialQ = searchParams.get("q") || ""

  const [tab, setTab] = useState(initialTrack)
  const [query, setQuery] = useState(initialQ)
  const [items, setItems] = useState<ExploreItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setTab(searchParams.get("track") || "all")
  }, [searchParams])

  useEffect(() => {
    async function loadAll() {
      try {
        const [courses, diplomas, articles, transcripts, meetings, fateh, trackContent, lecturers, media] =
          await Promise.all([
            listPublicDocuments<any>(COLLECTIONS.ZAD_COURSES).catch(() => []),
            listPublicDocuments<any>(COLLECTIONS.SPECIAL_DIPLOMAS).catch(() => []),
            listPublicDocuments<any>(COLLECTIONS.MORTAJEZ_ARTICLES).catch(() => []),
            listPublicDocuments<any>(COLLECTIONS.MORTAJEZ_TRANSCRIPTS).catch(() => []),
            listPublicDocuments<any>(COLLECTIONS.AJDAL_MEETINGS).catch(() => []),
            listPublicDocuments<any>(COLLECTIONS.FATEH_CONTENT).catch(() => []),
            listPublicDocuments<any>(COLLECTIONS.TRACK_CONTENT).catch(() => []),
            listPublicDocuments<any>(COLLECTIONS.LECTURERS, "is_active").catch(() => []),
            listPublicDocuments<any>(COLLECTIONS.MEDIA_LIBRARY).catch(() => []),
          ])

        const all: ExploreItem[] = [
          ...courses.map((c) => ({
            id: c.id,
            title: c.title,
            description: c.description,
            trackSlug: "zad-alrakb",
            viewType: "course",
            badge: "زاد الركب",
          })),
          ...meetings.map((m) => ({
            id: m.id,
            title: m.title,
            description: m.description,
            trackSlug: "ajdal",
            viewType: "meeting",
            badge: "الأجدل",
          })),
          ...articles.map((a) => ({
            id: a.id,
            title: a.title,
            description: a.excerpt || a.content,
            trackSlug: "mortajez",
            viewType: "article",
            badge: "مقال المرتجز",
          })),
          ...transcripts.map((t) => ({
            id: t.id,
            title: t.title,
            description: t.content,
            trackSlug: "mortajez",
            viewType: "transcript",
            badge: "تفريغ المرتجز",
          })),
          ...fateh.map((f) => ({
            id: f.id,
            title: f.title,
            description: f.description,
            trackSlug: "fateh",
            viewType: "fateh",
            badge: "فاتح",
          })),
          ...diplomas.map((d) => ({
            id: d.id,
            title: d.title,
            description: d.description,
            trackSlug: "diplomas",
            viewType: "diploma",
            badge: "دبلومة خاصة",
          })),
          ...trackContent.map((tc) => ({
            id: tc.id,
            title: tc.title,
            description: tc.description,
            trackSlug: tc.track_slug || "alsakb",
            viewType: "track",
            badge: tc.track_slug === "janah" ? "جناح" : tc.track_slug === "alsakb" ? "السكب" : tc.track_slug,
          })),
          ...lecturers.map((l) => ({
            id: l.id,
            title: l.name,
            description: l.specialization || l.bio,
            trackSlug: "lecturers",
            viewType: "lecturer",
            badge: "محاضر",
          })),
          ...media.map((m) => ({
            id: m.id,
            title: m.title,
            description: m.description,
            trackSlug: "media",
            viewType: "media",
            badge: "مكتبة إعلامية",
            externalUrl: m.file_url || m.external_url,
          })),
        ]

        setItems(all)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadAll()
  }, [])

  const filtered = items.filter((item) => {
    const matchesTab = tab === "all" || item.trackSlug === tab
    const q = query.toLowerCase()
    const matchesSearch =
      !q ||
      (item.title || "").toLowerCase().includes(q) ||
      (item.description || "").toLowerCase().includes(q)
    return matchesTab && matchesSearch
  })

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">استكشاف المحتوى التعليمي</h1>
        <p className="text-muted-foreground mt-1">تصفح جميع المسارات والدورات والمواد المنشورة</p>
      </div>

      <div className="space-y-4">
        <div className="relative max-w-lg">
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بالعنوان أو الوصف..."
            className="pr-10 rounded-2xl bg-card"
          />
        </div>

        <TelegramFolderTabs
          layoutId="public-explore-tabs"
          value={tab}
          onChange={setTab}
          items={[
            { value: "all", label: "الكل", count: items.length },
            { value: "zad-alrakb", label: "زاد الركب" },
            { value: "ajdal", label: "الأجدل" },
            { value: "alsakb", label: "السكب" },
            { value: "mortajez", label: "المرتجز" },
            { value: "fateh", label: "فاتح" },
            { value: "janah", label: "جناح" },
            { value: "diplomas", label: "الدبلومات" },
            { value: "lecturers", label: "المحاضرون" },
            { value: "media", label: "المكتبة الإعلامية" },
          ]}
        />
      </div>

      {loading ? (
        <CardGridSkeleton count={6} />
      ) : filtered.length === 0 ? (
        <div className="ios-card p-12 text-center space-y-2">
          <BookOpen className="h-12 w-12 text-muted-foreground mx-auto" />
          <h3 className="text-lg font-semibold">لا يوجد محتوى مطابق</h3>
          <p className="text-sm text-muted-foreground">جرب تغيير كلمة البحث أو المسار المختار</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item, idx) => {
            const href =
              item.viewType === "media" && item.externalUrl
                ? item.externalUrl
                : `/view?type=${item.viewType}&id=${item.id}`
            const isExternal = item.viewType === "media" && Boolean(item.externalUrl)

            return (
              <AppleCardMotion key={`${item.viewType}-${item.id}`} index={idx}>
                <Link
                  href={href}
                  target={isExternal ? "_blank" : undefined}
                  rel={isExternal ? "noopener noreferrer" : undefined}
                  className="ios-card p-5 flex flex-col justify-between gap-4 h-full hover:border-primary/45"
                >
                  <div className="space-y-2">
                    <Badge variant="secondary">{item.badge}</Badge>
                    <h3 className="text-lg font-bold line-clamp-2">{item.title}</h3>
                    {item.description && (
                      <p className="text-sm text-muted-foreground line-clamp-3">{item.description}</p>
                    )}
                  </div>
                  <div className="flex items-center text-xs font-medium text-primary pt-2 border-t border-border">
                    <span>{isExternal ? "فتح الملف" : "عرض المحتوى"}</span>
                    <ArrowLeft className="h-3.5 w-3.5 mr-1" />
                  </div>
                </Link>
              </AppleCardMotion>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function ExplorePage() {
  return (
    <PublicShell>
      <Suspense fallback={<div className="max-w-7xl mx-auto p-6"><CardGridSkeleton count={6} /></div>}>
        <ExploreContent />
      </Suspense>
    </PublicShell>
  )
}
