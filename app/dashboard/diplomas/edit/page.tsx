"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import DiplomaForm from "@/components/diploma-form"
import DiplomaLecturesView from "@/components/diploma-lectures-view"
import { COLLECTIONS, getDocument, listDocuments } from "@/lib/firebase/db"
import { Loader2 } from "lucide-react"

function EditDiplomaContent() {
  const searchParams = useSearchParams()
  const id = searchParams.get("id")
  const [course, setCourse] = useState<any>(null)
  const [lectures, setLectures] = useState<any[]>([])
  const [lecturers, setLecturers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }
    Promise.all([
      getDocument(COLLECTIONS.SPECIAL_DIPLOMAS, id),
      listDocuments<any>(COLLECTIONS.SPECIAL_DIPLOMA_LECTURES, { whereField: "diploma_id", whereValue: id }),
      listDocuments<any>(COLLECTIONS.LECTURERS, { whereField: "is_active", whereValue: true }),
    ])
      .then(([diplomaDoc, lectureDocs, lecturerDocs]) => {
        setCourse(diplomaDoc)
        setLectures(lectureDocs.sort((a, b) => (a.order_number || 0) - (b.order_number || 0)))
        setLecturers(lecturerDocs.sort((a, b) => (a.name || "").localeCompare(b.name || "")))
      })
      .catch((err) => console.error("Failed to fetch diploma:", err))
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
    return <p className="text-center text-muted-foreground py-12">لم يتم العثور على الدبلومة</p>
  }

  return (
    <div className="space-y-8">
      <DiplomaForm lecturers={lecturers} course={course} mode="edit" />
      <DiplomaLecturesView
        diploma={course}
        lectures={lectures}
        onDeleted={(lectureId) => setLectures((prev) => prev.filter((l) => l.id !== lectureId))}
      />
    </div>
  )
}

export default function EditDiplomaPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <EditDiplomaContent />
      </Suspense>
    </DashboardLayout>
  )
}
