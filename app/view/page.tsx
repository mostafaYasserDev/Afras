"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import { PublicShell } from "@/components/public-shell"
import { MediaViewer } from "@/components/media-viewer"
import { COLLECTIONS, getDocument, listDocuments } from "@/lib/firebase/db"
import { getTrackTheme } from "@/lib/tracks-theme"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowRight, MapPin, PlayCircle, Headphones, FileText, Compass } from "lucide-react"

const TYPE_TO_TRACK: Record<string, string> = {
  course: "zad-alrakb",
  diploma: "diplomas",
  article: "mortajez",
  transcript: "mortajez",
  meeting: "ajdal",
  fateh: "fateh",
  track: "alsakb",
}

function ViewContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const type = searchParams.get("type") || "course"
  const id = searchParams.get("id")

  const [item, setItem] = useState<any>(null)
  const [lectures, setLectures] = useState<any[]>([])
  const [activeLectureIdx, setActiveLectureIdx] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }

    async function load() {
      try {
        const colMap: Record<string, string> = {
          course: COLLECTIONS.ZAD_COURSES,
          diploma: COLLECTIONS.SPECIAL_DIPLOMAS,
          article: COLLECTIONS.MORTAJEZ_ARTICLES,
          transcript: COLLECTIONS.MORTAJEZ_TRANSCRIPTS,
          meeting: COLLECTIONS.AJDAL_MEETINGS,
          fateh: COLLECTIONS.FATEH_CONTENT,
          track: COLLECTIONS.TRACK_CONTENT,
          lecturer: COLLECTIONS.LECTURERS,
        }
        const col = colMap[type] || COLLECTIONS.ZAD_COURSES
        const doc = await getDocument<any>(col, id!)
        setItem(doc)

        if (doc && type === "course") {
          const lecs = await listDocuments<any>(COLLECTIONS.ZAD_LECTURES, {
            whereField: "course_id",
            whereValue: id!,
          })
          setLectures(
            lecs
              .filter((l) => l.is_published)
              .sort((a, b) => (a.order_number || 0) - (b.order_number || 0))
          )
        } else if (doc && type === "diploma") {
          const lecs = await listDocuments<any>(COLLECTIONS.SPECIAL_DIPLOMA_LECTURES, {
            whereField: "diploma_id",
            whereValue: id!,
          })
          setLectures(
            lecs
              .filter((l) => l.is_published)
              .sort((a, b) => (a.order_number || 0) - (b.order_number || 0))
          )
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [type, id])

  const trackSlug = item?.track_slug || TYPE_TO_TRACK[type] || "zad-alrakb"
  const theme = getTrackTheme(trackSlug)

  const handleSmartBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back()
    } else {
      router.push(`/explore?track=${trackSlug}`)
    }
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-10 w-36" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    )
  }

  if (!item) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-lg font-medium text-muted-foreground">المحتوى غير موجود أو غير منشور</p>
        <Button variant="outline" onClick={handleSmartBack}>
          العودة
        </Button>
      </div>
    )
  }

  const isSeries = type === "course" || type === "diploma"
  const activeLecture = isSeries && lectures.length > 0 ? lectures[activeLectureIdx] || lectures[0] : null

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" size="sm" onClick={handleSmartBack} className="rounded-2xl">
          <ArrowRight className="h-4 w-4 ml-1.5" />
          العودة
        </Button>
        <Link href={`/explore?track=${trackSlug}`}>
          <Button variant="ghost" size="sm" className="rounded-2xl">
            <Compass className="h-4 w-4 ml-1.5" />
            تصفح مسار {theme.name}
          </Button>
        </Link>
      </div>

      {/* Main Header Card */}
      <div className="ios-card overflow-hidden">
        <div className="h-2 w-full" style={{ backgroundColor: theme.color }} />
        <div className="p-6 sm:p-8 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={`${theme.softBg} border-0`}>{theme.name}</Badge>
            {item.category && <Badge variant="secondary">{item.category}</Badge>}
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold">{item.title || item.name}</h1>
          {(item.description || item.excerpt || item.bio) && (
            <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {item.description || item.excerpt || item.bio}
            </p>
          )}
          {item.location && (
            <p className="text-sm text-muted-foreground flex items-center gap-1.5 pt-1">
              <MapPin className="h-4 w-4" />
              {item.location}
            </p>
          )}
        </div>
      </div>

      {/* Embedded Media & Transcript Player (Single item OR Active Lecture) */}
      {isSeries ? (
        activeLecture ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-lg font-bold">
                المحاضرة الحالية: {activeLectureIdx + 1}. {activeLecture.title}
              </h2>
              {activeLecture.duration_minutes > 0 && (
                <Badge variant="outline">{activeLecture.duration_minutes} دقيقة</Badge>
              )}
            </div>
            <MediaViewer
              title={activeLecture.title}
              videoUrl={activeLecture.video_url}
              audioUrl={activeLecture.audio_url}
              documentUrl={activeLecture.transcript_file_url}
              transcript={activeLecture.transcript}
              accentColor={theme.color}
            />
          </div>
        ) : null
      ) : (
        <MediaViewer
          title={item.title || item.name}
          videoUrl={item.video_url}
          audioUrl={item.audio_url}
          documentUrl={item.file_url || item.document_url}
          transcript={item.content || item.transcript}
          accentColor={theme.color}
        />
      )}

      {/* Course / Diploma Interactive Playlist */}
      {isSeries && (
        <div className="ios-card p-6 space-y-4">
          <h2 className="text-xl font-bold">قائمة المحاضرات ({lectures.length})</h2>
          {lectures.length === 0 ? (
            <p className="text-sm text-muted-foreground">لا توجد محاضرات منشورة بعد</p>
          ) : (
            <div className="space-y-2.5">
              {lectures.map((lec, idx) => {
                const isSelected = idx === activeLectureIdx
                return (
                  <button
                    key={lec.id}
                    type="button"
                    onClick={() => setActiveLectureIdx(idx)}
                    className={`w-full text-right p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                      isSelected
                        ? "border-primary bg-primary/10 shadow-xs"
                        : "border-border bg-secondary/40 hover:bg-secondary/80"
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <PlayCircle
                        className={`h-5 w-5 mt-0.5 shrink-0 ${isSelected ? "text-primary" : "text-muted-foreground"}`}
                      />
                      <div className="min-w-0 space-y-1">
                        <h3 className="font-bold text-base truncate">
                          {idx + 1}. {lec.title}
                        </h3>
                        {lec.description && (
                          <p className="text-xs text-muted-foreground line-clamp-1">{lec.description}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 text-xs text-muted-foreground">
                      {lec.video_url && <Badge variant="outline">فيديو</Badge>}
                      {lec.audio_url && (
                        <Badge variant="outline" className="gap-1">
                          <Headphones className="h-3 w-3" /> صوت
                        </Badge>
                      )}
                      {lec.transcript && (
                        <Badge variant="outline" className="gap-1">
                          <FileText className="h-3 w-3" /> تفريغ
                        </Badge>
                      )}
                      {lec.duration_minutes > 0 && <span>{lec.duration_minutes} د</span>}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function PublicViewPage() {
  return (
    <PublicShell>
      <Suspense fallback={<div className="max-w-5xl mx-auto p-6"><Skeleton className="h-64 w-full rounded-3xl" /></div>}>
        <ViewContent />
      </Suspense>
    </PublicShell>
  )
}
