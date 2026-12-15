"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import CourseLecturesView from "@/components/course-lectures-view"
import { COLLECTIONS, getDocument, listDocuments } from "@/lib/firebase/db"
import { Loader2 } from "lucide-react"

function ZadLecturesContent() {
  const searchParams = useSearchParams()
  const courseId = searchParams.get("courseId")
  const [course, setCourse] = useState<any>(null)
  const [lectures, setLectures] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!courseId) {
      setLoading(false)
      return
    }
    Promise.all([
      getDocument(COLLECTIONS.ZAD_COURSES, courseId),
      listDocuments<any>(COLLECTIONS.ZAD_LECTURES, { whereField: "course_id", whereValue: courseId }),
    ])
      .then(([courseDoc, lectureDocs]) => {
        setCourse(courseDoc)
        setLectures(lectureDocs.sort((a, b) => (a.order_number || 0) - (b.order_number || 0)))
      })
      .catch((err) => console.error("Failed to fetch course lectures:", err))
      .finally(() => setLoading(false))
  }, [courseId])

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!course) {
    return <p className="text-center text-muted-foreground py-12">لم يتم العثور على الدورة</p>
  }

  return (
    <CourseLecturesView
      course={course}
      lectures={lectures}
      onDeleted={(id) => setLectures((prev) => prev.filter((l) => l.id !== id))}
    />
  )
}

export default function ZadLecturesPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <ZadLecturesContent />
      </Suspense>
    </DashboardLayout>
  )
}
