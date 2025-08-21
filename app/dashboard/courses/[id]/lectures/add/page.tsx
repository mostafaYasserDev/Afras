import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import LectureForm from "@/components/lecture-form"

interface AddLecturePageProps {
  params: Promise<{ id: string }>
}

export default async function AddLecturePage({ params }: AddLecturePageProps) {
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

  // Fetch the course
  const { data: course } = await supabase
    .from("courses")
    .select(`
      *,
      learning_tracks (name, color),
      lecturers (name)
    `)
    .eq("id", id)
    .single()

  if (!course) {
    redirect("/dashboard/zad-alrakb")
  }

  return (
    <DashboardLayout>
      <LectureForm 
        course={course}
        mode="add"
      />
    </DashboardLayout>
  )
}
