"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import LectureForm from "@/components/lecture-form"
import { COLLECTIONS, getDocument, listDocuments } from "@/lib/firebase/db"
import { Loader2 } from "lucide-react"

function AddDiplomaLectureContent() {
  const searchParams = useSearchParams()
  const diplomaId = searchParams.get("diplomaId")
  const [diploma, setDiploma] = useState<any>(null)
  const [lecturers, setLecturers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!diplomaId) {
      setLoading(false)
      return
    }
    Promise.all([
      getDocument(COLLECTIONS.SPECIAL_DIPLOMAS, diplomaId),
      listDocuments<any>(COLLECTIONS.LECTURERS, { whereField: "is_active", whereValue: true }),
    ])
      .then(([diplomaDoc, lecs]) => {
        setDiploma(diplomaDoc)
        setLecturers(lecs.sort((a, b) => (a.name || "").localeCompare(b.name || "")))
      })
      .catch((err) => console.error("Failed to fetch diploma:", err))
      .finally(() => setLoading(false))
  }, [diplomaId])

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!diploma) {
    return <p className="text-center text-muted-foreground py-12">لم يتم العثور على الدبلومة</p>
  }

  return (
    <LectureForm
      course={diploma}
      mode="add"
      lecturers={lecturers}
      collectionName={COLLECTIONS.SPECIAL_DIPLOMA_LECTURES}
      parentField="diploma_id"
      returnHref={`/dashboard/diplomas/detail?id=${diploma.id}`}
    />
  )
}

export default function AddDiplomaLecturePage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <AddDiplomaLectureContent />
      </Suspense>
    </DashboardLayout>
  )
}
