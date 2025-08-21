import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import CourseLecturesView from "@/components/course-lectures-view"

interface CourseLecturesPageProps {
  params: Promise<{ id: string }>
}

export default async function ZadCourseLecturesPage({ params }: CourseLecturesPageProps) {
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

  const { data: lectures } = await supabase
    .from("zad_alrakb_lectures")
    .select("*")
    .eq("course_id", id)
    .order("order_number")

  const normalizedCourse = course ? { id: course.id, title: course.title, description: course.description } : null
  const normalizedLectures = (lectures || [])

  return (
    <DashboardLayout>
      <CourseLecturesView course={normalizedCourse as any} lectures={normalizedLectures as any} />
    </DashboardLayout>
  )
}


