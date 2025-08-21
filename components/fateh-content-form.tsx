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
import { supabase } from "@/lib/supabase/client"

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
      if (mode === "edit" && content) {
        // Update existing content
        const { error } = await supabase
          .from("fateh_content")
          .update(formData)
          .eq("id", content.id)

        if (error) throw error
      } else {
        // Create new content
        const { error } = await supabase.from("fateh_content").insert([formData])

        if (error) throw error
      }

      router.push("/dashboard/fateh")
    } catch (error) {
      console.error("Error saving content:", error)
      alert("حدث خطأ أثناء حفظ المحتوى")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#111812]" style={{ fontFamily: 'Zain, sans-serif' }}>
            {mode === "add" ? "إضافة محتوى جديد - مسار فاتح" : "تعديل المحتوى - مسار فاتح"}
          </h1>
          <p className="text-gray-600 mt-1" style={{ fontFamily: 'Zain, sans-serif' }}>
            {mode === "add" ? "إنشاء لقاء أو سلسلة قصصية جديدة" : "تحديث المحتوى الموجود"}
          </p>
        </div>
        <Link href="/dashboard/fateh">
          <Button variant="outline" style={{ fontFamily: 'Zain, sans-serif' }}>
            <ArrowRight className="h-4 w-4 ml-2" />
            العودة لمسار فاتح
          </Button>
        </Link>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle style={{ fontFamily: 'Zain, sans-serif' }}>معلومات المحتوى</CardTitle>
          <CardDescription style={{ fontFamily: 'Zain, sans-serif' }}>
            أدخل تفاصيل المحتوى (لقاء أو سلسلة قصصية)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="title" style={{ fontFamily: 'Zain, sans-serif' }}>العنوان *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="أدخل عنوان المحتوى"
                  required
                  style={{ fontFamily: 'Zain, sans-serif' }}
                />
              </div>

              {/* نوع المحتوى ثابت: لقاء */}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" style={{ fontFamily: 'Zain, sans-serif' }}>الوصف</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="أدخل وصفاً للمحتوى"
                rows={3}
                style={{ fontFamily: 'Zain, sans-serif' }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="category" style={{ fontFamily: 'Zain, sans-serif' }}>التصنيف *</Label>
                <Input
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="مثال: القصص الدينية، الحوارات الأدبية"
                  required
                  style={{ fontFamily: 'Zain, sans-serif' }}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="lecturer_id" style={{ fontFamily: 'Zain, sans-serif' }}>المحاضر</Label>
                <Select value={formData.lecturer_id} onValueChange={(value) => setFormData({ ...formData, lecturer_id: value })}>
                  <SelectTrigger style={{ fontFamily: 'Zain, sans-serif' }}>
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
                  <Label htmlFor="meeting_date" style={{ fontFamily: 'Zain, sans-serif' }}>تاريخ اللقاء</Label>
                  <Input
                    id="meeting_date"
                    type="datetime-local"
                    value={formData.meeting_date}
                    onChange={(e) => setFormData({ ...formData, meeting_date: e.target.value })}
                    style={{ fontFamily: 'Zain, sans-serif' }}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location" style={{ fontFamily: 'Zain, sans-serif' }}>مكان اللقاء</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="مثال: القاعة الرئيسية"
                    style={{ fontFamily: 'Zain, sans-serif' }}
                  />
                </div>
              </div>
            )}

            {/* Story series-specific fields */}
            {isStorySeries && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="story_series_order" style={{ fontFamily: 'Zain, sans-serif' }}>ترتيب السلسلة</Label>
                  <Input
                    id="story_series_order"
                    type="number"
                    value={formData.story_series_order}
                    onChange={(e) => setFormData({ ...formData, story_series_order: parseInt(e.target.value) || 0 })}
                    placeholder="1"
                    min="0"
                    style={{ fontFamily: 'Zain, sans-serif' }}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="story_series_part" style={{ fontFamily: 'Zain, sans-serif' }}>جزء السلسلة</Label>
                  <Input
                    id="story_series_part"
                    value={formData.story_series_part}
                    onChange={(e) => setFormData({ ...formData, story_series_part: e.target.value })}
                    placeholder="مثال: الجزء الأول، الفصل الثاني"
                    style={{ fontFamily: 'Zain, sans-serif' }}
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
                      className="accent-[#111812]"
                      checked={Boolean((formData as any)[`${opt.key}_enabled`])}
                      onChange={() => setFormData((prev: any) => ({ ...prev, [`${opt.key}_enabled`]: !prev[`${opt.key}_enabled`] }))}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
              {(formData as any).video_enabled && (
                <div className="space-y-2">
                  <Label htmlFor="video_url" style={{ fontFamily: 'Zain, sans-serif' }}>رابط الفيديو</Label>
                  <Input id="video_url" value={formData.video_url} onChange={(e) => setFormData({ ...formData, video_url: e.target.value })} placeholder="https://example.com/video.mp4" style={{ fontFamily: 'Zain, sans-serif' }} />
                </div>
              )}
              {(formData as any).audio_enabled && (
                <div className="space-y-2">
                  <Label htmlFor="audio_url" style={{ fontFamily: 'Zain, sans-serif' }}>رابط التسجيل الصوتي</Label>
                  <Input id="audio_url" value={formData.audio_url} onChange={(e) => setFormData({ ...formData, audio_url: e.target.value })} placeholder="https://example.com/audio.mp3" style={{ fontFamily: 'Zain, sans-serif' }} />
                </div>
              )}
              {(formData as any).document_enabled && (
                <div className="space-y-2">
                  <Label htmlFor="document_url" style={{ fontFamily: 'Zain, sans-serif' }}>رابط المستند</Label>
                  <Input id="document_url" value={(formData as any).document_url || ''} onChange={(e) => setFormData({ ...formData, document_url: e.target.value })} placeholder="https://example.com/file.pdf" style={{ fontFamily: 'Zain, sans-serif' }} />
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
                <Label htmlFor="is_published" style={{ fontFamily: 'Zain, sans-serif' }}>نشر المحتوى</Label>
              </div>

              <div className="flex items-center space-x-2 space-x-reverse">
                <Switch
                  id="is_featured"
                  checked={formData.is_featured}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_featured: checked })}
                />
                <Label htmlFor="is_featured" style={{ fontFamily: 'Zain, sans-serif' }}>محتوى مميز</Label>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <Button type="submit" disabled={isLoading} className="bg-[#111812] hover:bg-[#111812]/90">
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
