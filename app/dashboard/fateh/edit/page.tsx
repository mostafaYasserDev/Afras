"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import FatehContentForm from "@/components/fateh-content-form"
import { COLLECTIONS, getDocument, listDocuments } from "@/lib/firebase/db"
import { Loader2 } from "lucide-react"

function EditFatehContent() {
  const searchParams = useSearchParams()
  const id = searchParams.get("id")
  const [content, setContent] = useState<any>(null)
  const [lecturers, setLecturers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }
    Promise.all([
      getDocument(COLLECTIONS.FATEH_CONTENT, id),
      listDocuments<any>(COLLECTIONS.LECTURERS, { whereField: "is_active", whereValue: true }),
    ])
      .then(([item, lecs]) => {
        setContent(item)
        setLecturers(lecs.sort((a, b) => (a.name || "").localeCompare(b.name || "")))
      })
      .catch((err) => console.error("Failed to fetch fateh item:", err))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!content) {
    return <p className="text-center text-muted-foreground py-12">لم يتم العثور على المحتوى</p>
  }

  return <FatehContentForm lecturers={lecturers} content={content} mode="edit" />
}

export default function EditFatehPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <EditFatehContent />
      </Suspense>
    </DashboardLayout>
  )
}
