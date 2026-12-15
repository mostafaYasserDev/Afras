"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { PublicShell } from "@/components/public-shell"
import { FirebaseNotConfiguredNotice } from "@/components/auth-guard"
import { isFirebaseConfigured } from "@/lib/firebase/config"
import {
  COLLECTIONS,
  DEFAULT_LEARNING_TRACKS,
  listPublicDocuments,
  type LearningTrackRecord,
} from "@/lib/firebase/db"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { TrackLogo } from "@/components/ui/track-logo"
import { AppleCardMotion, CardGridSkeleton } from "@/components/ui/motion"
import { Search, ArrowLeft, BookOpen, FileText, MessageSquare, GraduationCap, Sparkles, Compass } from "lucide-react"

interface PublicContentCard {
  id: string
  title: string
  description?: string
  type: "course" | "diploma" | "article" | "meeting" | "fateh"
  typeLabel: string
  created_at?: string
}

export default function HomePage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [tracks, setTracks] = useState<Omit<LearningTrackRecord, "id">[]>(DEFAULT_LEARNING_TRACKS)
  const [featured, setFeatured] = useState<PublicContentCard[]>([])
  const [lecturers, setLecturers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false)
      return
    }

    async function loadPublicPortal() {
      try {
        const [trackDocs, courses, diplomas, articles, meetings, fateh, lecturerDocs] = await Promise.all([
          listPublicDocuments<LearningTrackRecord>(COLLECTIONS.LEARNING_TRACKS, "is_active").catch(() => []),
          listPublicDocuments<any>(COLLECTIONS.ZAD_COURSES).catch(() => []),
          listPublicDocuments<any>(COLLECTIONS.SPECIAL_DIPLOMAS).catch(() => []),
          listPublicDocuments<any>(COLLECTIONS.MORTAJEZ_ARTICLES).catch(() => []),
          listPublicDocuments<any>(COLLECTIONS.AJDAL_MEETINGS).catch(() => []),
          listPublicDocuments<any>(COLLECTIONS.FATEH_CONTENT).catch(() => []),
          listPublicDocuments<any>(COLLECTIONS.LECTURERS, "is_active").catch(() => []),
        ])

        if (trackDocs.length > 0) {
          setTracks([...trackDocs].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)))
        }

        const combined: PublicContentCard[] = [
          ...courses.map((c) => ({
            id: c.id,
            title: c.title,
            description: c.description,
            type: "course" as const,
            typeLabel: "دورة زاد الركب",
            created_at: c.created_at,
          })),
          ...diplomas.map((d) => ({
            id: d.id,
            title: d.title,
            description: d.description,
            type: "diploma" as const,
            typeLabel: "دبلومة خاصة",
            created_at: d.created_at,
          })),
          ...articles.map((a) => ({
            id: a.id,
            title: a.title,
            description: a.excerpt || a.content,
            type: "article" as const,
            typeLabel: "مقال المرتجز",
            created_at: a.created_at,
          })),
          ...meetings.map((m) => ({
            id: m.id,
            title: m.title,
            description: m.description,
            type: "meeting" as const,
            typeLabel: "لقاء الأجدل",
            created_at: m.created_at,
          })),
          ...fateh.map((f) => ({
            id: f.id,
            title: f.title,
            description: f.description,
            type: "fateh" as const,
            typeLabel: "مسار فاتح",
            created_at: f.created_at,
          })),
        ]
          .sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")))
          .slice(0, 9)

        setFeatured(combined)
        setLecturers(lecturerDocs.slice(0, 6))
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

  return (
    <PublicShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-[#1c2b3a] via-[#172330] to-[#0f1720] p-7 sm:p-12 text-white shadow-xl border border-white/10">
          <div className="absolute -left-20 -top-20 w-72 h-72 rounded-full bg-primary/25 blur-3xl pointer-events-none" />
          <div className="relative max-w-3xl space-y-5">
            <Badge className="bg-white/10 text-sky-300 border-white/15 backdrop-blur-md">
              منصة أفراس المعرفية
            </Badge>
            <h1 className="text-3xl sm:text-5xl font-bold leading-tight">
              بوابة المعرفة والدورات والمقالات العربية
            </h1>
            <p className="text-base sm:text-lg text-white/80 leading-relaxed">
              تصفح المسارات التعليمية، الدورات المرئية والصوتية، اللقاءات الحوارية، ومقالات مجلة المرتجز مجاناً وبكل سهولة.
            </p>

            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 pt-2">
              <div className="relative flex-1">
                <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/60" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث عن دورة، لقاء، مقال، أو محاضر..."
                  className="pr-10 h-12 rounded-2xl bg-white/10 border-white/20 text-white placeholder:text-white/60 focus-visible:ring-primary"
                />
              </div>
              <Button type="submit" size="lg" className="h-12 rounded-2xl px-6">
                <Compass className="h-4 w-4 ml-2" />
                استكشاف
              </Button>
            </form>
          </div>
        </section>

        {/* Active Learning Tracks */}
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">المسارات التعليمية</h2>
              <p className="text-sm text-muted-foreground">اختر المسار الذي يناسب اهتمامك</p>
            </div>
            <Link href="/explore">
              <Button variant="ghost" size="sm">
                عرض الكل
                <ArrowLeft className="h-4 w-4 mr-1" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {tracks.map((track, idx) => (
              <AppleCardMotion key={track.slug} index={idx}>
                <Link
                  href={`/explore?track=${track.slug}`}
                  className="block ios-card p-5 hover:border-primary/45 h-full"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <TrackLogo trackName={track.name} width={30} height={30} />
                    <h3 className="text-lg font-bold">{track.name}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">{track.description}</p>
                </Link>
              </AppleCardMotion>
            ))}
          </div>
        </section>

        {/* Latest Published Content */}
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">أحدث المواد المنشورة</h2>
              <p className="text-sm text-muted-foreground">آخر الدورات واللقاءات والمقالات المضافة</p>
            </div>
            <Link href="/explore">
              <Button variant="outline" size="sm">
                تصفح المكتبة الكاملة
              </Button>
            </Link>
          </div>

          {loading ? (
            <CardGridSkeleton count={6} />
          ) : featured.length === 0 ? (
            <div className="ios-card p-10 text-center text-muted-foreground space-y-2">
              <p className="text-base font-medium">لا يوجد محتوى منشور للعرض العام حالياً</p>
              <p className="text-sm">يمكن للمشرفين إضافة ونشر المحتوى من لوحة التحكم ليظهر هنا فوراً.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {featured.map((item, idx) => {
                const Icon = getTypeIcon(item.type)
                return (
                  <AppleCardMotion key={`${item.type}-${item.id}`} index={idx}>
                    <Link
                      href={`/view?type=${item.type}&id=${item.id}`}
                      className="ios-card p-5 flex flex-col justify-between gap-4 h-full hover:border-primary/45"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="secondary" className="gap-1">
                            <Icon className="h-3.5 w-3.5 text-primary" />
                            {item.typeLabel}
                          </Badge>
                        </div>
                        <h3 className="text-lg font-bold line-clamp-2">{item.title}</h3>
                        {item.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
                        )}
                      </div>
                      <div className="flex items-center text-xs font-medium text-primary pt-2 border-t border-border">
                        <span>عرض التفاصيل</span>
                        <ArrowLeft className="h-3.5 w-3.5 mr-1" />
                      </div>
                    </Link>
                  </AppleCardMotion>
                )
              })}
            </div>
          )}
        </section>

        {/* Lecturers */}
        {lecturers.length > 0 && (
          <section className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">نخبة المحاضرين</h2>
                <p className="text-sm text-muted-foreground">تعرف على المحاضرين والكتّاب في المنصة</p>
              </div>
              <Link href="/explore?track=lecturers">
                <Button variant="ghost" size="sm">
                  جميع المحاضرين
                  <ArrowLeft className="h-4 w-4 mr-1" />
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {lecturers.map((lec, idx) => (
                <AppleCardMotion key={lec.id} index={idx}>
                  <Link
                    href={`/view?type=lecturer&id=${lec.id}`}
                    className="ios-card p-4 flex items-center gap-3.5 hover:border-primary/45"
                  >
                    <Avatar className="h-12 w-12 ring-2 ring-primary/15">
                      <AvatarImage src={lec.photo_url || "/placeholder.svg"} alt={lec.name} />
                      <AvatarFallback className="bg-primary/10 text-primary font-bold">
                        {(lec.name || "م")[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <h3 className="font-bold truncate">{lec.name}</h3>
                      {lec.specialization && <p className="text-xs text-muted-foreground truncate">{lec.specialization}</p>}
                    </div>
                  </Link>
                </AppleCardMotion>
              ))}
            </div>
          </section>
        )}
      </div>
    </PublicShell>
  )
}
