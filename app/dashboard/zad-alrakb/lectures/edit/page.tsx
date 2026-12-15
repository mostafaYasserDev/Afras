"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import LectureForm from "@/components/lecture-form"
import { COLLECTIONS, getDocument, listDocuments } from "@/lib/firebase/db"
import { Loader2 } from "lucide-react"

function EditZadLectureContent() {
  const searchParams = useSearchParams()
  const courseId = searchParams.get("courseId")
  const lectureId = searchParams.get("lectureId")
  const [course, setCourse] = useState<any>(null)
  const [lecture, setLecture] = useState<any>(null)
  const [lecturers, setLecturers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!courseId || !lectureId) {
      setLoading(false)
      return
    }
    Promise.all([
      getDocument(COLLECTIONS.ZAD_COURSES, courseId),
      getDocument(COLLECTIONS.ZAD_LECTURES, lectureId),
      listDocuments<any>(COLLECTIONS.LECTURERS, { whereField: "is_active", whereValue: true }),
    ])
      .then(([courseDoc, lectureDoc, lecs]) => {
        setCourse(courseDoc)
        setLecture(lectureDoc)
        setLecturers(lecs.sort((a, b) => (a.name || "").localeCompare(b.name || "")))
      })
      .catch((err) => console.error("Failed to fetch lecture:", err))
      .finally(() => setLoading(false))
  }, [courseId, lectureId])

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!course || !lecture) {
    return <p className="text-center text-muted-foreground py-12">لم يتم العثور على المحاضرة</p>
  }

  return (
    <LectureForm
      course={course}
      lecture={lecture}
      mode="edit"
      lecturers={lecturers}
      collectionName={COLLECTIONS.ZAD_LECTURES}
      parentField="course_id"
      returnHref={`/dashboard/zad-alrakb/lectures?courseId=${course.id}`}
    />
  )
}

export default function EditZadLecturePage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <EditZadLectureContent />
      </Suspense>
    </DashboardLayout>
  )
}
