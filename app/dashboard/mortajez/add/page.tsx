"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import ArticleForm from "@/components/article-form"
import { COLLECTIONS, listDocuments } from "@/lib/firebase/db"
import { Loader2 } from "lucide-react"

function AddMortajezContent() {
  const searchParams = useSearchParams()
  const type = searchParams.get("type") || "article"
  const [lecturers, setLecturers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    listDocuments<any>(COLLECTIONS.LECTURERS, { whereField: "is_active", whereValue: true })
      .then((docs) => setLecturers(docs.sort((a, b) => (a.name || "").localeCompare(b.name || ""))))
      .catch((err) => console.error("Failed to fetch lecturers:", err))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return <ArticleForm lecturers={lecturers} tracks={[]} mode="add" articleType={type} />
}

export default function AddMortajezPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <AddMortajezContent />
      </Suspense>
    </DashboardLayout>
  )
}
