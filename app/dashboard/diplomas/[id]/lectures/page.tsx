import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import DialogueSessionsView from "@/components/dialogue-sessions-view"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function DiplomaLecturesPage({ params }: PageProps) {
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

  const { data: diploma } = await supabase
    .from("special_diplomas")
    .select("*")
    .eq("id", id)
    .single()

  if (!diploma) notFound()

  const { data: lectures } = await supabase
    .from("special_diploma_lectures")
    .select("*")
    .eq("diploma_id", id)
    .order("order_number")

  // Reuse dialogue sessions view to list generic sessions-like items
  const items = (lectures || []).map((l: any) => ({
    id: l.id,
    title: l.title,
    description: l.description,
    transcript: l.transcript,
    video_url: l.video_url,
    audio_url: l.audio_url,
    created_at: l.created_at,
    is_published: l.is_published,
  }))

  return (
    <DashboardLayout>
      <DialogueSessionsView
        course={{ id: diploma.id, title: diploma.title, description: diploma.description }} as any
        sessions={items as any}
        addHref={`/dashboard/diplomas/${diploma.id}/lectures/add`}
        editHrefBase={`/dashboard/diplomas/${diploma.id}/lectures`}
      />
    </DashboardLayout>
  )
}


