"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import DiplomaLecturesView from "@/components/diploma-lectures-view"
import { COLLECTIONS, getDocument, listDocuments } from "@/lib/firebase/db"
import { Loader2 } from "lucide-react"

function DiplomaLecturesContent() {
  const searchParams = useSearchParams()
  const diplomaId = searchParams.get("diplomaId")
  const [diploma, setDiploma] = useState<any>(null)
  const [lectures, setLectures] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!diplomaId) {
      setLoading(false)
      return
    }
    Promise.all([
      getDocument(COLLECTIONS.SPECIAL_DIPLOMAS, diplomaId),
      listDocuments<any>(COLLECTIONS.SPECIAL_DIPLOMA_LECTURES, { whereField: "diploma_id", whereValue: diplomaId }),
    ])
      .then(([diplomaDoc, lectureDocs]) => {
        setDiploma(diplomaDoc)
        setLectures(lectureDocs.sort((a, b) => (a.order_number || 0) - (b.order_number || 0)))
      })
      .catch((err) => console.error("Failed to fetch diploma lectures:", err))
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
    <DiplomaLecturesView
      diploma={diploma}
      lectures={lectures}
      onDeleted={(id) => setLectures((prev) => prev.filter((l) => l.id !== id))}
    />
  )
}

export default function DiplomaLecturesPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <DiplomaLecturesContent />
      </Suspense>
    </DashboardLayout>
  )
}
