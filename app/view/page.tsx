"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { PublicShell } from "@/components/public-shell"
import { COLLECTIONS, getDocument, listDocuments } from "@/lib/firebase/db"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowRight, Video, Headphones, FileText, MapPin } from "lucide-react"

function ViewContent() {
  const searchParams = useSearchParams()
  const type = searchParams.get("type") || "course"
  const id = searchParams.get("id")

  const [item, setItem] = useState<any>(null)
  const [lectures, setLectures] = useState<any[]>([])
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

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-10 w-36" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    )
  }

  if (!item) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-lg font-medium text-muted-foreground">المحتوى غير موجود أو غير منشور</p>
        <Link href="/explore">
          <Button variant="outline">العودة للاستكشاف</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <Link href="/explore">
        <Button variant="outline" size="sm">
          <ArrowRight className="h-4 w-4 ml-1" />
          العودة للاستكشاف
        </Button>
      </Link>

      <div className="ios-card p-6 sm:p-8 space-y-5">
        <div className="space-y-2">
          {item.category && <Badge variant="secondary">{item.category}</Badge>}
          <h1 className="text-3xl font-bold">{item.title || item.name}</h1>
          {item.specialization && <p className="text-primary font-medium">{item.specialization}</p>}
        </div>

        {(item.description || item.excerpt || item.bio) && (
          <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
            {item.description || item.excerpt || item.bio}
          </p>
        )}

        {item.location && (
          <p className="text-sm text-muted-foreground flex items-center gap-1.5">
            <MapPin className="h-4 w-4" />
            {item.location}
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          {item.video_url && (
            <a href={item.video_url} target="_blank" rel="noopener noreferrer">
              <Button size="sm">
                <Video className="h-4 w-4 ml-1" />
                مشاهدة الفيديو
              </Button>
            </a>
          )}
          {item.audio_url && (
            <a href={item.audio_url} target="_blank" rel="noopener noreferrer">
              <Button size="sm" variant="outline">
                <Headphones className="h-4 w-4 ml-1" />
                الاستماع للصوت
              </Button>
            </a>
          )}
          {(item.file_url || item.document_url) && (
            <a href={item.file_url || item.document_url} target="_blank" rel="noopener noreferrer">
              <Button size="sm" variant="outline">
                <FileText className="h-4 w-4 ml-1" />
                فتح الملف / التفريغ
              </Button>
            </a>
          )}
        </div>

        {(item.content || item.transcript) && (
          <div className="pt-5 border-t border-border whitespace-pre-wrap leading-loose text-foreground">
            {item.content || item.transcript}
          </div>
        )}
      </div>

      {(type === "course" || type === "diploma") && (
        <div className="ios-card p-6 space-y-4">
          <h2 className="text-xl font-bold">المحاضرات ({lectures.length})</h2>
          {lectures.length === 0 ? (
            <p className="text-sm text-muted-foreground">لا توجد محاضرات منشورة بعد</p>
          ) : (
            <div className="space-y-3">
              {lectures.map((lec, idx) => (
                <div key={lec.id} className="p-4 rounded-2xl bg-secondary/50 border border-border space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold">
                      {idx + 1}. {lec.title}
                    </h3>
                    {lec.duration_minutes > 0 && (
                      <Badge variant="outline">{lec.duration_minutes} دقيقة</Badge>
                    )}
                  </div>
                  {lec.description && <p className="text-sm text-muted-foreground">{lec.description}</p>}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {lec.video_url && (
                      <a href={lec.video_url} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" variant="outline">
                          <Video className="h-3.5 w-3.5 ml-1" />
                          فيديو
                        </Button>
                      </a>
                    )}
                    {lec.audio_url && (
                      <a href={lec.audio_url} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" variant="outline">
                          <Headphones className="h-3.5 w-3.5 ml-1" />
                          صوت
                        </Button>
                      </a>
                    )}
                  </div>
                  {lec.transcript && (
                    <details className="pt-2">
                      <summary className="text-xs font-medium text-primary cursor-pointer">قراءة التفريغ النصي</summary>
                      <p className="mt-2 text-sm text-muted-foreground whitespace-pre-wrap">{lec.transcript}</p>
                    </details>
                  )}
                </div>
              ))}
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
      <Suspense fallback={<div className="max-w-4xl mx-auto p-6"><Skeleton className="h-64 w-full rounded-3xl" /></div>}>
        <ViewContent />
      </Suspense>
    </PublicShell>
  )
}
