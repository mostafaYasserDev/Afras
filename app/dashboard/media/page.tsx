import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import MediaLibraryView from "@/components/media-library-view"

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>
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

  // Fetch media library items
  const { data: mediaItems } = await supabase
    .from("media_library")
    .select("*")
    .order("created_at", { ascending: false })

  // Await searchParams
  const params = await searchParams

  return (
    <DashboardLayout>
      <MediaLibraryView
        mediaItems={mediaItems || []}
        selectedType={params.type}
      />
    </DashboardLayout>
  )
}
