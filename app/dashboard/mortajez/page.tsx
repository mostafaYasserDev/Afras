"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import ArticlesView from "@/components/articles-view"
import { COLLECTIONS, listDocuments } from "@/lib/firebase/db"
import { Loader2 } from "lucide-react"

function MortajezContent() {
  const searchParams = useSearchParams()
  const selectedCategory = searchParams.get("category") || undefined
  const selectedAuthor = searchParams.get("author") || undefined
  const selectedType = searchParams.get("type") || undefined
  const [articles, setArticles] = useState<any[]>([])
  const [lecturers, setLecturers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      listDocuments<any>(COLLECTIONS.MORTAJEZ_ARTICLES, { orderByField: "created_at", orderDirection: "desc" }),
      listDocuments<any>(COLLECTIONS.MORTAJEZ_TRANSCRIPTS, { orderByField: "created_at", orderDirection: "desc" }),
      listDocuments<any>(COLLECTIONS.LECTURERS, { whereField: "is_active", whereValue: true }),
    ])
      .then(([arts, trans, lecs]) => {
        const lecturerMap = new Map(lecs.map((l) => [l.id, l]))
        const normalized = [
          ...arts.map((a) => ({
            id: a.id,
            title: a.title,
            content: a.content || "",
            excerpt: a.excerpt || "",
            category: a.category || "",
            tags: a.tags || [],
            is_featured: Boolean(a.is_featured),
            is_published: Boolean(a.is_published),
            created_at: a.created_at || "",
            lecturers: a.author_id && lecturerMap.has(a.author_id) ? { name: lecturerMap.get(a.author_id)!.name } : null,
            author: a.author_id ? lecturerMap.get(a.author_id)?.name : undefined,
            learning_tracks: { name: "مجلة المرتجز", color: "#58595b" },
            article_type: "article",
            file_url: "",
            file_type: "",
            file_size_mb: 0,
          })),
          ...trans.map((t) => ({
            id: t.id,
            title: t.title,
            content: t.content || "",
            excerpt: "",
            category: "",
            tags: [],
            is_featured: Boolean(t.is_featured),
            is_published: Boolean(t.is_published),
            created_at: t.created_at || "",
            lecturers: null,
            author: undefined,
            learning_tracks: { name: "مجلة المرتجز", color: "#58595b" },
            article_type: "transcript",
            file_url: t.file_url || "",
            file_type: t.file_type || "",
            file_size_mb: t.file_size_mb || 0,
          })),
        ]
        setArticles(normalized)
        setLecturers(lecs.sort((a, b) => (a.name || "").localeCompare(b.name || "")))
      })
      .catch((err) => console.error("Failed to fetch mortajez content:", err))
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
    <ArticlesView
      articles={articles}
      lecturers={lecturers}
      tracks={[]}
      selectedCategory={selectedCategory}
      selectedAuthor={selectedAuthor}
      selectedTrack="mortajez"
      selectedType={selectedType}
      onDeleted={(id) => setArticles((prev) => prev.filter((a) => a.id !== id))}
    />
  )
}

export default function MortajezPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <MortajezContent />
      </Suspense>
    </DashboardLayout>
  )
}
