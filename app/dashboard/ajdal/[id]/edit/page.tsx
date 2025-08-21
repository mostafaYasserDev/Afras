import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import DialogueForm from "@/components/dialogue-form"

interface EditAjdalPageProps {
  params: Promise<{ id: string }>
}

export default async function AjdalEditPage({ params }: EditAjdalPageProps) {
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

  const { data: session } = await supabase
    .from("ajdal_meetings")
    .select("*")
    .eq("id", id)
    .single()

  if (!session) {
    redirect("/dashboard/ajdal")
  }

  const { data: lecturers } = await supabase.from("lecturers").select("id, name").eq("is_active", true).order("name")
  const { data: tracks } = await supabase.from("learning_tracks").select("*").order("sort_order")

  return (
    <DashboardLayout>
      <DialogueForm session={session} mode="edit" lecturers={lecturers || []} tracks={tracks || []} sessionType="ajdal" />
    </DashboardLayout>
  )
}


