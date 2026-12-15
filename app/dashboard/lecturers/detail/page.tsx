"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import DashboardLayout from "@/components/dashboard-layout"
import { COLLECTIONS, getDocument, listDocuments } from "@/lib/firebase/db"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowRight, Edit, Mail, Phone, BookOpen, FileText, MessageSquare } from "lucide-react"

function LecturerDetailContent() {
  const searchParams = useSearchParams()
  const id = searchParams.get("id")
  const [lecturer, setLecturer] = useState<any>(null)
  const [courses, setCourses] = useState<any[]>([])
  const [articles, setArticles] = useState<any[]>([])
  const [meetings, setMeetings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }
    Promise.all([
      getDocument(COLLECTIONS.LECTURERS, id),
      listDocuments<any>(COLLECTIONS.ZAD_COURSES, { whereField: "lecturer_id", whereValue: id }),
      listDocuments<any>(COLLECTIONS.MORTAJEZ_ARTICLES, { whereField: "author_id", whereValue: id }),
      listDocuments<any>(COLLECTIONS.AJDAL_MEETINGS, { whereField: "lecturer_id", whereValue: id }),
    ])
      .then(([lec, cDocs, aDocs, mDocs]) => {
        setLecturer(lec)
        setCourses(cDocs)
        setArticles(aDocs)
        setMeetings(mDocs)
      })
      .catch((err) => console.error("Failed to fetch lecturer details:", err))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-36 w-full rounded-3xl" />
        <Skeleton className="h-48 w-full rounded-3xl" />
      </div>
    )
  }

  if (!lecturer) {
    return <p className="text-center text-muted-foreground py-12">لم يتم العثور على المحاضر</p>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/dashboard/lecturers">
          <Button variant="outline" size="sm">
            <ArrowRight className="h-4 w-4 ml-1" />
            العودة للمحاضرين
          </Button>
        </Link>
        <Link href={`/dashboard/lecturers/edit?id=${lecturer.id}`}>
          <Button size="sm">
            <Edit className="h-4 w-4 ml-1" />
            تعديل البيانات
          </Button>
        </Link>
      </div>

      <div className="ios-card p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <Avatar className="h-20 w-20 ring-2 ring-primary/20">
          <AvatarImage src={lecturer.photo_url || "/placeholder.svg"} alt={lecturer.name} />
          <AvatarFallback className="text-xl font-bold bg-primary/10 text-primary">
            {(lecturer.name || "م")[0]}
          </AvatarFallback>
        </Avatar>
        <div className="space-y-2 flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold">{lecturer.name}</h1>
            {lecturer.specialization && <Badge variant="secondary">{lecturer.specialization}</Badge>}
          </div>
          {lecturer.bio && <p className="text-muted-foreground">{lecturer.bio}</p>}
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            {lecturer.email && (
              <span className="flex items-center gap-1.5">
                <Mail className="h-4 w-4" />
                {lecturer.email}
              </span>
            )}
            {lecturer.phone && (
              <span className="flex items-center gap-1.5">
                <Phone className="h-4 w-4" />
                <span className="ltr">{lecturer.phone}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="ios-card p-5 space-y-3">
          <h3 className="font-bold flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-primary" />
            دورات زاد الركب ({courses.length})
          </h3>
          {courses.length === 0 ? (
            <p className="text-sm text-muted-foreground">لا توجد دورات مرتبطة</p>
          ) : (
            <div className="space-y-2">
              {courses.map((c) => (
                <Link key={c.id} href={`/dashboard/zad-alrakb/lectures?courseId=${c.id}`} className="block p-2.5 rounded-xl bg-secondary/50 hover:bg-secondary text-sm font-medium">
                  {c.title}
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="ios-card p-5 space-y-3">
          <h3 className="font-bold flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" />
            مقالات المرتجز ({articles.length})
          </h3>
          {articles.length === 0 ? (
            <p className="text-sm text-muted-foreground">لا توجد مقالات مرتبطة</p>
          ) : (
            <div className="space-y-2">
              {articles.map((a) => (
                <Link key={a.id} href={`/dashboard/mortajez/detail?id=${a.id}&type=article`} className="block p-2.5 rounded-xl bg-secondary/50 hover:bg-secondary text-sm font-medium">
                  {a.title}
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="ios-card p-5 space-y-3">
          <h3 className="font-bold flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-primary" />
            لقاءات الأجدل ({meetings.length})
          </h3>
          {meetings.length === 0 ? (
            <p className="text-sm text-muted-foreground">لا توجد لقاءات مرتبطة</p>
          ) : (
            <div className="space-y-2">
              {meetings.map((m) => (
                <Link key={m.id} href={`/dashboard/ajdal/edit?id=${m.id}`} className="block p-2.5 rounded-xl bg-secondary/50 hover:bg-secondary text-sm font-medium">
                  {m.title}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function LecturerDetailPage() {
  return (
    <DashboardLayout>
      <Suspense fallback={<Skeleton className="h-48 w-full rounded-3xl" />}>
        <LecturerDetailContent />
      </Suspense>
    </DashboardLayout>
  )
}
