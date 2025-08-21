import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import FatehContentForm from "@/components/fateh-content-form"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function FatehEditPage({ params }: PageProps) {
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

  const { data: item } = await supabase
    .from("fateh_content")
    .select("*")
    .eq("id", id)
    .single()

  if (!item) {
    notFound()
  }

  const { data: lecturers } = await supabase
    .from("lecturers")
    .select("id, name")
    .eq("is_active", true)
    .order("name")

  return (
    <DashboardLayout>
      <FatehContentForm lecturers={lecturers || []} content={item as any} mode="edit" />
    </DashboardLayout>
  )
}


