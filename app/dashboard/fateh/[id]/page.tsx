import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Calendar, MapPin, Play, Headphones, FileText } from "lucide-react"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function FatehDetailsPage({ params }: PageProps) {
  if (!isSupabaseConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <h1 className="text-2xl font-bold mb-4 text-foreground">يرجى ربط Supabase للبدء</h1>
      </div>
    )
  }

  const supabase = await createClient()
  const { id } = await params

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: item } = await supabase
    .from("fateh_content")
    .select("*, lecturers:lecturer_id (name)")
    .eq("id", id)
    .single()

  if (!item) {
    notFound()
  }

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return "غير محدد"
    try {
      const df = new Intl.DateTimeFormat("ar-EG-u-ca-gregory-nu-latn", {
        timeZone: "UTC",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
      return df.format(new Date(dateString))
    } catch {
      const d = new Date(dateString as string)
      return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`
    }
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-[#111812]">{item.title}</h1>
          <div className="flex gap-2">
            <Link href={`/dashboard/fateh/${id}/edit`}>
              <Button variant="outline">تعديل</Button>
            </Link>
            <Link href="/dashboard/fateh">
              <Button variant="outline">عودة</Button>
            </Link>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">لقاء</Badge>
              <Badge variant={item.is_published ? "default" : "secondary"}>{item.is_published ? "منشور" : "مسودة"}</Badge>
              {item.is_featured && <Badge className="bg-yellow-100 text-yellow-800">مميز</Badge>}
              {item.lecturers?.name ? <Badge variant="secondary">{item.lecturers.name}</Badge> : null}
              {item.category ? <Badge variant="secondary">{item.category}</Badge> : null}
            </div>
            <CardTitle className="text-base text-gray-600">{formatDate(item.meeting_date)}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {item.description && (
              <div className="prose prose-sm max-w-none">
                <p className="whitespace-pre-wrap">{item.description}</p>
              </div>
            )}

            {item.location && (
              <div className="flex items-center text-sm text-gray-700">
                <MapPin className="h-4 w-4 ml-2" />
                <span>{item.location}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-700">
              {item.video_url && (
                <a href={item.video_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center underline">
                  <Play className="h-4 w-4 ml-1" /> فيديو
                </a>
              )}
              {item.audio_url && (
                <a href={item.audio_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center underline">
                  <Headphones className="h-4 w-4 ml-1" /> صوتي
                </a>
              )}
              {item.document_url && (
                <a href={item.document_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center underline">
                  <FileText className="h-4 w-4 ml-1" /> مستند
                </a>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}


