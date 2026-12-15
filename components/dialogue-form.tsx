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
import { ArrowRight, Save, Loader2, Calendar } from "lucide-react"
import Link from "next/link"
import { COLLECTIONS, createDocument, updateDocument } from "@/lib/firebase/db"
import { toast } from "sonner"

interface Track {
  id: string
  name: string
  color: string
}

interface Lecturer {
  id: string
  name: string
}

interface DialogueSession {
  id?: string
  title: string
  description: string
  meeting_date: string
  location: string
  moderator: string
  participants: string
  audio_url: string
  video_url: string
  transcript: string
  is_published: boolean
  lecturer_id: string
}

interface DialogueFormProps {
  session?: DialogueSession
  mode: "add" | "edit"
  tracks?: Track[]
  lecturers?: Lecturer[]
  sessionType?: string
}

export default function DialogueForm({ session, mode, tracks = [], lecturers = [], sessionType }: DialogueFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<DialogueSession>({
    title: session?.title || "",
    description: session?.description || "",
    meeting_date: (session as any)?.meeting_date || "",
    location: session?.location || "",
    moderator: session?.moderator || "",
    participants: session?.participants || "",
    audio_url: session?.audio_url || "",
    video_url: session?.video_url || "",
    transcript: session?.transcript || "",
    is_published: session?.is_published || false,
    lecturer_id: session?.lecturer_id || "",
  })

  const isAjdalMeeting = true

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const sessionData = {
        title: formData.title,
        description: formData.description,
        lecturer_id: formData.lecturer_id || null,
        meeting_date: formData.meeting_date || null,
        location: formData.location || null,
        moderator: formData.moderator || null,
        participants: formData.participants || null,
        video_url: formData.video_url || null,
        audio_url: formData.audio_url || null,
        transcript: formData.transcript || null,
        is_published: !!formData.is_published,
        is_featured: false,
      }

      if (mode === "add") {
        await createDocument(COLLECTIONS.AJDAL_MEETINGS, sessionData)
      } else if (session?.id) {
        await updateDocument(COLLECTIONS.AJDAL_MEETINGS, session.id, sessionData)
      }

      toast.success("تم حفظ اللقاء بنجاح")
      router.push("/dashboard/ajdal")
    } catch (error) {
      console.error("Error saving session:", error)
      toast.error("حدث خطأ أثناء حفظ اللقاء")
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: keyof DialogueSession, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {isAjdalMeeting 
              ? (mode === "add" ? "إضافة لقاء أجدل جديد" : "تعديل لقاء الأجدل")
              : (mode === "add" ? "إضافة جلسة حوارية جديدة" : "تعديل الجلسة الحوارية")
            }
          </h1>
          <p className="text-muted-foreground mt-1">
            {isAjdalMeeting 
              ? (mode === "add" ? "إنشاء لقاء صوتي أو مرئي جديد مع تفريغ" : "تحديث معلومات لقاء الأجدل")
              : (mode === "add" ? "إنشاء جلسة حوارية جديدة" : "تحديث معلومات الجلسة الحوارية")
            }
          </p>
        </div>
        <Link href={isAjdalMeeting ? "/dashboard/ajdal" : "/dashboard/dialogue"}>
          <Button variant="outline">
            <ArrowRight className="h-4 w-4 ml-2" />
            {isAjdalMeeting ? "العودة للقاءات الأجدل" : "العودة للحوارات"}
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
                <CardDescription>
                  {isAjdalMeeting ? "أدخل المعلومات الأساسية للقاء الأجدل" : "أدخل المعلومات الأساسية للجلسة الحوارية"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">
                    {isAjdalMeeting ? "عنوان اللقاء *" : "عنوان الجلسة *"}
                  </Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => handleInputChange("title", e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">
                    {isAjdalMeeting ? "وصف اللقاء" : "وصف الجلسة"}
                  </Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    rows={4}
                    placeholder={isAjdalMeeting ? "وصف مختصر للقاء الأجدل" : "وصف مختصر للجلسة الحوارية"}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="meeting_date">
                      {isAjdalMeeting ? "تاريخ اللقاء" : "تاريخ الجلسة"}
                    </Label>
                    <Input
                      id="meeting_date"
                      type="datetime-local"
                      value={formData.meeting_date}
                      onChange={(e) => handleInputChange("meeting_date", e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location">
                      {isAjdalMeeting ? "مكان اللقاء" : "المكان"}
                    </Label>
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={(e) => handleInputChange("location", e.target.value)}
                      placeholder="مثال: القاعة الرئيسية، المكتبة"
                    />
                  </div>
                </div>

                {isAjdalMeeting && lecturers.length > 0 && (
                  <div className="space-y-2">
                    <Label htmlFor="lecturer">المحاضر</Label>
                    <Select value={formData.lecturer_id} onValueChange={(value) => handleInputChange("lecturer_id", value)}>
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
                )}

                {!isAjdalMeeting && (
                  <div className="space-y-2">
                    <Label htmlFor="moderator">المشرف على الجلسة</Label>
                    <Input
                      id="moderator"
                      value={formData.moderator}
                      onChange={(e) => handleInputChange("moderator", e.target.value)}
                      placeholder="اسم المشرف على الجلسة"
                    />
                  </div>
                )}

                {!isAjdalMeeting && (
                  <div className="space-y-2">
                    <Label htmlFor="participants">المشاركون</Label>
                    <Textarea
                      id="participants"
                      value={formData.participants}
                      onChange={(e) => handleInputChange("participants", e.target.value)}
                      rows={3}
                      placeholder="قائمة المشاركين في الجلسة الحوارية"
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{isAjdalMeeting ? "المحتوى والتسجيلات" : "المحتوى والتسجيل"}</CardTitle>
                <CardDescription>
                  {isAjdalMeeting ? "معلومات التسجيلات الصوتية والمرئية والتفريغ" : "معلومات التسجيل والمحتوى"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {isAjdalMeeting && (
                  <div className="space-y-2">
                    <Label htmlFor="video_url">رابط الفيديو</Label>
                    <Input
                      id="video_url"
                      value={formData.video_url}
                      onChange={(e) => handleInputChange("video_url", e.target.value)}
                      placeholder="https://example.com/video.mp4"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="audio_url">
                    {isAjdalMeeting ? "رابط التسجيل الصوتي" : "رابط التسجيل"}
                  </Label>
                  <Input
                    id="audio_url"
                    value={formData.audio_url}
                    onChange={(e) => handleInputChange("audio_url", e.target.value)}
                    placeholder="https://example.com/audio.mp3"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="transcript">
                    {isAjdalMeeting ? "تفريغ اللقاء" : "نص الجلسة"}
                  </Label>
                  <Textarea
                    id="transcript"
                    value={formData.transcript}
                    onChange={(e) => handleInputChange("transcript", e.target.value)}
                    rows={8}
                    placeholder={isAjdalMeeting ? "تفريغ كامل للقاء الأجدل" : "نص كامل للجلسة الحوارية"}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>
                  {isAjdalMeeting ? "إعدادات اللقاء" : "إعدادات الجلسة"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  <Switch
                    id="is_published"
                    checked={formData.is_published}
                    onCheckedChange={(checked) => handleInputChange("is_published", checked)}
                  />
                  <Label htmlFor="is_published">
                    {isAjdalMeeting ? "نشر اللقاء" : "نشر الجلسة"}
                  </Label>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>
                  {isAjdalMeeting ? "معاينة اللقاء" : "معاينة الجلسة"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold text-foreground">
                    {formData.title || (isAjdalMeeting ? "عنوان اللقاء" : "عنوان الجلسة")}
                  </h3>
                  {formData.description && (
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-3">
                      {formData.description}
                    </p>
                  )}
                </div>

                {formData.meeting_date && (
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4 ml-2" />
                    <span>
                      {new Date(formData.meeting_date).toLocaleDateString("ar-SA")}
                    </span>
                  </div>
                )}

                {formData.location && (
                  <div className="text-sm text-muted-foreground">
                    <span>📍 {formData.location}</span>
                  </div>
                )}

                {isAjdalMeeting && formData.lecturer_id && (
                  <div className="text-sm text-muted-foreground">
                    <span>
                      👤 المحاضر: {lecturers.find(l => l.id === formData.lecturer_id)?.name}
                    </span>
                  </div>
                )}

                {!isAjdalMeeting && formData.moderator && (
                  <div className="text-sm text-muted-foreground">
                    <span>👤 المشرف: {formData.moderator}</span>
                  </div>
                )}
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
                  {isAjdalMeeting 
                    ? (mode === "add" ? "إضافة اللقاء" : "تحديث اللقاء")
                    : (mode === "add" ? "إضافة الجلسة" : "تحديث الجلسة")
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
