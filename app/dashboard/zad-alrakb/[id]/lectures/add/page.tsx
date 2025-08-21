import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import LectureForm from "@/components/lecture-form"

interface AddLecturePageProps {
  params: Promise<{ id: string }>
}

export default async function ZadAddLecturePage({ params }: AddLecturePageProps) {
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

  const { data: course } = await supabase
    .from("zad_alrakb_courses")
    .select(`*`)
    .eq("id", id)
    .single()

  if (!course) {
    redirect("/dashboard/zad-alrakb")
  }

  const { data: lecturers } = await supabase.from("lecturers").select("id, name").eq("is_active", true).order("name")

  return (
    <DashboardLayout>
      <LectureForm course={course} mode="add" lecturers={lecturers || []} />
    </DashboardLayout>
  )
}


