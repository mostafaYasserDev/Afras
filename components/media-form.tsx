"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, Save, Loader2, X, Plus, FileText, ImageIcon, Video, Music } from "lucide-react"
import Link from "next/link"
import { COLLECTIONS, createDocument, updateDocument } from "@/lib/firebase/db"
import { toast } from "sonner"

interface MediaItem {
  id?: string
  title: string
  description: string
  file_type?: string
  media_type?: string
  file_url?: string
  external_url?: string
  thumbnail_url?: string
  tags: string[]
}

interface MediaFormProps {
  mediaItem?: MediaItem
  mode: "add" | "edit"
}

const ALL_TYPES = [
  { value: "video", label: "فيديو", Icon: Video },
  { value: "audio", label: "صوتي", Icon: Music },
  { value: "image", label: "صورة", Icon: ImageIcon },
  { value: "document", label: "مستند", Icon: FileText },
  { value: "other", label: "أخرى", Icon: FileText },
]

export default function MediaForm({ mediaItem, mode }: MediaFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<MediaItem>({
    title: mediaItem?.title || "",
    description: mediaItem?.description || "",
    file_url: mediaItem?.file_url || mediaItem?.external_url || "",
    external_url: mediaItem?.external_url || mediaItem?.file_url || "",
    thumbnail_url: mediaItem?.thumbnail_url || "",
    tags: mediaItem?.tags || [],
  })

  const initialType = mediaItem?.file_type || mediaItem?.media_type
  const [selectedTypes, setSelectedTypes] = useState<string[]>(initialType ? [initialType] : [])
  const [urlsByType, setUrlsByType] = useState<Record<string, string>>(
    initialType && (mediaItem?.file_url || mediaItem?.external_url)
      ? { [initialType]: mediaItem.file_url || mediaItem.external_url || "" }
      : {}
  )

  const [newTag, setNewTag] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (mode === "edit" && mediaItem?.id) {
        const targetType = selectedTypes[0] || mediaItem.file_type || mediaItem.media_type || "document"
        const targetUrl = selectedTypes[0]
          ? urlsByType[selectedTypes[0]] || formData.external_url || formData.file_url || ""
          : formData.external_url || formData.file_url || ""
        const normalizedType = targetType === "other" ? "document" : targetType
        const payload = {
          title: formData.title,
          description: formData.description,
          file_type: normalizedType,
          media_type: normalizedType,
          file_url: targetUrl,
          external_url: targetUrl,
          thumbnail_url: formData.thumbnail_url || null,
          tags: formData.tags,
        }
        await updateDocument(COLLECTIONS.MEDIA_LIBRARY, mediaItem.id, payload)
      } else {
        const types = selectedTypes.length > 0 ? selectedTypes : ["document"]
        await Promise.all(
          types.map((t) => {
            const normalizedType = t === "other" ? "document" : t
            const targetUrl = urlsByType[t] || formData.external_url || formData.file_url || ""
            return createDocument(COLLECTIONS.MEDIA_LIBRARY, {
              title: formData.title,
              description: formData.description,
              file_type: normalizedType,
              media_type: normalizedType,
              file_url: targetUrl,
              external_url: targetUrl,
              thumbnail_url: formData.thumbnail_url || null,
              tags: formData.tags,
              is_published: true,
              is_featured: false,
            })
          })
        )
      }

      router.push("/dashboard/media")
      toast.success("تم حفظ الملف بنجاح")
    } catch (error) {
      console.error("Error saving media item:", error)
      toast.error("حدث خطأ أثناء حفظ الملف")
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: keyof MediaItem, value: any) => {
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

  const toggleType = (value: string) => {
    setSelectedTypes((prev) => (prev.includes(value) ? prev.filter((t) => t !== value) : [...prev, value]))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">{mode === "add" ? "إضافة ملف جديد" : "تعديل الملف"}</h1>
          <p className="text-gray-600 mt-1">{mode === "add" ? "إضافة ملف إعلامي جديد للمكتبة" : "تحديث معلومات الملف"}</p>
        </div>
        <Link href="/dashboard/media">
          <Button variant="outline">
            <ArrowRight className="h-4 w-4 ml-2" />
            العودة للمكتبة
          </Button>
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>المعلومات الأساسية</CardTitle>
                <CardDescription>أدخل المعلومات الأساسية للملف الإعلامي</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="title">العنوان *</Label>
                  <Input id="title" value={formData.title} onChange={(e) => handleInputChange("title", e.target.value)} required />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">الوصف</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    rows={4}
                    placeholder="وصف مختصر للملف الإعلامي"
                  />
                </div>

                {/* Types checkboxes */}
                <div className="space-y-2">
                  <Label>نوع الملف</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {ALL_TYPES.map(({ value, label, Icon }) => (
                      <label key={value} className="flex items-center gap-2 text-sm cursor-pointer select-none">
                        <input
                          type="checkbox"
                          className="accent-primary"
                          checked={selectedTypes.includes(value)}
                          onChange={() => toggleType(value)}
                        />
                        <Icon className="h-4 w-4" />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* URL inputs per selected type */}
                {selectedTypes.length > 0 && (
                  <div className="space-y-3">
                    {selectedTypes.map((t) => (
                      <div key={t} className="space-y-1">
                        <Label htmlFor={`url-${t}`}>رابط {ALL_TYPES.find((x) => x.value === t)?.label}</Label>
                        <Input
                          id={`url-${t}`}
                          value={urlsByType[t] || ""}
                          onChange={(e) => setUrlsByType((p) => ({ ...p, [t]: e.target.value }))}
                          placeholder={
                            t === "video"
                              ? "https://example.com/video.mp4"
                              : t === "audio"
                              ? "https://example.com/audio.mp3"
                              : t === "image"
                              ? "https://example.com/image.jpg"
                              : "https://example.com/file.pdf"
                          }
                          required
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Legacy single URL (fallback when no types selected) */}
                {selectedTypes.length === 0 && (
                  <div className="space-y-2">
                    <Label htmlFor="external_url">رابط الملف *</Label>
                    <Input
                      id="external_url"
                      value={formData.external_url}
                      onChange={(e) => handleInputChange("external_url", e.target.value)}
                      placeholder="https://example.com/file.mp4"
                      required
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="thumbnail_url">رابط الصورة المصغرة (اختياري)</Label>
                  <Input
                    id="thumbnail_url"
                    value={formData.thumbnail_url}
                    onChange={(e) => handleInputChange("thumbnail_url", e.target.value)}
                    placeholder="https://example.com/thumbnail.jpg"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>العلامات</CardTitle>
                <CardDescription>أضف علامات لتصنيف الملف</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex space-x-2 space-x-reverse">
                  <Input value={newTag} onChange={(e) => setNewTag(e.target.value)} onKeyPress={handleKeyPress} placeholder="أدخل علامة جديدة" />
                  <Button type="button" onClick={addTag} size="sm">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {formData.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="flex items-center space-x-1 space-x-reverse">
                      <span>{tag}</span>
                      <button type="button" onClick={() => removeTag(tag)} className="mr-1 hover:text-red-600">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>معاينة الملف</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3 space-x-reverse">
                  {(() => {
                    const t = selectedTypes[0] || "document"
                    const IconComp = (ALL_TYPES.find((x) => x.value === t) || ALL_TYPES[3]).Icon
                    return <IconComp className="h-8 w-8 text-gray-500" />
                  })()}
                  <div>
                    <h3 className="font-semibold text-foreground">{formData.title || "عنوان الملف"}</h3>
                    <p className="text-sm text-gray-600">{selectedTypes.length > 0 ? "أنواع متعددة" : "نوع واحد"}</p>
                  </div>
                </div>
                {formData.description && <p className="text-sm text-gray-600 line-clamp-3">{formData.description}</p>}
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
                  {mode === "add" ? "إضافة الملف" : "تحديث الملف"}
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
