import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function ArticleDetailsPage({ params }: PageProps) {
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

  // Try fetch as mortajez article first
  const { data: a } = await supabase
    .from("mortajez_articles")
    .select("*, lecturers:author_id (name)")
    .eq("id", id)
    .single()

  // If not an article, try as transcript
  const isArticle = !!a
  let t: any = null
  if (!isArticle) {
    const res = await supabase
      .from("mortajez_transcripts")
      .select("*")
      .eq("id", id)
      .single()
    t = res.data
  }

  if (!isArticle && !t) {
    notFound()
  }

  const formatDate = (dateString: string) => {
    try {
      const df = new Intl.DateTimeFormat("ar-EG-u-ca-gregory-nu-latn", {
        timeZone: "UTC",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
      return df.format(new Date(dateString))
    } catch {
      const d = new Date(dateString)
      return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`
    }
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-[#111812]">
            {isArticle ? a.title : t.title}
          </h1>
          <div className="flex gap-2">
            <Link href={`/dashboard/articles/${id}/edit`}>
              <Button variant="outline">تعديل</Button>
            </Link>
            <Link href="/dashboard/mortajez">
              <Button variant="outline">عودة</Button>
            </Link>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Badge variant="outline">{isArticle ? "مقال" : "تفريغ"}</Badge>
              <Badge variant="secondary">{formatDate((isArticle ? a.created_at : t.created_at) as string)}</Badge>
              {isArticle && a?.lecturers?.name ? (
                <Badge variant="secondary">{a.lecturers.name}</Badge>
              ) : null}
            </div>
            <CardTitle className="text-xl text-[#111812]">
              {isArticle ? a.excerpt : ""}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isArticle ? (
              <div className="prose prose-sm max-w-none">
                <p className="whitespace-pre-wrap">{a.content || ""}</p>
              </div>
            ) : (
              <div className="space-y-2 text-sm text-gray-700">
                {t.file_url ? (
                  <div>
                    <span className="font-semibold">الملف:</span>{" "}
                    <a href={t.file_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">
                      فتح الملف
                    </a>
                  </div>
                ) : null}
                {t.file_type ? (
                  <div>
                    <span className="font-semibold">النوع:</span> {t.file_type}
                  </div>
                ) : null}
                {t.file_size_mb ? (
                  <div>
                    <span className="font-semibold">الحجم:</span> {t.file_size_mb} م.ب
                  </div>
                ) : null}
                {t.content ? (
                  <div>
                    <span className="font-semibold">التفريغ:</span>
                    <p className="whitespace-pre-wrap mt-1">{t.content}</p>
                  </div>
                ) : null}
              </div>
            )}

            {isArticle && a?.tags && a.tags.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {a.tags.map((tag: string) => (
                  <Badge key={tag} variant="outline" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}


