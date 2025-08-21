import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import DiplomaForm from "@/components/diploma-form"

export default async function AddDiplomaPage() {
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

  // Fetch lecturers for the form
  const { data: lecturers } = await supabase
    .from("lecturers")
    .select("id, name")
    .eq("is_active", true)
    .order("name")

  return (
    <DashboardLayout>
      <DiplomaForm 
        lecturers={lecturers || []} 
        mode="add" 
      />
    </DashboardLayout>
  )
}
