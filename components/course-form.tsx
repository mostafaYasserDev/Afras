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
import { ArrowRight, Save, Loader2, BookOpen } from "lucide-react"
import Link from "next/link"
import { supabase } from "@/lib/supabase/client"
import { TrackLogo } from "@/components/ui/track-logo"

interface Track {
  id: string
  name: string
  color: string
}

interface CourseFormProps {
  tracks: Track[]
  course?: {
    id: string
    title: string
    description: string
    is_published: boolean
  }
  mode?: "add" | "edit"
  courseLecturerIds?: string[]
}

export default function CourseForm({ tracks, course, courseLecturerIds = [] }: CourseFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: course?.title || "",
    description: course?.description || "",
    is_published: course?.is_published || false,
  })

  const [selectedLecturers, setSelectedLecturers] = useState<string[]>(courseLecturerIds)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const courseData = {
        title: formData.title,
        description: formData.description,
        is_published: formData.is_published,
      }

      if (course) {
        // Update existing course
        const { error } = await supabase
          .from("zad_alrakb_courses")
          .update(courseData)
          .eq("id", course.id)

        if (error) throw error
      } else {
        // Create new course
        const { data, error } = await supabase.from("zad_alrakb_courses").insert([courseData]).select("id").single()

        if (error) throw error
      }

      router.push("/dashboard/zad-alrakb")
    } catch (error) {
      console.error("Error saving course:", error)
      alert("حدث خطأ أثناء حفظ الدورة")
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
            {course ? "تعديل دورة زاد الركب" : "إضافة دورة جديدة - زاد الركب"}
          </h1>
          <p className="text-gray-600 mt-1" style={{ fontFamily: 'Zain, sans-serif' }}>
            {course ? "تحديث معلومات الدورة المرئية أو الصوتية" : "إنشاء دورة تعليمية جديدة مع تفريغات واختبارات"}
          </p>
        </div>
        <Link href="/dashboard/zad-alrakb">
          <Button variant="outline">
            <ArrowRight className="h-4 w-4 ml-2" />
            العودة للدورات
          </Button>
        </Link>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>معلومات الدورة</CardTitle>
          <CardDescription>أدخل تفاصيل الدورة التعليمية</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="title">عنوان الدورة *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="أدخل عنوان الدورة"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">وصف الدورة</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="أدخل وصفاً مفصلاً للدورة"
                rows={4}
              />
            </div>

            {/* Course Details */}
            {/* تم إلغاء اختيار المحاضر على مستوى الدورة؛ يتم اختياره لكل محاضرة */}

            {/* Publication Settings */}
            <div className="flex items-center space-x-2 space-x-reverse">
              <Switch
                id="is_published"
                checked={formData.is_published}
                onCheckedChange={(checked) => setFormData({ ...formData, is_published: checked })}
              />
              <Label htmlFor="is_published">نشر الدورة</Label>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-2 space-x-reverse">
              {course && (
                <Link href={`/dashboard/zad-alrakb/${course.id}/lectures`}>
                  <Button variant="outline" className="bg-white hover:bg-gray-50" style={{ fontFamily: 'Zain, sans-serif' }}>
                    <BookOpen className="h-4 w-4 ml-2" />
                    إدارة المحاضرات
                  </Button>
                </Link>
              )}
              <Button type="submit" disabled={isLoading} className="bg-[#111812] hover:bg-[#111812]/90">
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 ml-2 animate-spin" />
                    جاري الحفظ...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 ml-2" />
                    {course ? "تحديث الدورة" : "إنشاء الدورة"}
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
