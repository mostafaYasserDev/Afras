import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import DiplomaLecturesView from "@/components/diploma-lectures-view"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function DiplomaDetailsPage({ params }: PageProps) {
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

  const { data: diploma } = await supabase
    .from("special_diplomas")
    .select("*, lecturers:lecturer_id (name)")
    .eq("id", id)
    .single()
  const { data: lectures } = await supabase
    .from("special_diploma_lectures")
    .select("*")
    .eq("diploma_id", id)
    .order("order_number")

  if (!diploma) {
    notFound()
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-10">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-[#111812]">{diploma.title}</h1>
          <div className="flex gap-2">
            <Link href={`/dashboard/diplomas/${id}/edit`}>
              <Button variant="outline">تعديل</Button>
            </Link>
            <Link href="/dashboard/diplomas">
              <Button variant="outline">عودة</Button>
            </Link>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              {diploma.is_featured && <Badge className="bg-yellow-100 text-yellow-800">مميز</Badge>}
              <Badge variant={diploma.is_published ? "default" : "secondary"}>
                {diploma.is_published ? "منشور" : "مسودة"}
              </Badge>
              {diploma.lecturers?.name ? <Badge variant="secondary">{diploma.lecturers.name}</Badge> : null}
            </div>
            <CardTitle className="text-base text-gray-600">تفاصيل الدبلومة</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {diploma.description && (
              <div className="prose prose-sm max-w-none">
                <p className="whitespace-pre-wrap">{diploma.description}</p>
              </div>
            )}
            {diploma.requirements && (
              <div className="text-sm text-gray-700">
                <span className="font-semibold">المتطلبات: </span>
                <span>{diploma.requirements}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Diploma lectures list */}
        <DiplomaLecturesView diploma={{ id: diploma.id, title: diploma.title }} lectures={(lectures || []) as any} />
      </div>
    </DashboardLayout>
  )
}


