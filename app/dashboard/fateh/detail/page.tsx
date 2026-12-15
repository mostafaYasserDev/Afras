"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import DashboardLayout from "@/components/dashboard-layout"
import { COLLECTIONS, getDocument } from "@/lib/firebase/db"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowRight, Edit, Loader2 } from "lucide-react"

function FatehDetailContent() {
  const searchParams = useSearchParams()
  const id = searchParams.get("id")
  const [item, setItem] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }
    getDocument(COLLECTIONS.FATEH_CONTENT, id)
      .then(setItem)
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

  if (!item) {
    return <p className="text-center text-muted-foreground py-12">لم يتم العثور على المحتوى</p>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/dashboard/fateh">
          <Button variant="outline" size="sm">
            <ArrowRight className="h-4 w-4 ml-2" />
            العودة إلى مسار فاتح
          </Button>
        </Link>
        <Link href={`/dashboard/fateh/edit?id=${item.id}`}>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground" size="sm">
            <Edit className="h-4 w-4 ml-2" />
            تعديل
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl">{item.title}</CardTitle>
            <Badge variant={item.is_published ? "default" : "secondary"}>
              {item.is_published ? "منشور" : "مسودة"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {item.description && <p className="text-muted-foreground whitespace-pre-wrap">{item.description}</p>}
          {item.location && <p className="text-sm">المكان: {item.location}</p>}
          {item.video_url && (
            <p className="text-sm">
              رابط الفيديو:{" "}
              <a href={item.video_url} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                {item.video_url}
              </a>
            </p>
          )}
          {item.audio_url && (
            <p className="text-sm">
              رابط الصوت:{" "}
              <a href={item.audio_url} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                {item.audio_url}
              </a>
            </p>
          )}
          {item.document_url && (
            <p className="text-sm">
              رابط المستند:{" "}
              <a href={item.document_url} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                {item.document_url}
              </a>
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default function FatehDetailPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <FatehDetailContent />
      </Suspense>
    </DashboardLayout>
  )
}
