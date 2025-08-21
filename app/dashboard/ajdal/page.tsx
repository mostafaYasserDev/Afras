import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import DialogueSessionsView from "@/components/dialogue-sessions-view"

export default async function AjdalPage() {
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

  const { data: sessions } = await supabase
    .from("ajdal_meetings")
    .select(`*, lecturers:lecturer_id(name)`) 
    .order("meeting_date", { ascending: false })

  const { data: tracks } = await supabase.from("learning_tracks").select("*").order("sort_order")

  return (
    <DashboardLayout>
      <DialogueSessionsView sessions={sessions || []} tracks={tracks || []} selectedTrack={"ajdal"} />
    </DashboardLayout>
  )
}


