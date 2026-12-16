"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, Save, Loader2, X, Plus } from "lucide-react"
import Link from "next/link"
import { COLLECTIONS, createDocument, updateDocument } from "@/lib/firebase/db"
import { validateOptionalUrl } from "@/lib/validators"
import { toast } from "sonner"

interface Lecturer {
  id: string
  name: string
}

interface Track {
  id: string
  name: string
  color: string
}

interface Article {
  id?: string
  title: string
  content: string
  excerpt: string
  author?: string
  author_id?: string
  category: string
  tags: string[]
  reading_time_minutes?: number
  is_featured: boolean
  is_published: boolean
  featured_image_url: string
  article_type: string
  file_url: string
  file_type: string
  file_size_mb: number
}

interface ArticleFormProps {
  lecturers: Lecturer[]
  tracks?: Track[]
  article?: Article
  mode: "add" | "edit"
  articleType?: string
  trackId?: string
}

export default function ArticleForm({ lecturers, tracks, article, mode, articleType, trackId }: ArticleFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<Article>({
    title: article?.title || "",
    content: article?.content || "",
    excerpt: article?.excerpt || "",
    author: (article as any)?.author || "",
    author_id: (article as any)?.author_id || "",
    category: article?.category || "",
    tags: article?.tags || [],
    reading_time_minutes: undefined,
    is_featured: article?.is_featured || false,
    is_published: article?.is_published || false,
    featured_image_url: article?.featured_image_url || "",
    article_type: article?.article_type || articleType || "article",
    file_url: article?.file_url || "",
    file_type: article?.file_type || "",
    file_size_mb: article?.file_size_mb || 0,
  })

  const isTranscript = formData.article_type === "transcript"

  const [newTag, setNewTag] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isTranscript) {
      const urlErr = validateOptionalUrl(formData.file_url, "رابط الملف")
      if (urlErr) {
        toast.error(urlErr)
        return
      }
    }
    setLoading(true)

    try {
      const isTranscript = formData.article_type === "transcript"
      const dataToSubmit = isTranscript
        ? {
            title: formData.title,
            content: formData.content || "",
            file_url: formData.file_url,
            file_type: formData.file_type || null,
            file_size_mb: formData.file_size_mb || null,
            is_featured: formData.is_featured,
            is_published: formData.is_published,
          }
        : {
            title: formData.title,
            content: formData.content,
            excerpt: formData.excerpt || null,
            category: formData.category || null,
            tags: formData.tags || [],
            author_id: formData.author_id || null,
            is_featured: formData.is_featured,
            is_published: formData.is_published,
          }

      const col = isTranscript ? COLLECTIONS.MORTAJEZ_TRANSCRIPTS : COLLECTIONS.MORTAJEZ_ARTICLES
      if (mode === "add") {
        await createDocument(col, dataToSubmit)
      } else if (article?.id) {
        await updateDocument(col, article.id, dataToSubmit)
      }

      toast.success("تم حفظ المحتوى بنجاح")
      router.push("/dashboard/mortajez")
    } catch (error) {
      console.error("Error saving article:", error)
      toast.error("حدث خطأ أثناء حفظ المحتوى")
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: keyof Article, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      handleInputChange("tags", [...formData.tags, newTag.trim()])
      setNewTag("")
    }
  }

  const removeTag = (tagToRemove: string) => {
    handleInputChange(
      "tags",
      formData.tags.filter((tag) => tag !== tagToRemove)
    )
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      addTag()
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {isTranscript 
              ? (mode === "add" ? "إضافة تفريغ جديد" : "تعديل التفريغ")
              : (mode === "add" ? "إضافة مقال جديد" : "تعديل المقال")
            }
          </h1>
          <p className="text-muted-foreground mt-1">
            {isTranscript 
              ? (mode === "add" ? "إضافة تفريغ PDF أو صورة لمجلة المرتجز" : "تحديث التفريغ")
              : (mode === "add" ? "إنشاء مقال جديد لمجلة المرتجز" : "تحديث محتوى المقال")
            }
          </p>
        </div>
        <Link href="/dashboard/mortajez">
          <Button variant="outline">
            <ArrowRight className="h-4 w-4 ml-2" />
            العودة لمجلة المرتجز
          </Button>
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>
                  {isTranscript ? "المعلومات الأساسية للتفريغ" : "المعلومات الأساسية للمقال"}
                </CardTitle>
                <CardDescription>
                  {isTranscript ? "أدخل المعلومات الأساسية للتفريغ" : "أدخل المعلومات الأساسية للمقال"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">
                    {isTranscript ? "عنوان التفريغ *" : "عنوان المقال *"}
                  </Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => handleInputChange("title", e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="excerpt">
                    {isTranscript ? "وصف التفريغ" : "ملخص المقال"}
                  </Label>
                  <Textarea
                    id="excerpt"
                    value={formData.excerpt}
                    onChange={(e) => handleInputChange("excerpt", e.target.value)}
                    rows={3}
                    placeholder={isTranscript ? "وصف مختصر للتفريغ" : "ملخص مختصر للمقال يظهر في قائمة المقالات"}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="author_id">الكاتب / المحاضر</Label>
                    <Select
                      value={formData.author_id || "none"}
                      onValueChange={(value) => handleInputChange("author_id", value === "none" ? "" : value)}
                    >
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="اختر الكاتب" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">بدون كاتب محدد</SelectItem>
                        {lecturers.map((lec) => (
                          <SelectItem key={lec.id} value={lec.id}>
                            {lec.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">الفئة</Label>
                    <Input
                      id="category"
                      value={formData.category}
                      onChange={(e) => handleInputChange("category", e.target.value)}
                      placeholder="مثال: الأدب العربي، النقد الأدبي"
                    />
                  </div>
                </div>

                {isTranscript && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="file_url">رابط الملف *</Label>
                      <Input
                        id="file_url"
                        value={formData.file_url}
                        onChange={(e) => handleInputChange("file_url", e.target.value)}
                        placeholder="https://example.com/file.pdf"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="file_type">نوع الملف</Label>
                      <Select value={formData.file_type} onValueChange={(value) => handleInputChange("file_type", value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="اختر النوع" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pdf">PDF</SelectItem>
                          <SelectItem value="jpg">JPG</SelectItem>
                          <SelectItem value="png">PNG</SelectItem>
                          <SelectItem value="doc">DOC</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="file_size_mb">حجم الملف (ميجابايت)</Label>
                      <Input
                        id="file_size_mb"
                        type="number"
                        step="0.01"
                        value={formData.file_size_mb}
                        onChange={(e) => handleInputChange("file_size_mb", parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                        min="0"
                      />
                    </div>
                  </div>
                )}

                {!isTranscript && (
                  <div className="space-y-2">
                    <Label htmlFor="featured_image_url">رابط الصورة المميزة</Label>
                    <Input
                      id="featured_image_url"
                      value={formData.featured_image_url}
                      onChange={(e) => handleInputChange("featured_image_url", e.target.value)}
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>
                )}

                {/* removed reading time field per requirements */}
              </CardContent>
            </Card>

            {!isTranscript && (
              <Card>
                <CardHeader>
                  <CardTitle>محتوى المقال</CardTitle>
                  <CardDescription>أدخل المحتوى الكامل للمقال</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Label htmlFor="content">المحتوى *</Label>
                    <Textarea
                      id="content"
                      value={formData.content}
                      onChange={(e) => handleInputChange("content", e.target.value)}
                      rows={15}
                      placeholder="أدخل محتوى المقال هنا..."
                      required
                    />
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>
                  {isTranscript ? "العلامات" : "العلامات"}
                </CardTitle>
                <CardDescription>
                  {isTranscript ? "أضف علامات لتصنيف التفريغ" : "أضف علامات لتصنيف المقال"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="أدخل علامة جديدة"
                  />
                  <Button type="button" onClick={addTag} size="sm">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {formData.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="mr-1 hover:text-red-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>
                  {isTranscript ? "إعدادات النشر" : "إعدادات النشر"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  <Switch
                    id="is_featured"
                    checked={formData.is_featured}
                    onCheckedChange={(checked) => handleInputChange("is_featured", checked)}
                  />
                  <Label htmlFor="is_featured">
                    {isTranscript ? "تفريغ مميز" : "مقال مميز"}
                  </Label>
                </div>

                <div className="flex items-center gap-2">
                  <Switch
                    id="is_published"
                    checked={formData.is_published}
                    onCheckedChange={(checked) => handleInputChange("is_published", checked)}
                  />
                  <Label htmlFor="is_published">
                    {isTranscript ? "نشر التفريغ" : "نشر المقال"}
                  </Label>
                </div>
              </CardContent>
            </Card>

            <Button type="submit" disabled={loading} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 ml-2 animate-spin" />
                  جاري الحفظ...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 ml-2" />
                  {isTranscript 
                    ? (mode === "add" ? "إضافة التفريغ" : "تحديث التفريغ")
                    : (mode === "add" ? "إضافة المقال" : "تحديث المقال")
                  }
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
