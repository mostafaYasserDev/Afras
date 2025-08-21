import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import LecturerForm from "@/components/lecturer-form"

interface EditLecturerPageProps {
  params: Promise<{ id: string }>
}

export default async function EditLecturerPage({ params }: EditLecturerPageProps) {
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

  // Fetch the lecturer to edit
  const { data: lecturer } = await supabase
    .from("lecturers")
    .select("*")
    .eq("id", id)
    .single()

  if (!lecturer) {
    redirect("/dashboard/lecturers")
  }

  return (
    <DashboardLayout>
      <LecturerForm 
        lecturer={lecturer}
        mode="edit"
      />
    </DashboardLayout>
  )
} 