import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import ArticleForm from "@/components/article-form"

interface EditArticlePageProps {
  params: Promise<{ id: string }>
}

export default async function EditArticlePage({ params }: EditArticlePageProps) {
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

  // Fetch the article to edit from mortajez tables
  let article: any = null
  const { data: a } = await supabase.from("mortajez_articles").select("*").eq("id", id).single()
  if (a) {
    article = { ...a, article_type: "article" }
  } else {
    const { data: t } = await supabase.from("mortajez_transcripts").select("*").eq("id", id).single()
    if (t) {
      article = { ...t, article_type: "transcript" }
    }
  }

  if (!article) {
    redirect("/dashboard/mortajez")
  }

  // Fetch lecturers for the form
  const { data: lecturers } = await supabase.from("lecturers").select("id, name").eq("is_active", true).order("name")

  return (
    <DashboardLayout>
      <ArticleForm 
        lecturers={lecturers || []} 
        article={article}
        mode="edit"
      />
    </DashboardLayout>
  )
} 