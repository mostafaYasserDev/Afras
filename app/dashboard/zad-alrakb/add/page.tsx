import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import CourseForm from "@/components/course-form"

export default async function ZadAddCoursePage() {
  if (!isSupabaseConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <h1 className="text-2xl font-bold mb-4 text-foreground">يرجى ربط Supabase للبدء</h1>
      </div>
    )
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: tracks } = await supabase.from("learning_tracks").select("*").order("sort_order")

  return (
    <DashboardLayout>
      <CourseForm tracks={tracks || []} mode="add" />
    </DashboardLayout>
  )
}


