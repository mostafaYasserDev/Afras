"use client"

import { useEffect, useState } from "react"
import DashboardLayout from "@/components/dashboard-layout"
import CourseForm from "@/components/course-form"
import { COLLECTIONS, listDocuments } from "@/lib/firebase/db"
import { Skeleton } from "@/components/ui/skeleton"

export default function AddZadAlrakbCoursePage() {
  const [lecturers, setLecturers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    listDocuments<any>(COLLECTIONS.LECTURERS, { whereField: "is_active", whereValue: true })
      .then((docs) => setLecturers(docs.sort((a, b) => (a.name || "").localeCompare(b.name || ""))))
      .catch((err) => console.error("Failed to load lecturers:", err))
      .finally(() => setLoading(false))
  }, [])

  return (
    <DashboardLayout>
      {loading ? <Skeleton className="h-96 max-w-3xl mx-auto rounded-3xl" /> : <CourseForm lecturers={lecturers} />}
    </DashboardLayout>
  )
}
