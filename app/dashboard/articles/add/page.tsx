import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import ArticleForm from "@/components/article-form"

export default async function AddArticleLegacyPage({
  searchParams,
}: {
  searchParams: Promise<{ track?: string; type?: string }>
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

  // Fetch lecturers and learning tracks for the form
  const { data: lecturers } = await supabase.from("lecturers").select("*").eq("is_active", true).order("name")
  const { data: tracks } = await supabase.from("learning_tracks").select("*").order("sort_order")

  // Await searchParams
  const params = await searchParams

  redirect("/dashboard/mortajez/add")
}
