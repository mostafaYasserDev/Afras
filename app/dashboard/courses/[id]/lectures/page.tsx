import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import CourseLecturesView from "@/components/course-lectures-view"

interface CourseLecturesPageProps {
  params: Promise<{ id: string }>
}

export default async function CourseLecturesPage({ params }: CourseLecturesPageProps) {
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

  // Fetch the course with related data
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

  // Fetch lectures for this course
  const { data: lectures } = await supabase
    .from("lectures")
    .select("*")
    .eq("course_id", id)
    .order("sort_order")

  return (
    <DashboardLayout>
      <CourseLecturesView 
        course={course}
        lectures={lectures || []}
      />
    </DashboardLayout>
  )
}
