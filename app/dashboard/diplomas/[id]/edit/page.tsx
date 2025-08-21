import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import DiplomaForm from "@/components/diploma-form"
import DiplomaLecturesView from "@/components/diploma-lectures-view"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function EditDiplomaPage({ params }: PageProps) {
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

  const { data: course } = await supabase
    .from("special_diplomas")
    .select("*")
    .eq("id", id)
    .single()

  if (!course) {
    notFound()
  }

  const { data: lecturers } = await supabase
    .from("lecturers")
    .select("id, name")
    .eq("is_active", true)
    .order("name")

  const { data: lectures } = await supabase
    .from("special_diploma_lectures")
    .select("*")
    .eq("diploma_id", id)
    .order("order_number")

  return (
    <DashboardLayout>
      <div className="space-y-10">
        <DiplomaForm lecturers={lecturers || []} course={course as any} mode="edit" />
        <DiplomaLecturesView diploma={{ id: course.id, title: course.title }} lectures={(lectures || []) as any} />
      </div>
    </DashboardLayout>
  )
}


