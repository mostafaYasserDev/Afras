"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { ArrowRight, Save, Loader2, BookOpen } from "lucide-react"
import { COLLECTIONS, createDocument, updateDocument } from "@/lib/firebase/db"
import { toast } from "sonner"

interface CourseFormProps {
  tracks?: { id: string; name: string; color: string }[]
  lecturers?: { id: string; name: string }[]
  course?: {
    id: string
    title: string
    description: string
    lecturer_id?: string | null
    is_published: boolean
  }
  mode?: "add" | "edit"
}

export default function CourseForm({ lecturers = [], course }: CourseFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: course?.title || "",
    description: course?.description || "",
    lecturer_id: course?.lecturer_id || "",
    is_published: course?.is_published || false,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title.trim()) {
      toast.error("عنوان الدورة مطلوب")
      return
    }
    setIsLoading(true)

    try {
      const courseData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        lecturer_id: formData.lecturer_id || null,
        is_published: formData.is_published,
      }

      if (course) {
        await updateDocument(COLLECTIONS.ZAD_COURSES, course.id, courseData)
        toast.success("تم تحديث الدورة بنجاح")
      } else {
        await createDocument(COLLECTIONS.ZAD_COURSES, courseData)
        toast.success("تم إنشاء الدورة بنجاح")
      }

      router.push("/dashboard/zad-alrakb")
    } catch (error) {
      console.error("Error saving course:", error)
      toast.error("حدث خطأ أثناء حفظ الدورة")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{course ? "تعديل دورة زاد الركب" : "إضافة دورة جديدة - زاد الركب"}</h1>
          <p className="text-muted-foreground mt-1">
            {course ? "تحديث معلومات الدورة والمحاضر" : "إنشاء دورة تعليمية جديدة في مسار زاد الركب"}
          </p>
        </div>
        <Link href="/dashboard/zad-alrakb">
          <Button variant="outline">
            <ArrowRight className="h-4 w-4 ml-1" />
            العودة للدورات
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>بيانات الدورة</CardTitle>
          <CardDescription>أدخل التفاصيل الأساسية للدورة</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="title">عنوان الدورة *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="مثال: شرح كتاب التوحيد"
                required
                className="rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="lecturer_id">المحاضر</Label>
              <Select
                value={formData.lecturer_id || "none"}
                onValueChange={(value) => setFormData({ ...formData, lecturer_id: value === "none" ? "" : value })}
              >
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="اختر المحاضر" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">بدون محاضر محدد</SelectItem>
                  {lecturers.map((lec) => (
                    <SelectItem key={lec.id} value={lec.id}>
                      {lec.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">وصف الدورة</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="وصف مختصر لمحتوى وأهداف الدورة"
                rows={4}
                className="rounded-xl"
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-secondary/50 border border-border">
              <div>
                <Label htmlFor="is_published" className="font-semibold">
                  نشر الدورة
                </Label>
                <p className="text-xs text-muted-foreground">إتاحة الدورة للعرض العام</p>
              </div>
              <Switch
                id="is_published"
                checked={formData.is_published}
                onCheckedChange={(checked) => setFormData({ ...formData, is_published: checked })}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              {course && (
                <Link href={`/dashboard/zad-alrakb/lectures?courseId=${course.id}`}>
                  <Button type="button" variant="outline">
                    <BookOpen className="h-4 w-4 ml-1" />
                    إدارة المحاضرات
                  </Button>
                </Link>
              )}
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 ml-1 animate-spin" />
                    جاري الحفظ...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 ml-1" />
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
