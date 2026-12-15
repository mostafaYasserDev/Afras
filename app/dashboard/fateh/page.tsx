"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import FatehContentView from "@/components/fateh-content-view"
import { COLLECTIONS, listDocuments } from "@/lib/firebase/db"
import { Loader2 } from "lucide-react"

function FatehPageContent() {
  const searchParams = useSearchParams()
  const selectedType = searchParams.get("type") || undefined
  const selectedCategory = searchParams.get("category") || undefined
  const selectedLecturer = searchParams.get("lecturer") || undefined

  const [content, setContent] = useState<any[]>([])
  const [lecturers, setLecturers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      listDocuments<any>(COLLECTIONS.FATEH_CONTENT, { orderByField: "created_at", orderDirection: "desc" }),
      listDocuments<any>(COLLECTIONS.LECTURERS, { whereField: "is_active", whereValue: true }),
    ])
      .then(([items, lecs]) => {
        const lecturerMap = new Map(lecs.map((l) => [l.id, l]))
        setContent(
          items.map((item) => ({
            ...item,
            lecturers:
              item.lecturer_id && lecturerMap.has(item.lecturer_id)
                ? { name: lecturerMap.get(item.lecturer_id)!.name }
                : null,
          }))
        )
        setLecturers(lecs.sort((a, b) => (a.name || "").localeCompare(b.name || "")))
      })
      .catch((err) => console.error("Failed to fetch fateh content:", err))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <FatehContentView
      content={content}
      lecturers={lecturers}
      selectedType={selectedType}
      selectedCategory={selectedCategory}
      selectedLecturer={selectedLecturer}
      onDeleted={(id) => setContent((prev) => prev.filter((item) => item.id !== id))}
    />
  )
}

export default function FatehPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <FatehPageContent />
      </Suspense>
    </DashboardLayout>
  )
}
