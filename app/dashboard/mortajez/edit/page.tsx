"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import ArticleForm from "@/components/article-form"
import { COLLECTIONS, getDocument, listDocuments } from "@/lib/firebase/db"
import { Loader2 } from "lucide-react"

function EditMortajezContent() {
  const searchParams = useSearchParams()
  const id = searchParams.get("id")
  const type = searchParams.get("type") || "article"
  const [article, setArticle] = useState<any>(null)
  const [lecturers, setLecturers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }
    async function load() {
      try {
        const [lecs, primary] = await Promise.all([
          listDocuments<any>(COLLECTIONS.LECTURERS, { whereField: "is_active", whereValue: true }),
          getDocument<any>(
            type === "transcript" ? COLLECTIONS.MORTAJEZ_TRANSCRIPTS : COLLECTIONS.MORTAJEZ_ARTICLES,
            id!
          ),
        ])
        setLecturers(lecs.sort((a, b) => (a.name || "").localeCompare(b.name || "")))
        if (primary) {
          setArticle({ ...primary, article_type: type })
        } else {
          const fallbackCol = type === "transcript" ? COLLECTIONS.MORTAJEZ_ARTICLES : COLLECTIONS.MORTAJEZ_TRANSCRIPTS
          const fallbackType = type === "transcript" ? "article" : "transcript"
          const fallback = await getDocument<any>(fallbackCol, id!)
          if (fallback) setArticle({ ...fallback, article_type: fallbackType })
        }
      } catch (err) {
        console.error("Failed to fetch mortajez item:", err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id, type])

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!article) {
    return <p className="text-center text-muted-foreground py-12">لم يتم العثور على المحتوى</p>
  }

  return <ArticleForm lecturers={lecturers} tracks={[]} article={article} mode="edit" articleType={article.article_type} />
}

export default function EditMortajezPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <EditMortajezContent />
      </Suspense>
    </DashboardLayout>
  )
}
