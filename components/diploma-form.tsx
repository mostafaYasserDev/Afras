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

interface Course {
  id?: string
  title: string
  description: string
  duration_hours?: number
  requirements?: string
  certificate_template?: string
  lecturer_id?: string
  is_published: boolean
  is_featured: boolean
}

interface DiplomaFormProps {
  lecturers: Lecturer[]
  course?: Course
  mode: "add" | "edit"
}

export default function DiplomaForm({ lecturers, course, mode }: DiplomaFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: course?.title || "",
    description: course?.description || "",
    requirements: (course as any)?.requirements || "",
    certificate_template: (course as any)?.certificate_template || "",
    lecturer_id: (course as any)?.lecturer_id || "",
    is_published: course?.is_published || false,
    is_featured: course?.is_featured || false,
    // removed: price, level, duration
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const courseData = {
        title: formData.title,
        description: formData.description,
        requirements: formData.requirements || null,
        certificate_template: formData.certificate_template || null,
        lecturer_id: formData.lecturer_id || null,
        is_published: formData.is_published,
        is_featured: formData.is_featured,
      }

      if (mode === "edit" && course?.id) {
        await updateDocument(COLLECTIONS.SPECIAL_DIPLOMAS, course.id, courseData)
      } else {
        await createDocument(COLLECTIONS.SPECIAL_DIPLOMAS, courseData)
      }

      toast.success("تم حفظ الدبلومة بنجاح")
      router.push("/dashboard/diplomas")
    } catch (error) {
      console.error("Error saving course:", error)
      toast.error("حدث خطأ أثناء حفظ الدبلومة")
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
            {mode === "add" ? "إضافة دبلومة جديدة" : "تعديل الدبلومة"}
          </h1>
          <p className="text-gray-600 mt-1">
            {mode === "add" ? "إنشاء دبلومة متخصصة جديدة" : "تحديث معلومات الدبلومة"}
          </p>
        </div>
        <Link href="/dashboard/diplomas">
          <Button variant="outline">
            <ArrowRight className="h-4 w-4 ml-2" />
            العودة للدبلومات
          </Button>
        </Link>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>معلومات الدبلومة</CardTitle>
          <CardDescription>
            أدخل تفاصيل الدبلومة المتخصصة
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-2">
              <Label htmlFor="title">عنوان الدبلومة *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="أدخل عنوان الدبلومة"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">وصف الدبلومة</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="أدخل وصفاً مفصلاً للدبلومة"
                rows={4}
              />
            </div>

            {/* تمت إزالة السعر والمستوى والمدة كما طلبت */}

            {/* Publication Settings */}
            <div className="flex items-center space-x-4 space-x-reverse">
              <div className="flex items-center space-x-2 space-x-reverse">
                <Switch
                  id="is_published"
                  checked={formData.is_published}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_published: checked })}
                />
                <Label htmlFor="is_published">نشر الدبلومة</Label>
              </div>

              <div className="flex items-center space-x-2 space-x-reverse">
                <Switch
                  id="is_featured"
                  checked={formData.is_featured}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_featured: checked })}
                />
                <Label htmlFor="is_featured">دبلومة مميزة</Label>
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
                    {mode === "add" ? "إضافة الدبلومة" : "تحديث الدبلومة"}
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
