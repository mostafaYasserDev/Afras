import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import MediaForm from "@/components/media-form"

export default async function EditMediaPage({
  params,
}: {
  params: { id: string }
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

  // Fetch the media item
  const { data: mediaItem } = await supabase.from("media_library").select("*").eq("id", params.id).single()

  if (!mediaItem) {
    notFound()
  }

  return (
    <DashboardLayout>
      <MediaForm mode="edit" mediaItem={mediaItem} />
    </DashboardLayout>
  )
}
