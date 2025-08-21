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
import { supabase } from "@/lib/supabase/client"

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
  tracks: Track[]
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

      if (mode === "add") {
        const { error } = await supabase.from(isTranscript ? "mortajez_transcripts" : "mortajez_articles").insert([dataToSubmit])
        if (error) throw error
      } else {
        const { error } = await supabase.from(isTranscript ? "mortajez_transcripts" : "mortajez_articles").update(dataToSubmit).eq("id", article?.id)
        if (error) throw error
      }

      router.push("/dashboard/mortajez")
    } catch (error) {
      console.error("Error saving article:", error)
      alert("حدث خطأ أثناء حفظ المحتوى")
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
          <h1 className="text-3xl font-bold text-[#111812]" style={{ fontFamily: 'Zain, sans-serif' }}>
            {isTranscript 
              ? (mode === "add" ? "إضافة تفريغ جديد" : "تعديل التفريغ")
              : (mode === "add" ? "إضافة مقال جديد" : "تعديل المقال")
            }
          </h1>
          <p className="text-gray-600 mt-1" style={{ fontFamily: 'Zain, sans-serif' }}>
            {isTranscript 
              ? (mode === "add" ? "إضافة تفريغ PDF أو صورة لمجلة المرتجز" : "تحديث التفريغ")
              : (mode === "add" ? "إنشاء مقال جديد لمجلة المرتجز" : "تحديث محتوى المقال")
            }
          </p>
        </div>
        <Link href="/dashboard/mortajez">
          <Button variant="outline" style={{ fontFamily: 'Zain, sans-serif' }}>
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
                <CardTitle style={{ fontFamily: 'Zain, sans-serif' }}>
                  {isTranscript ? "المعلومات الأساسية للتفريغ" : "المعلومات الأساسية للمقال"}
                </CardTitle>
                <CardDescription style={{ fontFamily: 'Zain, sans-serif' }}>
                  {isTranscript ? "أدخل المعلومات الأساسية للتفريغ" : "أدخل المعلومات الأساسية للمقال"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title" style={{ fontFamily: 'Zain, sans-serif' }}>
                    {isTranscript ? "عنوان التفريغ *" : "عنوان المقال *"}
                  </Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => handleInputChange("title", e.target.value)}
                    required
                    style={{ fontFamily: 'Zain, sans-serif' }}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="excerpt" style={{ fontFamily: 'Zain, sans-serif' }}>
                    {isTranscript ? "وصف التفريغ" : "ملخص المقال"}
                  </Label>
                  <Textarea
                    id="excerpt"
                    value={formData.excerpt}
                    onChange={(e) => handleInputChange("excerpt", e.target.value)}
                    rows={3}
                    placeholder={isTranscript ? "وصف مختصر للتفريغ" : "ملخص مختصر للمقال يظهر في قائمة المقالات"}
                    style={{ fontFamily: 'Zain, sans-serif' }}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="author" style={{ fontFamily: 'Zain, sans-serif' }}>الكاتب</Label>
                    <Input
                      id="author"
                      value={formData.author}
                      onChange={(e) => handleInputChange("author", e.target.value)}
                      placeholder="اكتب اسم الكاتب"
                      style={{ fontFamily: 'Zain, sans-serif' }}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category" style={{ fontFamily: 'Zain, sans-serif' }}>الفئة</Label>
                    <Input
                      id="category"
                      value={formData.category}
                      onChange={(e) => handleInputChange("category", e.target.value)}
                      placeholder="مثال: الأدب العربي، النقد الأدبي"
                      style={{ fontFamily: 'Zain, sans-serif' }}
                    />
                  </div>
                </div>

                {isTranscript && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="file_url" style={{ fontFamily: 'Zain, sans-serif' }}>رابط الملف *</Label>
                      <Input
                        id="file_url"
                        value={formData.file_url}
                        onChange={(e) => handleInputChange("file_url", e.target.value)}
                        placeholder="https://example.com/file.pdf"
                        required
                        style={{ fontFamily: 'Zain, sans-serif' }}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="file_type" style={{ fontFamily: 'Zain, sans-serif' }}>نوع الملف</Label>
                      <Select value={formData.file_type} onValueChange={(value) => handleInputChange("file_type", value)}>
                        <SelectTrigger style={{ fontFamily: 'Zain, sans-serif' }}>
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
                      <Label htmlFor="file_size_mb" style={{ fontFamily: 'Zain, sans-serif' }}>حجم الملف (ميجابايت)</Label>
                      <Input
                        id="file_size_mb"
                        type="number"
                        step="0.01"
                        value={formData.file_size_mb}
                        onChange={(e) => handleInputChange("file_size_mb", parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                        min="0"
                        style={{ fontFamily: 'Zain, sans-serif' }}
                      />
                    </div>
                  </div>
                )}

                {!isTranscript && (
                  <div className="space-y-2">
                    <Label htmlFor="featured_image_url" style={{ fontFamily: 'Zain, sans-serif' }}>رابط الصورة المميزة</Label>
                    <Input
                      id="featured_image_url"
                      value={formData.featured_image_url}
                      onChange={(e) => handleInputChange("featured_image_url", e.target.value)}
                      placeholder="https://example.com/image.jpg"
                      style={{ fontFamily: 'Zain, sans-serif' }}
                    />
                  </div>
                )}

                {/* removed reading time field per requirements */}
              </CardContent>
            </Card>

            {!isTranscript && (
              <Card>
                <CardHeader>
                  <CardTitle style={{ fontFamily: 'Zain, sans-serif' }}>محتوى المقال</CardTitle>
                  <CardDescription style={{ fontFamily: 'Zain, sans-serif' }}>أدخل المحتوى الكامل للمقال</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Label htmlFor="content" style={{ fontFamily: 'Zain, sans-serif' }}>المحتوى *</Label>
                    <Textarea
                      id="content"
                      value={formData.content}
                      onChange={(e) => handleInputChange("content", e.target.value)}
                      rows={15}
                      placeholder="أدخل محتوى المقال هنا..."
                      required
                      style={{ fontFamily: 'Zain, sans-serif' }}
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
                <CardTitle style={{ fontFamily: 'Zain, sans-serif' }}>
                  {isTranscript ? "العلامات" : "العلامات"}
                </CardTitle>
                <CardDescription style={{ fontFamily: 'Zain, sans-serif' }}>
                  {isTranscript ? "أضف علامات لتصنيف التفريغ" : "أضف علامات لتصنيف المقال"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex space-x-2 space-x-reverse">
                  <Input
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="أدخل علامة جديدة"
                    style={{ fontFamily: 'Zain, sans-serif' }}
                  />
                  <Button type="button" onClick={addTag} size="sm">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {formData.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="flex items-center space-x-1 space-x-reverse">
                      <span style={{ fontFamily: 'Zain, sans-serif' }}>{tag}</span>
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
                <CardTitle style={{ fontFamily: 'Zain, sans-serif' }}>
                  {isTranscript ? "إعدادات النشر" : "إعدادات النشر"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2 space-x-reverse">
                  <Switch
                    id="is_featured"
                    checked={formData.is_featured}
                    onCheckedChange={(checked) => handleInputChange("is_featured", checked)}
                  />
                  <Label htmlFor="is_featured" style={{ fontFamily: 'Zain, sans-serif' }}>
                    {isTranscript ? "تفريغ مميز" : "مقال مميز"}
                  </Label>
                </div>

                <div className="flex items-center space-x-2 space-x-reverse">
                  <Switch
                    id="is_published"
                    checked={formData.is_published}
                    onCheckedChange={(checked) => handleInputChange("is_published", checked)}
                  />
                  <Label htmlFor="is_published" style={{ fontFamily: 'Zain, sans-serif' }}>
                    {isTranscript ? "نشر التفريغ" : "نشر المقال"}
                  </Label>
                </div>
              </CardContent>
            </Card>

            <Button type="submit" disabled={loading} className="w-full bg-[#111812] hover:bg-[#111812]/90" style={{ fontFamily: 'Zain, sans-serif' }}>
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
