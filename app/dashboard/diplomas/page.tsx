"use client"

import { useEffect, useState } from "react"
import DashboardLayout from "@/components/dashboard-layout"
import DiplomasView from "@/components/diplomas-view"
import { COLLECTIONS, listDocuments } from "@/lib/firebase/db"
import { Loader2 } from "lucide-react"

export default function DiplomasPage() {
  const [courses, setCourses] = useState<any[]>([])
  const [lecturers, setLecturers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      listDocuments<any>(COLLECTIONS.SPECIAL_DIPLOMAS, { orderByField: "created_at", orderDirection: "desc" }),
      listDocuments<any>(COLLECTIONS.LECTURERS, { whereField: "is_active", whereValue: true }),
    ])
      .then(([diplomaDocs, lecturerDocs]) => {
        const lecturerMap = new Map(lecturerDocs.map((l) => [l.id, l]))
        setCourses(
          diplomaDocs.map((d) => ({
            ...d,
            lecturers:
              d.lecturer_id && lecturerMap.has(d.lecturer_id)
                ? { name: lecturerMap.get(d.lecturer_id)!.name }
                : null,
          }))
        )
        setLecturers(lecturerDocs.sort((a, b) => (a.name || "").localeCompare(b.name || "")))
      })
      .catch((err) => console.error("Failed to fetch diplomas:", err))
      .finally(() => setLoading(false))
  }, [])

  return (
    <DashboardLayout>
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <DiplomasView
          courses={courses}
          lecturers={lecturers}
          onDeleted={(id) => setCourses((prev) => prev.filter((c) => c.id !== id))}
        />
      )}
    </DashboardLayout>
  )
}
