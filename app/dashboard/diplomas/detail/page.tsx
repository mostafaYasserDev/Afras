"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import DashboardLayout from "@/components/dashboard-layout"
import DiplomaLecturesView from "@/components/diploma-lectures-view"
import { COLLECTIONS, getDocument, listDocuments } from "@/lib/firebase/db"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowRight, Edit, Loader2 } from "lucide-react"

function DiplomaDetailContent() {
  const searchParams = useSearchParams()
  const id = searchParams.get("id")
  const [diploma, setDiploma] = useState<any>(null)
  const [lectures, setLectures] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }
    Promise.all([
      getDocument(COLLECTIONS.SPECIAL_DIPLOMAS, id),
      listDocuments<any>(COLLECTIONS.SPECIAL_DIPLOMA_LECTURES, { whereField: "diploma_id", whereValue: id }),
    ])
      .then(([diplomaDoc, lectureDocs]) => {
        setDiploma(diplomaDoc)
        setLectures(lectureDocs.sort((a, b) => (a.order_number || 0) - (b.order_number || 0)))
      })
      .catch((err) => console.error("Failed to fetch diploma:", err))
      .finally(() => setLoading(false))
  }, [id])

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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/dashboard/diplomas">
          <Button variant="outline" size="sm">
            <ArrowRight className="h-4 w-4 ml-2" />
            العودة إلى الدبلومات
          </Button>
        </Link>
        <Link href={`/dashboard/diplomas/edit?id=${diploma.id}`}>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground" size="sm">
            <Edit className="h-4 w-4 ml-2" />
            تعديل الدبلومة
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl">{diploma.title}</CardTitle>
            <Badge variant={diploma.is_published ? "default" : "secondary"}>
              {diploma.is_published ? "منشور" : "مسودة"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-muted-foreground whitespace-pre-wrap">{diploma.description}</p>
          {diploma.requirements && (
            <p className="text-sm">
              <strong>المتطلبات:</strong> {diploma.requirements}
            </p>
          )}
        </CardContent>
      </Card>

      <DiplomaLecturesView
        diploma={diploma}
        lectures={lectures}
        onDeleted={(lectureId) => setLectures((prev) => prev.filter((l) => l.id !== lectureId))}
      />
    </div>
  )
}

export default function DiplomaDetailPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <DiplomaDetailContent />
      </Suspense>
    </DashboardLayout>
  )
}
