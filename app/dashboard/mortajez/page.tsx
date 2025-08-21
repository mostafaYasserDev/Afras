import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import ArticlesView from "@/components/articles-view"

export default async function MortajezPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; author?: string; type?: string }>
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

  // Fetch mortajez articles
  const { data: mortajezArticles } = await supabase
    .from("mortajez_articles")
    .select("id, title, excerpt, category, tags, is_featured, is_published, created_at, author_id, lecturers:author_id(name)")
    .order("created_at", { ascending: false })

  // Fetch mortajez transcripts
  const { data: mortajezTranscripts } = await supabase
    .from("mortajez_transcripts")
    .select("id, title, content, file_url, file_type, file_size_mb, is_featured, is_published, created_at")
    .order("created_at", { ascending: false })

  // Normalize into unified array expected by ArticlesView
  const articles = [
    ...(mortajezArticles || []).map((a: any) => ({
      id: a.id,
      title: a.title,
      content: "",
      excerpt: a.excerpt,
      category: a.category,
      tags: a.tags || [],
      is_featured: a.is_featured,
      is_published: a.is_published,
      created_at: a.created_at,
      lecturers: a.lecturers ? { name: a.lecturers.name } : null,
      author: a.lecturers?.name,
      learning_tracks: { name: "مجلة المرتجز", color: "#58595b" },
      article_type: "article",
      file_url: "",
      file_type: "",
      file_size_mb: 0,
    })),
    ...(mortajezTranscripts || []).map((t: any) => ({
      id: t.id,
      title: t.title,
      content: t.content || "",
      excerpt: "",
      category: "",
      tags: [],
      is_featured: t.is_featured,
      is_published: t.is_published,
      created_at: t.created_at,
      lecturers: null,
      author: undefined,
      learning_tracks: { name: "مجلة المرتجز", color: "#58595b" },
      article_type: "transcript",
      file_url: t.file_url,
      file_type: t.file_type,
      file_size_mb: t.file_size_mb,
    }))
  ]

  const { data: lecturers } = await supabase.from("lecturers").select("id, name").eq("is_active", true).order("name")

  const params = await searchParams

  return (
    <DashboardLayout>
      <ArticlesView
        articles={articles || []}
        lecturers={lecturers || []}
        tracks={[]}
        selectedCategory={params.category}
        selectedAuthor={params.author}
        selectedTrack={"mortajez"}
        selectedType={params.type}
      />
    </DashboardLayout>
  )
}


