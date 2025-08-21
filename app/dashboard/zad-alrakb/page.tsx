import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import CoursesListView from "@/components/courses-list-view"

export default async function ZadAlRakbPage({
  searchParams,
}: {
  searchParams: Promise<{ track?: string }>
}) {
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

  const { data: courses } = await supabase
    .from("zad_alrakb_courses")
    .select(`*, lecturers:lecturer_id (name), zad_alrakb_lectures (id)`) 
    .order("created_at", { ascending: false })

  const { data: tracks } = await supabase.from("learning_tracks").select("*").order("sort_order")

  const params = await searchParams

  // Normalize lecturers array for view component
  const normalized = (courses || []).map((c: any) => ({
    ...c,
    lectures: c.zad_alrakb_lectures || [],
    lecturers: c.lecturers ? [c.lecturers] : []
  }))

  return (
    <DashboardLayout>
      <CoursesListView courses={normalized} tracks={tracks || []} selectedTrack={params.track} />
    </DashboardLayout>
  )
}


