import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import ArticleForm from "@/components/article-form"

export default async function MortajezAddPage({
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

  const { data: lecturers } = await supabase.from("lecturers").select("id, name").eq("is_active", true).order("name")
  const params = await searchParams

  return (
    <DashboardLayout>
      <ArticleForm lecturers={lecturers || []} tracks={[]} mode="add" articleType={params.type} trackId={"4"} />
    </DashboardLayout>
  )
}


