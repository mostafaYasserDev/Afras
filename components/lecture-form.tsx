"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowRight, Save, Loader2 } from "lucide-react"
import Link from "next/link"
import { COLLECTIONS, createDocument, updateDocument } from "@/lib/firebase/db"

interface Course {
  id: string
  title: string
}

interface Lecture {
  id?: string
  title: string
  description: string
  video_url: string
  audio_url: string
  transcript?: string
  transcript_file_url?: string
  lecturer_id?: string
  duration_minutes?: number
  order_number: number
  is_published: boolean
}

interface LectureFormProps {
  course: Course
  lecture?: Lecture
  mode: "add" | "edit"
  lecturers?: { id: string; name: string }[]
  collectionName?: string
  parentField?: "course_id" | "diploma_id"
  returnHref?: string
}

export default function LectureForm({
  course,
  lecture,
  mode,
  lecturers = [],
  collectionName = COLLECTIONS.ZAD_LECTURES,
  parentField = "course_id",
  returnHref,
}: LectureFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const targetReturnHref = returnHref || `/dashboard/zad-alrakb/lectures?courseId=${course.id}`
  const [formData, setFormData] = useState({
    title: lecture?.title || "",
    description: lecture?.description || "",
    video_url: lecture?.video_url || "",
    audio_url: lecture?.audio_url || "",
    transcript: lecture?.transcript || "",
    transcript_file_url: (lecture as any)?.transcript_file_url || "",
    lecturer_id: (lecture as any)?.lecturer_id || "",
    duration_minutes: undefined,
    order_number: (lecture as any)?.order_number || 0,
    is_published: lecture?.is_published || false,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const lectureData: Record<string, unknown> = {
        title: formData.title,
        description: formData.description,
        [parentField]: course.id,
        order_number: formData.order_number || 0,
        duration_minutes: formData.duration_minutes || 0,
        video_url: formData.video_url || null,
        audio_url: formData.audio_url || null,
        transcript: formData.transcript || null,
        lecturer_id: formData.lecturer_id || null,
        is_published: !!formData.is_published,
      }

      if (mode === "edit" && lecture?.id) {
        await updateDocument(collectionName, lecture.id, lectureData)
      } else {
        await createDocument(collectionName, lectureData)
      }

      router.push(targetReturnHref)
    } catch (error) {
      console.error("Error saving lecture:", error)
      alert("حدث خطأ أثناء حفظ المحاضرة")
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
            {mode === "add" ? "إضافة محاضرة جديدة" : "تعديل المحاضرة"}
          </h1>
          <p className="text-gray-600 mt-1" style={{ fontFamily: 'Zain, sans-serif' }}>
            {course.title}
          </p>
        </div>
        <Link href={targetReturnHref}>
          <Button variant="outline" style={{ fontFamily: 'Zain, sans-serif' }}>
            <ArrowRight className="h-4 w-4 ml-2" />
            العودة للمحاضرات
          </Button>
        </Link>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle style={{ fontFamily: 'Zain, sans-serif' }}>معلومات المحاضرة</CardTitle>
          <CardDescription style={{ fontFamily: 'Zain, sans-serif' }}>
            أدخل تفاصيل المحاضرة مع الروابط والتفريغ
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="title" style={{ fontFamily: 'Zain, sans-serif' }}>عنوان المحاضرة *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="أدخل عنوان المحاضرة"
                  required
                  style={{ fontFamily: 'Zain, sans-serif' }}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="order_number" style={{ fontFamily: 'Zain, sans-serif' }}>ترتيب المحاضرة</Label>
                <Input
                  id="order_number"
                  type="number"
                  value={formData.order_number}
                  onChange={(e) => setFormData({ ...formData, order_number: parseInt(e.target.value) || 0 })}
                  placeholder="0"
                  min="0"
                  style={{ fontFamily: 'Zain, sans-serif' }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" style={{ fontFamily: 'Zain, sans-serif' }}>وصف المحاضرة</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="أدخل وصفاً مختصراً للمحاضرة"
                rows={3}
                style={{ fontFamily: 'Zain, sans-serif' }}
              />
            </div>

            {/* Media URLs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="video_url" style={{ fontFamily: 'Zain, sans-serif' }}>رابط الفيديو</Label>
                <Input
                  id="video_url"
                  value={formData.video_url}
                  onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                  placeholder="https://example.com/video.mp4"
                  style={{ fontFamily: 'Zain, sans-serif' }}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="audio_url" style={{ fontFamily: 'Zain, sans-serif' }}>رابط التسجيل الصوتي</Label>
                <Input
                  id="audio_url"
                  value={formData.audio_url}
                  onChange={(e) => setFormData({ ...formData, audio_url: e.target.value })}
                  placeholder="https://example.com/audio.mp3"
                  style={{ fontFamily: 'Zain, sans-serif' }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="lecturer_id" style={{ fontFamily: 'Zain, sans-serif' }}>محاضر المحاضرة *</Label>
                <Select value={formData.lecturer_id} onValueChange={(value) => setFormData({ ...formData, lecturer_id: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر المحاضر" />
                  </SelectTrigger>
                  <SelectContent>
                    {lecturers.map((l) => (
                      <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* removed duration field per requirements */}

            <div className="space-y-2">
              <Label htmlFor="transcript" style={{ fontFamily: 'Zain, sans-serif' }}>تفريغ المحاضرة</Label>
              <Textarea
                id="transcript"
                value={formData.transcript}
                onChange={(e) => setFormData({ ...formData, transcript: e.target.value })}
                placeholder="أدخل تفريغ المحاضرة النصي"
                rows={8}
                style={{ fontFamily: 'Zain, sans-serif' }}
              />
            </div>

            {/* Publication Settings */}
            <div className="flex items-center space-x-2 space-x-reverse">
              <Switch
                id="is_published"
                checked={formData.is_published}
                onCheckedChange={(checked) => setFormData({ ...formData, is_published: checked })}
              />
              <Label htmlFor="is_published" style={{ fontFamily: 'Zain, sans-serif' }}>نشر المحاضرة</Label>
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
                    {mode === "add" ? "إضافة المحاضرة" : "تحديث المحاضرة"}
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
