import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import LecturersView from "@/components/lecturers-view"

export default async function LecturersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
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

  // Fetch lecturers only (avoid missing relations)
  const { data: lecturers } = await supabase
    .from("lecturers")
    .select("*")
    .order("created_at", { ascending: false })

  // Await searchParams (optional search query)
  const params = await searchParams

  return (
    <DashboardLayout>
      <LecturersView lecturers={lecturers || []} />
    </DashboardLayout>
  )
}
