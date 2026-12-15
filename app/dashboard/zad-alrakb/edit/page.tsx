"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import CourseForm from "@/components/course-form"
import { COLLECTIONS, getDocument } from "@/lib/firebase/db"
import { Loader2 } from "lucide-react"

function EditCourseContent() {
  const searchParams = useSearchParams()
  const id = searchParams.get("id")
  const [course, setCourse] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }
    getDocument(COLLECTIONS.ZAD_COURSES, id)
      .then(setCourse)
      .catch((err) => console.error("Failed to fetch course:", err))
      .finally(() => setLoading(false))
  }, [id])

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

  return <CourseForm tracks={[]} course={course} mode="edit" />
}

export default function EditZadAlrakbCoursePage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <EditCourseContent />
      </Suspense>
    </DashboardLayout>
  )
}
