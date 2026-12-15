"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, Save, Loader2, BookOpen, FileText, Upload } from "lucide-react"
import Link from "next/link"
import { COLLECTIONS, compressImageToDataUrl, createDocument, updateDocument } from "@/lib/firebase/db"
import { toast } from "sonner"

interface Lecturer {
  id?: string
  name: string
  bio: string
  photo_url?: string
  email: string
  phone: string
  specialization: string
  courses?: { id: string; title: string }[]
  articles?: { id: string; title: string }[]
}

interface LecturerFormProps {
  lecturer?: Lecturer
  mode: "add" | "edit"
}

export default function LecturerForm({ lecturer, mode }: LecturerFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [formData, setFormData] = useState<Lecturer>({
    name: lecturer?.name || "",
    bio: lecturer?.bio || "",
    photo_url: lecturer?.photo_url || "",
    email: lecturer?.email || "",
    phone: lecturer?.phone || "",
    specialization: lecturer?.specialization || "",
  })

  const handleImageUpload = async (file: File) => {
    try {
      setUploading(true)
      const dataUrl = await compressImageToDataUrl(file, 400, 0.8)
      setFormData((prev) => ({ ...prev, photo_url: dataUrl }))
      toast.success("تم ضغط الصورة وتجهيزها للحفظ")
    } catch (e) {
      console.error(e)
      toast.error("تعذر معالجة الصورة، يرجى المحاولة مرة أخرى")
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const payload = {
        name: formData.name,
        bio: formData.bio,
        photo_url: formData.photo_url || "",
        email: formData.email,
        phone: formData.phone,
        specialization: formData.specialization,
        is_active: true,
      }

      if (mode === "add") {
        await createDocument(COLLECTIONS.LECTURERS, payload)
        toast.success("تم إضافة المحاضر بنجاح")
      } else if (lecturer?.id) {
        await updateDocument(COLLECTIONS.LECTURERS, lecturer.id, payload)
        toast.success("تم تحديث بيانات المحاضر")
      }

      router.push("/dashboard/lecturers")
    } catch (error) {
      console.error("Error saving lecturer:", error)
      toast.error("حدث خطأ أثناء حفظ بيانات المحاضر")
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: keyof Lecturer, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {mode === "add" ? "إضافة محاضر جديد" : "تعديل بيانات المحاضر"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {mode === "add" ? "إضافة محاضر جديد للنظام" : "تحديث معلومات المحاضر"}
          </p>
        </div>
        <Link href="/dashboard/lecturers">
          <Button variant="outline">
            <ArrowRight className="h-4 w-4 ml-2" />
            العودة للمحاضرين
          </Button>
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>المعلومات الشخصية</CardTitle>
                <CardDescription>أدخل المعلومات الشخصية للمحاضر</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex items-center gap-4">
                  <Avatar className="w-16 h-16">
                    <AvatarImage src={formData.photo_url || "/placeholder.svg"} alt={formData.name} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                      {getInitials(formData.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="space-y-1.5">
                    <Label htmlFor="photo">الصورة الشخصية</Label>
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor="photo"
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-input bg-card hover:bg-accent text-sm font-medium cursor-pointer transition-colors"
                      >
                        <Upload className="h-4 w-4 text-primary" />
                        {uploading ? "جاري المعالجة..." : "اختيار صورة من الجهاز"}
                      </label>
                      <input
                        id="photo"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (file) handleImageUpload(file)
                        }}
                        disabled={uploading}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="name">الاسم *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="specialization">التخصص *</Label>
                  <Input
                    id="specialization"
                    value={formData.specialization}
                    onChange={(e) => handleInputChange("specialization", e.target.value)}
                    placeholder="مثال: الأدب العربي، النحو والصرف"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">السيرة الذاتية</Label>
                  <Textarea
                    id="bio"
                    value={formData.bio}
                    onChange={(e) => handleInputChange("bio", e.target.value)}
                    rows={4}
                    placeholder="أدخل نبذة مختصرة عن المحاضر وخبراته"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">البريد الإلكتروني</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      placeholder="example@email.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">رقم الهاتف</Label>
                    <Input
                      id="phone"
                      dir="ltr"
                      className="text-left"
                      value={formData.phone}
                      onChange={(e) => handleInputChange("phone", e.target.value)}
                      placeholder="+966 50 123 4567"
                    />
                  </div>
                </div>

              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Profile Preview */}
            <Card>
              <CardHeader>
                <CardTitle>معاينة الملف الشخصي</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <Avatar className="w-16 h-16">
                    <AvatarImage src={formData.photo_url || "/placeholder.svg"} alt={formData.name} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                      {getInitials(formData.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold text-foreground">{formData.name || "اسم المحاضر"}</h3>
                    <p className="text-sm text-muted-foreground">{formData.specialization || "التخصص"}</p>
                  </div>
                </div>
                {formData.bio && (
                  <p className="text-sm text-muted-foreground line-clamp-3">{formData.bio}</p>
                )}
              </CardContent>
            </Card>

            {/* Stats */}
            {lecturer && (
              <Card>
                <CardHeader>
                  <CardTitle>الإحصائيات</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <BookOpen className="h-4 w-4 text-blue-600 ml-2" />
                      <span className="text-sm">الدورات</span>
                    </div>
                    <Badge variant="secondary">{lecturer.courses?.length || 0}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <FileText className="h-4 w-4 text-green-600 ml-2" />
                      <span className="text-sm">المقالات</span>
                    </div>
                    <Badge variant="secondary">{lecturer.articles?.length || 0}</Badge>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Submit Button */}
            <Button type="submit" disabled={loading || uploading} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
              {loading || uploading ? (
                <>
                  <Loader2 className="h-4 w-4 ml-2 animate-spin" />
                  {uploading ? "جاري رفع الصورة..." : "جاري الحفظ..."}
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 ml-2" />
                  {mode === "add" ? "إضافة المحاضر" : "تحديث البيانات"}
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
