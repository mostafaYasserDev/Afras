"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import DashboardLayout from "@/components/dashboard-layout"
import { COLLECTIONS, getDocument } from "@/lib/firebase/db"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowRight, Edit, FileText, Loader2 } from "lucide-react"

function MortajezDetailContent() {
  const searchParams = useSearchParams()
  const id = searchParams.get("id")
  const type = searchParams.get("type") || "article"
  const [item, setItem] = useState<any>(null)
  const [resolvedType, setResolvedType] = useState(type)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }
    async function load() {
      try {
        if (type === "transcript") {
          const t = await getDocument(COLLECTIONS.MORTAJEZ_TRANSCRIPTS, id!)
          if (t) {
            setItem(t)
            setResolvedType("transcript")
            return
          }
        }
        const a = await getDocument(COLLECTIONS.MORTAJEZ_ARTICLES, id!)
        if (a) {
          setItem(a)
          setResolvedType("article")
          return
        }
        const t = await getDocument(COLLECTIONS.MORTAJEZ_TRANSCRIPTS, id!)
        if (t) {
          setItem(t)
          setResolvedType("transcript")
        }
      } catch (err) {
        console.error("Failed to load mortajez item:", err)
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

  if (!item) {
    return <p className="text-center text-muted-foreground py-12">لم يتم العثور على المحتوى</p>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/dashboard/mortajez">
          <Button variant="outline" size="sm">
            <ArrowRight className="h-4 w-4 ml-2" />
            العودة إلى مجلة المرتجز
          </Button>
        </Link>
        <Link href={`/dashboard/mortajez/edit?id=${item.id}&type=${resolvedType}`}>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground" size="sm">
            <Edit className="h-4 w-4 ml-2" />
            تعديل
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <CardTitle className="text-2xl">{item.title}</CardTitle>
            <div className="flex gap-2">
              <Badge variant="outline">{resolvedType === "transcript" ? "تفريغ" : "مقال"}</Badge>
              <Badge variant={item.is_published ? "default" : "secondary"}>
                {item.is_published ? "منشور" : "مسودة"}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {item.excerpt && <p className="text-muted-foreground">{item.excerpt}</p>}
          {item.file_url && (
            <div className="flex items-center gap-2 p-3 bg-muted rounded-md">
              <FileText className="h-4 w-4" />
              <a href={item.file_url} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                فتح الملف المرفق
              </a>
            </div>
          )}
          <div className="whitespace-pre-wrap leading-relaxed text-foreground">{item.content || "لا يوجد نص"}</div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function MortajezDetailPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <MortajezDetailContent />
      </Suspense>
    </DashboardLayout>
  )
}
