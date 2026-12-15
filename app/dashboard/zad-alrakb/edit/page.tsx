"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import CourseForm from "@/components/course-form"
import { COLLECTIONS, getDocument, listDocuments } from "@/lib/firebase/db"
import { Skeleton } from "@/components/ui/skeleton"

function EditCourseContent() {
  const searchParams = useSearchParams()
  const id = searchParams.get("id")
  const [course, setCourse] = useState<any>(null)
  const [lecturers, setLecturers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }
    Promise.all([
      getDocument(COLLECTIONS.ZAD_COURSES, id),
      listDocuments<any>(COLLECTIONS.LECTURERS, { whereField: "is_active", whereValue: true }),
    ])
      .then(([courseDoc, lecs]) => {
        setCourse(courseDoc)
        setLecturers(lecs.sort((a, b) => (a.name || "").localeCompare(b.name || "")))
      })
      .catch((err) => console.error("Failed to fetch course:", err))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <Skeleton className="h-96 max-w-3xl mx-auto rounded-3xl" />
  if (!course) return <p className="text-center text-muted-foreground py-12">لم يتم العثور على الدورة</p>

  return <CourseForm lecturers={lecturers} course={course} mode="edit" />
}

export default function EditZadAlrakbCoursePage() {
  return (
    <DashboardLayout>
      <Suspense fallback={<Skeleton className="h-96 max-w-3xl mx-auto rounded-3xl" />}>
        <EditCourseContent />
      </Suspense>
    </DashboardLayout>
  )
}
