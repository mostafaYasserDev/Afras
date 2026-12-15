"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import CoursesListView from "@/components/courses-list-view"
import { COLLECTIONS, listDocuments } from "@/lib/firebase/db"
import { Loader2 } from "lucide-react"

function ZadAlrakbContent() {
  const searchParams = useSearchParams()
  const selectedTrack = searchParams.get("track") || "zad-alrakb"
  const [courses, setCourses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      listDocuments<any>(COLLECTIONS.ZAD_COURSES, { orderByField: "created_at", orderDirection: "desc" }),
      listDocuments<any>(COLLECTIONS.ZAD_LECTURES),
      listDocuments<any>(COLLECTIONS.LECTURERS),
    ])
      .then(([courseDocs, lectureDocs, lecturerDocs]) => {
        const lecturerMap = new Map(lecturerDocs.map((l) => [l.id, l]))
        const lecturesByCourse = new Map<string, { id: string }[]>()
        for (const lec of lectureDocs) {
          if (!lec.course_id) continue
          const arr = lecturesByCourse.get(lec.course_id) || []
          arr.push({ id: lec.id })
          lecturesByCourse.set(lec.course_id, arr)
        }
        setCourses(
          courseDocs.map((c) => ({
            ...c,
            lecturers:
              c.lecturer_id && lecturerMap.has(c.lecturer_id)
                ? [{ name: lecturerMap.get(c.lecturer_id)!.name }]
                : null,
            lectures: lecturesByCourse.get(c.id) || [],
          }))
        )
      })
      .catch((err) => console.error("Failed to load zad alrakb courses:", err))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return <CoursesListView courses={courses} tracks={[]} selectedTrack={selectedTrack} />
}

export default function ZadAlrakbPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <ZadAlrakbContent />
      </Suspense>
    </DashboardLayout>
  )
}
