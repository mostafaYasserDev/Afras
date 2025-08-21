import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import LectureForm from "@/components/lecture-form"

interface PageProps {
  params: Promise<{ id: string; lectureId: string }>
}

export default async function EditDiplomaLecturePage({ params }: PageProps) {
  if (!isSupabaseConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <h1 className="text-2xl font-bold mb-4 text-foreground">يرجى ربط Supabase للبدء</h1>
      </div>
    )
  }

  const supabase = await createClient()
  const { id, lectureId } = await params

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: diploma } = await supabase
    .from("special_diplomas")
    .select("*")
    .eq("id", id)
    .single()

  if (!diploma) notFound()

  const { data: lecture } = await supabase
    .from("special_diploma_lectures")
    .select("*")
    .eq("id", lectureId)
    .single()

  if (!lecture) notFound()

  const { data: lecturers } = await supabase.from("lecturers").select("id, name").eq("is_active", true).order("name")

  return (
    <DashboardLayout>
      <LectureForm course={{ id: diploma.id, title: diploma.title } as any} lecture={lecture as any} mode="edit" lecturers={lecturers || []} />
    </DashboardLayout>
  )
}


