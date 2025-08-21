import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import LectureForm from "@/components/lecture-form"

interface EditLecturePageProps {
  params: Promise<{ id: string; lectureId: string }>
}

export default async function ZadEditLecturePage({ params }: EditLecturePageProps) {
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

  const { data: course } = await supabase
    .from("zad_alrakb_courses")
    .select(`*`)
    .eq("id", id)
    .single()

  if (!course) {
    redirect("/dashboard/zad-alrakb")
  }

  const { data: lecture } = await supabase
    .from("zad_alrakb_lectures")
    .select("*")
    .eq("id", lectureId)
    .single()

  if (!lecture) {
    redirect(`/dashboard/zad-alrakb/${id}/lectures`)
  }

  const { data: lecturers } = await supabase.from("lecturers").select("id, name").eq("is_active", true).order("name")

  return (
    <DashboardLayout>
      <LectureForm course={course} lecture={lecture} mode="edit" lecturers={lecturers || []} />
    </DashboardLayout>
  )
}


