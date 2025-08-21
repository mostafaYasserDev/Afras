import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import CourseForm from "@/components/course-form"

interface EditCoursePageProps {
  params: Promise<{ id: string }>
}

export default async function EditCoursePage({ params }: EditCoursePageProps) {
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

  // Fetch the course to edit
  const { data: course } = await supabase
    .from("courses")
    .select("*")
    .eq("id", id)
    .single()

  if (!course) {
    redirect("/dashboard/zad-alrakb")
  }

  // Fetch learning tracks and lecturers for the form
  const { data: tracks } = await supabase.from("learning_tracks").select("*").order("sort_order")

  const { data: lecturers } = await supabase.from("lecturers").select("*").eq("is_active", true).order("name")

  return (
    <DashboardLayout>
      <CourseForm 
        tracks={tracks || []} 
        lecturers={lecturers || []} 
        course={course}
        mode="edit"
      />
    </DashboardLayout>
  )
} 