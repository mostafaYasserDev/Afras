"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, BookOpen, Clock, Eye, Edit, Trash2, ArrowRight, Play, Headphones, ArrowUp, ArrowDown, Globe, EyeOff } from "lucide-react"
import Link from "next/link"
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog"
import { COLLECTIONS, deleteDocument, toggleDocumentField, updateDocument } from "@/lib/firebase/db"
import { toast } from "sonner"

interface Course {
  id: string
  title: string
  description?: string
}

interface Lecture {
  id: string
  title: string
  description: string
  video_url: string
  audio_url: string
  transcript: string
  transcript_file_url?: string
  duration_minutes: number
  order_number: number
  is_published: boolean
  created_at: string
  lecturer_id?: string
}

interface CourseLecturesViewProps {
  course: Course
  lectures: Lecture[]
  onDeleted?: (id: string) => void
}

export default function CourseLecturesView({ course, lectures, onDeleted }: CourseLecturesViewProps) {
  const [items, setItems] = useState<Lecture[]>(lectures)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [deleteTarget, setDeleteTarget] = useState<Lecture | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    setItems(lectures)
  }, [lectures])

  const filteredLectures = items.filter((lecture) => {
    const matchesSearch = lecture.title.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "published" && lecture.is_published) ||
      (filterStatus === "draft" && !lecture.is_published)

    return matchesSearch && matchesStatus
  })

  const handleTogglePublish = async (lecture: Lecture) => {
    const nextVal = !lecture.is_published
    try {
      await toggleDocumentField(COLLECTIONS.ZAD_LECTURES, lecture.id, "is_published", nextVal)
      setItems((prev) => prev.map((l) => (l.id === lecture.id ? { ...l, is_published: nextVal } : l)))
      toast.success(nextVal ? "تم نشر المحاضرة" : "تم تحويل المحاضرة لمسودة")
    } catch (err) {
      console.error(err)
      toast.error("تعذر تغيير حالة النشر")
    }
  }

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction
    if (targetIdx < 0 || targetIdx >= items.length) return
    const next = [...items]
    const [moved] = next.splice(index, 1)
    next.splice(targetIdx, 0, moved)
    const reordered = next.map((lec, i) => ({ ...lec, order_number: i + 1 }))
    setItems(reordered)
    try {
      await Promise.all([
        updateDocument(COLLECTIONS.ZAD_LECTURES, reordered[index].id, { order_number: reordered[index].order_number }),
        updateDocument(COLLECTIONS.ZAD_LECTURES, reordered[targetIdx].id, { order_number: reordered[targetIdx].order_number }),
      ])
      toast.success("تم تحديث ترتيب المحاضرات")
    } catch (err) {
      console.error(err)
      toast.error("تعذر حفظ الترتيب")
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteDocument(COLLECTIONS.ZAD_LECTURES, deleteTarget.id)
      toast.success(`تم حذف المحاضرة "${deleteTarget.title}"`)
      if (onDeleted) {
        onDeleted(deleteTarget.id)
      }
      setDeleteTarget(null)
    } catch (error) {
      console.error("Error deleting lecture:", error)
      toast.error("حدث خطأ أثناء حذف المحاضرة")
    } finally {
      setDeleting(false)
    }
  }

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return hours > 0 ? `${hours}س ${mins}د` : `${mins} دقيقة`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold text-foreground">
            محاضرات الدورة
          </h1>
          <p className="text-lg text-muted-foreground mt-1">
            {course.title}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard/zad-alrakb">
            <Button variant="outline">
              <ArrowRight className="h-4 w-4 ml-1" />
              العودة للدورات
            </Button>
          </Link>
          <Link href={`/dashboard/zad-alrakb/edit?id=${course.id}`}>
            <Button variant="outline">
              <Edit className="h-4 w-4 ml-2" />
              تعديل الدورة
            </Button>
          </Link>
          <Link href={`/dashboard/zad-alrakb/lectures/add?courseId=${course.id}`}>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Plus className="h-4 w-4 ml-2" />
              إضافة محاضرة
            </Button>
          </Link>
        </div>
      </div>

      {/* Course Info - simplified (lecturer per lecture, no track) */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">عدد المحاضرات</p>
              <p className="text-base font-semibold text-foreground">
                {lectures.length}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="البحث في محاضرات الدورة..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 text-base"
            />
          </div>
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-full sm:w-[150px] text-base">
            <SelectValue placeholder="الحالة" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع الحالات</SelectItem>
            <SelectItem value="published">منشور</SelectItem>
            <SelectItem value="draft">مسودة</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Lectures List */}
      <div className="space-y-4">
        {filteredLectures.map((lecture, index) => (
          <Card key={lecture.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline" className="text-xs">
                      المحاضرة {index + 1}
                    </Badge>
                    <Badge variant={lecture.is_published ? "default" : "secondary"}>
                      {lecture.is_published ? "منشور" : "مسودة"}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {lecture.title}
                  </h3>
                  {lecture.description && (
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                      {lecture.description}
                    </p>
                  )}
                  
                  {/* Lecture Meta */}
                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                    {lecture.video_url && (
                      <div className="flex items-center">
                        <Play className="h-4 w-4 ml-1" />
                        <span>فيديو</span>
                      </div>
                    )}
                    {lecture.audio_url && (
                      <div className="flex items-center">
                        <Headphones className="h-4 w-4 ml-1" />
                        <span>صوتي</span>
                      </div>
                    )}
                    {(lecture.transcript || lecture.transcript_file_url) && (
                      <div className="flex items-center">
                        <BookOpen className="h-4 w-4 ml-1" />
                        <span>{lecture.transcript_file_url ? "تفريغ ملف" : "تفريغ نصي"}</span>
                      </div>
                    )}
                    
                  </div>
                </div>
                
                {/* Actions */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={items.findIndex((l) => l.id === lecture.id) === 0}
                    onClick={() => handleMove(items.findIndex((l) => l.id === lecture.id), -1)}
                    title="تحريك لأعلى"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={items.findIndex((l) => l.id === lecture.id) === items.length - 1}
                    onClick={() => handleMove(items.findIndex((l) => l.id === lecture.id), 1)}
                    title="تحريك لأسفل"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleTogglePublish(lecture)}
                    title={lecture.is_published ? "إلغاء النشر" : "نشر"}
                  >
                    {lecture.is_published ? <EyeOff className="h-4 w-4" /> : <Globe className="h-4 w-4 text-primary" />}
                  </Button>
                  <Link href={`/dashboard/zad-alrakb/lectures/edit?courseId=${course.id}&lectureId=${lecture.id}`}>
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4 ml-1" />
                      تعديل
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteTarget(lecture)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredLectures.length === 0 && (
        <div className="text-center py-12">
          <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">
            لا توجد محاضرات
          </h3>
          <p className="text-muted-foreground">
            لم يتم العثور على محاضرات تطابق معايير البحث
          </p>
        </div>
      )}

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="حذف المحاضرة"
        description={`هل أنت متأكد من حذف المحاضرة "${deleteTarget?.title}"؟`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
