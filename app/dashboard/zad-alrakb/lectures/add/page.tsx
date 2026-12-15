"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import LectureForm from "@/components/lecture-form"
import { COLLECTIONS, getDocument, listDocuments } from "@/lib/firebase/db"
import { Loader2 } from "lucide-react"

function AddZadLectureContent() {
  const searchParams = useSearchParams()
  const courseId = searchParams.get("courseId")
  const [course, setCourse] = useState<any>(null)
  const [lecturers, setLecturers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!courseId) {
      setLoading(false)
      return
    }
    Promise.all([
      getDocument(COLLECTIONS.ZAD_COURSES, courseId),
      listDocuments<any>(COLLECTIONS.LECTURERS, { whereField: "is_active", whereValue: true }),
    ])
      .then(([courseDoc, lecs]) => {
        setCourse(courseDoc)
        setLecturers(lecs.sort((a, b) => (a.name || "").localeCompare(b.name || "")))
      })
      .catch((err) => console.error("Failed to fetch course:", err))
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
    <LectureForm
      course={course}
      mode="add"
      lecturers={lecturers}
      collectionName={COLLECTIONS.ZAD_LECTURES}
      parentField="course_id"
      returnHref={`/dashboard/zad-alrakb/lectures?courseId=${course.id}`}
    />
  )
}

export default function AddZadLecturePage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <AddZadLectureContent />
      </Suspense>
    </DashboardLayout>
  )
}
