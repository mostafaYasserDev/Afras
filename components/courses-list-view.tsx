"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { TelegramFolderTabs } from "@/components/ui/tabs"
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog"
import { AppleCardMotion } from "@/components/ui/motion"
import { Plus, Search, BookOpen, User, Eye, Edit, Trash2, Globe, EyeOff } from "lucide-react"
import { TrackBannerHeader } from "@/components/track-header"
import { COLLECTIONS, deleteParentWithChildren, toggleDocumentField } from "@/lib/firebase/db"
import { toast } from "sonner"

interface Course {
  id: string
  title: string
  description: string
  is_published: boolean
  lecturers: { name: string }[] | null
  lectures: { id: string }[]
}

interface CoursesListViewProps {
  courses: Course[]
  tracks?: { id: string; name: string; color: string }[]
  selectedTrack?: string
  onDeleted?: (id: string) => void
  onToggledPublish?: (id: string, nextValue: boolean) => void
}

export default function CoursesListView({
  courses,
  onDeleted,
  onToggledPublish,
}: CoursesListViewProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null)
  const [deleting, setDeleting] = useState(false)

  const filteredCourses = courses.filter((course) => {
    const matchesSearch = (course.title || "").toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "published" && course.is_published) ||
      (filterStatus === "draft" && !course.is_published)
    return matchesSearch && matchesStatus
  })

  const handleTogglePublish = async (course: Course) => {
    const nextVal = !course.is_published
    try {
      await toggleDocumentField(COLLECTIONS.ZAD_COURSES, course.id, "is_published", nextVal)
      toast.success(nextVal ? "تم نشر الدورة" : "تم تحويل الدورة إلى مسودة")
      onToggledPublish?.(course.id, nextVal)
    } catch (err) {
      console.error(err)
      toast.error("تعذر تغيير حالة النشر")
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteParentWithChildren(
        COLLECTIONS.ZAD_COURSES,
        deleteTarget.id,
        COLLECTIONS.ZAD_LECTURES,
        "course_id"
      )
      toast.success(`تم حذف الدورة "${deleteTarget.title}" وجميع محاضراتها`)
      onDeleted?.(deleteTarget.id)
      setDeleteTarget(null)
    } catch (err) {
      console.error(err)
      toast.error("حدث خطأ أثناء حذف الدورة")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <TrackBannerHeader
        trackSlug="zad-alrakb"
        title="دورات زاد الركب"
        subtitle="إدارة الدورات المرئية والصوتية والمحاضرات"
        actions={
          <Link href="/dashboard/zad-alrakb/add">
            <Button className="bg-white text-slate-900 hover:bg-white/90">
              <Plus className="h-4 w-4 ml-1" />
              إضافة دورة جديدة
            </Button>
          </Link>
        }
      />

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="ابحث في دورات زاد الركب..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pr-10 rounded-2xl bg-card"
          />
        </div>

        <TelegramFolderTabs
          layoutId="zad-status-tabs"
          value={filterStatus}
          onChange={setFilterStatus}
          items={[
            { value: "all", label: "الكل", count: courses.length },
            { value: "published", label: "منشور", count: courses.filter((c) => c.is_published).length },
            { value: "draft", label: "مسودة", count: courses.filter((c) => !c.is_published).length },
          ]}
        />
      </div>

      {filteredCourses.length === 0 ? (
        <div className="ios-card p-12 text-center space-y-4">
          <BookOpen className="h-12 w-12 text-muted-foreground mx-auto" />
          <div className="space-y-1">
            <h3 className="text-lg font-semibold">لا توجد دورات</h3>
            <p className="text-sm text-muted-foreground">لم يتم العثور على دورات تطابق معايير البحث</p>
          </div>
          <Link href="/dashboard/zad-alrakb/add">
            <Button size="sm">
              <Plus className="h-4 w-4 ml-1" />
              إضافة أول دورة
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredCourses.map((course, index) => (
            <AppleCardMotion key={course.id} index={index} className="ios-card p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-xl font-bold truncate">{course.title}</h3>
                    {course.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{course.description}</p>
                    )}
                  </div>
                  <Badge variant={course.is_published ? "default" : "secondary"} className="shrink-0">
                    {course.is_published ? "منشور" : "مسودة"}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                  {course.lecturers && course.lecturers.length > 0 && (
                    <span className="flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5" />
                      {course.lecturers.map((l) => l.name).join("، ")}
                    </span>
                  )}
                  <span className="flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5" />
                    {course.lectures.length} محاضرة
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-border gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <Link href={`/dashboard/zad-alrakb/lectures?courseId=${course.id}`}>
                    <Button variant="default" size="sm">
                      <Eye className="h-4 w-4 ml-1" />
                      المحاضرات
                    </Button>
                  </Link>
                  <Link href={`/dashboard/zad-alrakb/edit?id=${course.id}`}>
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4 ml-1" />
                      تعديل
                    </Button>
                  </Link>
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    title={course.is_published ? "إلغاء النشر" : "نشر"}
                    onClick={() => handleTogglePublish(course)}
                  >
                    {course.is_published ? <EyeOff className="h-4 w-4" /> : <Globe className="h-4 w-4 text-primary" />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => setDeleteTarget(course)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </AppleCardMotion>
          ))}
        </div>
      )}

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="حذف الدورة"
        description={`هل أنت متأكد من حذف الدورة "${deleteTarget?.title}"؟ سيتم حذف جميع المحاضرات المرتبطة بها نهائياً.`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
