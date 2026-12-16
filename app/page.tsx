"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { PublicShell } from "@/components/public-shell"
import { FirebaseNotConfiguredNotice } from "@/components/auth-guard"
import { isFirebaseConfigured } from "@/lib/firebase/config"
import {
  COLLECTIONS,
  DEFAULT_LEARNING_TRACKS,
  listPublicDocuments,
  type LearningTrackRecord,
} from "@/lib/firebase/db"
import { getTrackTheme } from "@/lib/tracks-theme"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { LogoOnly } from "@/components/ui/logo"
import { TrackLogo } from "@/components/ui/track-logo"
import { TelegramFolderTabs } from "@/components/ui/tabs"
import { CardGridSkeleton, appleSpring } from "@/components/ui/motion"
import { Search, ArrowLeft, BookOpen, FileText, MessageSquare, GraduationCap, Sparkles, Compass } from "lucide-react"

interface PublicContentCard {
  id: string
  title: string
  description?: string
  type: "course" | "diploma" | "article" | "meeting" | "fateh"
  typeLabel: string
  trackSlug: string
  created_at?: string
}

export default function HomePage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [tracks, setTracks] = useState<Omit<LearningTrackRecord, "id">[]>(DEFAULT_LEARNING_TRACKS)
  const [trackCounts, setTrackCounts] = useState<Record<string, number>>({})
  const [releases, setReleases] = useState<PublicContentCard[]>([])
  const [releaseFilter, setReleaseFilter] = useState("all")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false)
      return
    }

    async function loadPublicPortal() {
      try {
        const [trackDocs, courses, diplomas, articles, transcripts, meetings, fateh, trackContent] = await Promise.all([
          listPublicDocuments<LearningTrackRecord>(COLLECTIONS.LEARNING_TRACKS, "is_active").catch(() => []),
          listPublicDocuments<any>(COLLECTIONS.ZAD_COURSES).catch(() => []),
          listPublicDocuments<any>(COLLECTIONS.SPECIAL_DIPLOMAS).catch(() => []),
          listPublicDocuments<any>(COLLECTIONS.MORTAJEZ_ARTICLES).catch(() => []),
          listPublicDocuments<any>(COLLECTIONS.MORTAJEZ_TRANSCRIPTS).catch(() => []),
          listPublicDocuments<any>(COLLECTIONS.AJDAL_MEETINGS).catch(() => []),
          listPublicDocuments<any>(COLLECTIONS.FATEH_CONTENT).catch(() => []),
          listPublicDocuments<any>(COLLECTIONS.TRACK_CONTENT).catch(() => []),
        ])

        if (trackDocs.length > 0) {
          setTracks([...trackDocs].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)))
        }

        const countsMap: Record<string, number> = {
          "zad-alrakb": courses.length,
          ajdal: meetings.length,
          mortajez: articles.length + transcripts.length,
          fateh: fateh.length,
          diplomas: diplomas.length,
        }
        for (const tc of trackContent) {
          const s = tc.track_slug || "alsakb"
          countsMap[s] = (countsMap[s] || 0) + 1
        }
        setTrackCounts(countsMap)

        const combined: PublicContentCard[] = [
          ...courses.map((c) => ({
            id: c.id,
            title: c.title,
            description: c.description,
            type: "course" as const,
            typeLabel: "دورة زاد الركب",
            trackSlug: "zad-alrakb",
            created_at: c.created_at,
          })),
          ...diplomas.map((d) => ({
            id: d.id,
            title: d.title,
            description: d.description,
            type: "diploma" as const,
            typeLabel: "دبلومة خاصة",
            trackSlug: "diplomas",
            created_at: d.created_at,
          })),
          ...articles.map((a) => ({
            id: a.id,
            title: a.title,
            description: a.excerpt || a.content,
            type: "article" as const,
            typeLabel: "مقال المرتجز",
            trackSlug: "mortajez",
            created_at: a.created_at,
          })),
          ...meetings.map((m) => ({
            id: m.id,
            title: m.title,
            description: m.description,
            type: "meeting" as const,
            typeLabel: "لقاء الأجدل",
            trackSlug: "ajdal",
            created_at: m.created_at,
          })),
          ...fateh.map((f) => ({
            id: f.id,
            title: f.title,
            description: f.description,
            type: "fateh" as const,
            typeLabel: "مسار فاتح",
            trackSlug: "fateh",
            created_at: f.created_at,
          })),
        ].sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")))

        setReleases(combined)
      } catch (err) {
        console.error("Failed to load public portal:", err)
      } finally {
        setLoading(false)
      }
    }

    loadPublicPortal()
  }, [])

  if (!isFirebaseConfigured) {
    return <FirebaseNotConfiguredNotice />
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const q = searchQuery.trim()
    router.push(q ? `/explore?q=${encodeURIComponent(q)}` : "/explore")
  }

  const getTypeIcon = (type: PublicContentCard["type"]) => {
    switch (type) {
      case "course":
        return BookOpen
      case "diploma":
        return GraduationCap
      case "article":
        return FileText
      case "meeting":
        return MessageSquare
      case "fateh":
        return Sparkles
    }
  }

  const filteredReleases = (
    releaseFilter === "all" ? releases : releases.filter((r) => r.type === releaseFilter)
  ).slice(0, 6)

  return (
    <PublicShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-16">
        {/* Apple Keynote Hero */}
        <section className="relative overflow-hidden rounded-[2rem] ios-card p-8 sm:p-14 text-center">
          <div className="absolute -top-28 left-1/2 -translate-x-1/2 w-[36rem] h-64 rounded-full bg-primary/15 blur-3xl pointer-events-none" />
          <div className="relative max-w-3xl mx-auto space-y-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={appleSpring}
              className="mx-auto w-20 h-20 rounded-3xl bg-secondary/80 border border-border flex items-center justify-center shadow-sm"
            >
              <LogoOnly width={48} height={48} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...appleSpring, delay: 0.06 }}
              className="space-y-3"
            >
              <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight">
                منصة <span className="text-primary">أفراس</span> التعليمية
              </h1>
              <p className="text-base sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                مسارات معرفية متكاملة تجمع الدورات التأصيلية، اللقاءات الحوارية، المقالات، والدبلومات الخاصة بتجربة قراءة واستماع عصرية.
              </p>
            </motion.div>

            <motion.form
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...appleSpring, delay: 0.12 }}
              onSubmit={handleSearch}
              className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto pt-2"
            >
              <div className="relative flex-1">
                <Search className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث في الدورات، اللقاءات، أو المقالات..."
                  className="pr-11 h-12 rounded-2xl bg-secondary/70 border-border text-base"
                />
              </div>
              <Button type="submit" size="lg" className="h-12 rounded-2xl px-7">
                <Compass className="h-4 w-4 ml-1.5" />
                استكشاف
              </Button>
            </motion.form>
          </div>
        </section>

        {/* Apple Bento Grid for Learning Tracks */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">المسارات التعليمية</h2>
              <p className="text-muted-foreground mt-1">اختر مسارك وانغمس في رحلة معرفية منظمة</p>
            </div>
            <Link href="/explore">
              <Button variant="ghost" size="sm" className="rounded-2xl">
                استعراض جميع المسارات
                <ArrowLeft className="h-4 w-4 mr-1" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            {tracks.map((track, idx) => {
              const theme = getTrackTheme(track.slug)
              const count = trackCounts[track.slug] || 0
              const baseColor = track.color || theme.color
              const lgSpan =
                idx < 2 || idx >= 5
                  ? "lg:col-span-3"
                  : "lg:col-span-2"
              const mdSpan = idx === 0 ? "md:col-span-2" : ""

              return (
                <motion.div
                  key={track.slug}
                  initial={{ opacity: 0, y: 18, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ ...appleSpring, delay: Math.min(idx * 0.05, 0.3) }}
                  whileHover={{ y: -6, scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  className={`${mdSpan} ${lgSpan}`}
                >
                  <Link
                    href={`/explore?track=${track.slug}`}
                    className="group relative overflow-hidden rounded-3xl p-6 flex flex-col justify-between gap-6 h-full min-h-[190px] text-white shadow-md border border-white/10"
                    style={{
                      background: `linear-gradient(135deg, ${baseColor}, color-mix(in srgb, ${baseColor} 72%, #000))`,
                    }}
                  >
                    {/* Subtle Apple radial glow */}
                    <div className="absolute -left-12 -bottom-12 w-44 h-44 rounded-full bg-white/10 blur-2xl group-hover:scale-125 transition-transform duration-500 pointer-events-none" />

                    <div className="relative flex items-start justify-between gap-4">
                      <div className="bg-white/95 rounded-2xl p-2 shadow-sm">
                        <TrackLogo trackName={track.name} width={34} height={34} className="!bg-transparent !p-0 !ring-0 !shadow-none" />
                      </div>
                      <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold">
                        {loading ? "..." : `${count} مادة`}
                      </span>
                    </div>

                    <div className="relative space-y-1.5">
                      <div className="flex items-center justify-between">
                        <h3 className="text-2xl font-bold tracking-tight">{track.name}</h3>
                        <ArrowLeft className="h-5 w-5 opacity-75 group-hover:-translate-x-1 transition-transform" />
                      </div>
                      <p className="text-sm text-white/80 line-clamp-2 leading-relaxed">{track.description}</p>
                    </div>
                  </Link>
                </motion.div>
              )
            })}
          </div>
        </section>

        {/* Interactive Latest Releases */}
        <section className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">أحدث الإصدارات</h2>
              <p className="text-muted-foreground mt-1">تصفح آخر ما نُشر عبر مسارات المنصة</p>
            </div>

            <TelegramFolderTabs
              layoutId="home-releases-tabs"
              value={releaseFilter}
              onChange={setReleaseFilter}
              items={[
                { value: "all", label: "الكل" },
                { value: "course", label: "الدورات" },
                { value: "meeting", label: "اللقاءات" },
                { value: "article", label: "المقالات" },
                { value: "diploma", label: "الدبلومات" },
              ]}
            />
          </div>

          {loading ? (
            <CardGridSkeleton count={6} />
          ) : filteredReleases.length === 0 ? (
            <div className="ios-card p-12 text-center text-muted-foreground">
              لا توجد إصدارات منشورة في هذا التصنيف حالياً
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <AnimatePresence mode="popLayout">
                {filteredReleases.map((item, idx) => {
                  const Icon = getTypeIcon(item.type)
                  const theme = getTrackTheme(item.trackSlug)
                  return (
                    <motion.div
                      layout
                      key={`${item.type}-${item.id}`}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ ...appleSpring, delay: idx * 0.03 }}
                      whileHover={{ y: -4 }}
                    >
                      <Link
                        href={`/view?type=${item.type}&id=${item.id}`}
                        className="ios-card overflow-hidden flex flex-col justify-between h-full hover:border-primary/40"
                      >
                        <div className="h-1.5 w-full" style={{ backgroundColor: theme.color }} />
                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div className="space-y-2.5">
                            <Badge className={`${theme.softBg} border-0 gap-1`}>
                              <Icon className="h-3.5 w-3.5" />
                              {item.typeLabel}
                            </Badge>
                            <h3 className="text-lg font-bold line-clamp-2">{item.title}</h3>
                            {item.description && (
                              <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
                            )}
                          </div>
                          <div className="flex items-center text-xs font-semibold text-primary pt-3 border-t border-border">
                            <span>استعراض المحتوى</span>
                            <ArrowLeft className="h-3.5 w-3.5 mr-1" />
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>
          )}
        </section>
      </div>
    </PublicShell>
  )
}
