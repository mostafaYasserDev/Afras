import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import DialogueSessionsView from "@/components/dialogue-sessions-view"

export default async function DialoguePage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; track?: string }>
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

  // Fetch dialogue sessions with related data
  const { data: sessions } = await supabase
    .from("dialogue_sessions")
    .select(`
      *,
      learning_tracks (name, color),
      lecturers (name)
    `)
    .order("session_date", { ascending: false })

  // Fetch learning tracks for filtering
  const { data: tracks } = await supabase.from("learning_tracks").select("*").order("sort_order")

  // Await searchParams
  const params = await searchParams

  return (
    <DashboardLayout>
      <DialogueSessionsView 
        sessions={sessions || []} 
        tracks={tracks || []}
        selectedStatus={params.status}
        selectedTrack={params.track}
      />
    </DashboardLayout>
  )
}
