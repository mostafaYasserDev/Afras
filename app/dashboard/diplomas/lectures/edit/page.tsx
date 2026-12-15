"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import LectureForm from "@/components/lecture-form"
import { COLLECTIONS, getDocument, listDocuments } from "@/lib/firebase/db"
import { Loader2 } from "lucide-react"

function EditDiplomaLectureContent() {
  const searchParams = useSearchParams()
  const diplomaId = searchParams.get("diplomaId")
  const lectureId = searchParams.get("lectureId")
  const [diploma, setDiploma] = useState<any>(null)
  const [lecture, setLecture] = useState<any>(null)
  const [lecturers, setLecturers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!diplomaId || !lectureId) {
      setLoading(false)
      return
    }
    Promise.all([
      getDocument(COLLECTIONS.SPECIAL_DIPLOMAS, diplomaId),
      getDocument(COLLECTIONS.SPECIAL_DIPLOMA_LECTURES, lectureId),
      listDocuments<any>(COLLECTIONS.LECTURERS, { whereField: "is_active", whereValue: true }),
    ])
      .then(([diplomaDoc, lectureDoc, lecs]) => {
        setDiploma(diplomaDoc)
        setLecture(lectureDoc)
        setLecturers(lecs.sort((a, b) => (a.name || "").localeCompare(b.name || "")))
      })
      .catch((err) => console.error("Failed to fetch diploma lecture:", err))
      .finally(() => setLoading(false))
  }, [diplomaId, lectureId])

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!diploma || !lecture) {
    return <p className="text-center text-muted-foreground py-12">لم يتم العثور على المحاضرة</p>
  }

  return (
    <LectureForm
      course={diploma}
      lecture={lecture}
      mode="edit"
      lecturers={lecturers}
      collectionName={COLLECTIONS.SPECIAL_DIPLOMA_LECTURES}
      parentField="diploma_id"
      returnHref={`/dashboard/diplomas/detail?id=${diploma.id}`}
    />
  )
}

export default function EditDiplomaLecturePage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <EditDiplomaLectureContent />
      </Suspense>
    </DashboardLayout>
  )
}
