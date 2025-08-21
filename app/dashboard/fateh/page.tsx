import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import FatehContentView from "@/components/fateh-content-view"

export default async function FatehPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; category?: string; lecturer?: string }>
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

  // Fetch fateh content with related data
  const { data: content } = await supabase
    .from("fateh_content")
    .select(`
      *,
      lecturers (name)
    `)
    .order("created_at", { ascending: false })

  // Fetch lecturers for filtering
  const { data: lecturers } = await supabase
    .from("lecturers")
    .select("id, name")
    .eq("is_active", true)
    .order("name")

  // Await searchParams
  const params = await searchParams

  return (
    <DashboardLayout>
      <FatehContentView 
        content={content || []} 
        lecturers={lecturers || []}
        selectedType={params.type}
        selectedCategory={params.category}
        selectedLecturer={params.lecturer}
      />
    </DashboardLayout>
  )
}
