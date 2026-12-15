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
import { ArrowRight, Save, Loader2 } from "lucide-react"
import Link from "next/link"
import { COLLECTIONS, createDocument, updateDocument } from "@/lib/firebase/db"
import { toast } from "sonner"

interface Lecturer {
  id: string
  name: string
}

interface FatehContent {
  id?: string
  title: string
  description: string
  content_type: string
  category: string
  lecturer_id: string
  meeting_date: string
  video_url: string
  audio_url: string
  transcript: string
  duration_minutes: number
  location: string
  participants: string
  story_series_order: number
  story_series_part: string
  is_published: boolean
  is_featured: boolean
}

interface FatehContentFormProps {
  lecturers: Lecturer[]
  content?: FatehContent
  mode: "add" | "edit"
}

export default function FatehContentForm({ lecturers, content, mode }: FatehContentFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: content?.title || "",
    description: content?.description || "",
    content_type: "meeting",
    category: content?.category || "",
    lecturer_id: content?.lecturer_id || "",
    meeting_date: content?.meeting_date || "",
    video_url: content?.video_url || "",
    audio_url: content?.audio_url || "",
    document_url: (content as any)?.document_url || "",
    location: content?.location || "",
    story_series_order: undefined as number | undefined,
    story_series_part: "",
    is_published: content?.is_published || false,
    is_featured: content?.is_featured || false,
  })

  const isMeeting = true
  const isStorySeries = false

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const payload = {
        ...formData,
        story_series_order: formData.story_series_order ?? 0,
      }
      if (mode === "edit" && content?.id) {
        await updateDocument(COLLECTIONS.FATEH_CONTENT, content.id, payload)
      } else {
        await createDocument(COLLECTIONS.FATEH_CONTENT, payload)
      }

      toast.success("تم حفظ المحتوى بنجاح")
      router.push("/dashboard/fateh")
    } catch (error) {
      console.error("Error saving content:", error)
      toast.error("حدث خطأ أثناء حفظ المحتوى")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {mode === "add" ? "إضافة محتوى جديد - مسار فاتح" : "تعديل المحتوى - مسار فاتح"}
          </h1>
          <p className="text-gray-600 mt-1">
            {mode === "add" ? "إنشاء لقاء أو سلسلة قصصية جديدة" : "تحديث المحتوى الموجود"}
          </p>
        </div>
        <Link href="/dashboard/fateh">
          <Button variant="outline">
            <ArrowRight className="h-4 w-4 ml-2" />
            العودة لمسار فاتح
          </Button>
        </Link>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>معلومات المحتوى</CardTitle>
          <CardDescription>
            أدخل تفاصيل المحتوى (لقاء أو سلسلة قصصية)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="title">العنوان *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="أدخل عنوان المحتوى"
                  required
                />
              </div>

              {/* نوع المحتوى ثابت: لقاء */}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">الوصف</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="أدخل وصفاً للمحتوى"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="category">التصنيف *</Label>
                <Input
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="مثال: القصص الدينية، الحوارات الأدبية"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="lecturer_id">المحاضر</Label>
                <Select value={formData.lecturer_id} onValueChange={(value) => setFormData({ ...formData, lecturer_id: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر المحاضر" />
                  </SelectTrigger>
                  <SelectContent>
                    {lecturers.map((lecturer) => (
                      <SelectItem key={lecturer.id} value={lecturer.id}>
                        {lecturer.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Meeting-specific fields */}
            {isMeeting && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="meeting_date">تاريخ اللقاء</Label>
                  <Input
                    id="meeting_date"
                    type="datetime-local"
                    value={formData.meeting_date}
                    onChange={(e) => setFormData({ ...formData, meeting_date: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">مكان اللقاء</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="مثال: القاعة الرئيسية"
                  />
                </div>
              </div>
            )}

            {/* Story series-specific fields */}
            {isStorySeries && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="story_series_order">ترتيب السلسلة</Label>
                  <Input
                    id="story_series_order"
                    type="number"
                    value={formData.story_series_order}
                    onChange={(e) => setFormData({ ...formData, story_series_order: parseInt(e.target.value) || 0 })}
                    placeholder="1"
                    min="0"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="story_series_part">جزء السلسلة</Label>
                  <Input
                    id="story_series_part"
                    value={formData.story_series_part}
                    onChange={(e) => setFormData({ ...formData, story_series_part: e.target.value })}
                    placeholder="مثال: الجزء الأول، الفصل الثاني"
                  />
                </div>
              </div>
            )}

            {/* Media via checkboxes */}
            <div className="space-y-3">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {[
                  { key: 'video', label: 'فيديو' },
                  { key: 'audio', label: 'صوتي' },
                  { key: 'document', label: 'مستند' },
                ].map(opt => (
                  <label key={opt.key} className="flex items-center gap-2 text-sm cursor-pointer select-none">
                    <input
                      type="checkbox"
                      className="accent-primary"
                      checked={Boolean((formData as any)[`${opt.key}_enabled`])}
                      onChange={() => setFormData((prev: any) => ({ ...prev, [`${opt.key}_enabled`]: !prev[`${opt.key}_enabled`] }))}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
              {(formData as any).video_enabled && (
                <div className="space-y-2">
                  <Label htmlFor="video_url">رابط الفيديو</Label>
                  <Input id="video_url" value={formData.video_url} onChange={(e) => setFormData({ ...formData, video_url: e.target.value })} placeholder="https://example.com/video.mp4" />
                </div>
              )}
              {(formData as any).audio_enabled && (
                <div className="space-y-2">
                  <Label htmlFor="audio_url">رابط التسجيل الصوتي</Label>
                  <Input id="audio_url" value={formData.audio_url} onChange={(e) => setFormData({ ...formData, audio_url: e.target.value })} placeholder="https://example.com/audio.mp3" />
                </div>
              )}
              {(formData as any).document_enabled && (
                <div className="space-y-2">
                  <Label htmlFor="document_url">رابط المستند</Label>
                  <Input id="document_url" value={(formData as any).document_url || ''} onChange={(e) => setFormData({ ...formData, document_url: e.target.value })} placeholder="https://example.com/file.pdf" />
                </div>
              )}
            </div>

            {/* remove duration field */}

            {/* remove participants field */}

            {/* remove full transcript field */}

            {/* Publication Settings */}
            <div className="flex items-center space-x-4 space-x-reverse">
              <div className="flex items-center space-x-2 space-x-reverse">
                <Switch
                  id="is_published"
                  checked={formData.is_published}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_published: checked })}
                />
                <Label htmlFor="is_published">نشر المحتوى</Label>
              </div>

              <div className="flex items-center space-x-2 space-x-reverse">
                <Switch
                  id="is_featured"
                  checked={formData.is_featured}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_featured: checked })}
                />
                <Label htmlFor="is_featured">محتوى مميز</Label>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <Button type="submit" disabled={isLoading} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 ml-2 animate-spin" />
                    جاري الحفظ...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 ml-2" />
                    {mode === "add" ? "إضافة المحتوى" : "تحديث المحتوى"}
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
