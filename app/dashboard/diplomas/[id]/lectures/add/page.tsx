import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import LectureForm from "@/components/lecture-form"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function AddDiplomaLecturePage({ params }: PageProps) {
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

  const { data: diploma } = await supabase
    .from("special_diplomas")
    .select("*")
    .eq("id", id)
    .single()

  if (!diploma) notFound()

  const { data: lecturers } = await supabase.from("lecturers").select("id, name").eq("is_active", true).order("name")

  // Reuse lecture form; it expects course.id and uses zad_alrakb_lectures table by default,
  // so this page is a placeholder. Consider creating a dedicated form if needed.
  return (
    <DashboardLayout>
      <LectureForm course={{ id: diploma.id, title: diploma.title } as any} mode="add" lecturers={lecturers || []} />
    </DashboardLayout>
  )
}


