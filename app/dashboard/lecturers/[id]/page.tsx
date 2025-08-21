import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import LecturerForm from "@/components/lecturer-form"

export default async function EditLecturerPage({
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

  // Fetch the lecturer with related data
  const { data: lecturer } = await supabase
    .from("lecturers")
    .select(`
      *,
      courses (id, title_ar),
      articles (id, title_ar)
    `)
    .eq("id", params.id)
    .single()

  if (!lecturer) {
    notFound()
  }

  return (
    <DashboardLayout>
      <LecturerForm mode="edit" lecturer={lecturer} />
    </DashboardLayout>
  )
}
