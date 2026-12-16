"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { TelegramFolderTabs } from "@/components/ui/tabs"
import { BulkActionsBar } from "@/components/ui/bulk-actions-bar"
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog"
import { AppleCardMotion } from "@/components/ui/motion"
import { TrackBannerHeader } from "@/components/track-header"
import { Plus, Search, BookOpen, Users, Edit, Trash2, Globe, EyeOff, Eye, Check } from "lucide-react"
import { COLLECTIONS, deleteParentWithChildren, toggleDocumentField } from "@/lib/firebase/db"
import { getTrackTheme } from "@/lib/tracks-theme"
import { toast } from "sonner"

interface Course {
  id: string
  title: string
  description: string
  is_published: boolean
  is_featured: boolean
  created_at: string
  lecturers: { name: string } | null
}

interface DiplomasViewProps {
  courses: Course[]
  lecturers?: { id: string; name: string }[]
  onDeleted?: (id: string) => void
}

export default function DiplomasView({ courses, onDeleted }: DiplomasViewProps) {
  const [items, setItems] = useState<Course[]>(courses)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [bulkBusy, setBulkBusy] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    setItems(courses)
  }, [courses])

  const theme = getTrackTheme("diplomas")

  const filteredCourses = items.filter((course) => {
    const q = searchTerm.toLowerCase()
    const matchesSearch =
      (course.title || "").toLowerCase().includes(q) ||
      (course.description || "").toLowerCase().includes(q) ||
      (course.lecturers?.name || "").toLowerCase().includes(q)
    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "published" && course.is_published) ||
      (filterStatus === "draft" && !course.is_published)
    return matchesSearch && matchesStatus
  })

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const handleTogglePublish = async (course: Course) => {
    const nextVal = !course.is_published
    try {
      await toggleDocumentField(COLLECTIONS.SPECIAL_DIPLOMAS, course.id, "is_published", nextVal)
      setItems((prev) => prev.map((c) => (c.id === course.id ? { ...c, is_published: nextVal } : c)))
      toast.success(nextVal ? "تم نشر الدبلومة" : "تم تحويل الدبلومة لمسودة")
    } catch (err) {
      console.error(err)
      toast.error("تعذر تغيير حالة النشر")
    }
  }

  const handleBulkPublish = async (publish: boolean) => {
    setBulkBusy(true)
    try {
      await Promise.all(selectedIds.map((id) => toggleDocumentField(COLLECTIONS.SPECIAL_DIPLOMAS, id, "is_published", publish)))
      setItems((prev) => prev.map((c) => (selectedIds.includes(c.id) ? { ...c, is_published: publish } : c)))
      toast.success(publish ? `تم نشر ${selectedIds.length} دبلومات` : `تم تحويل ${selectedIds.length} دبلومات لمسودة`)
      setSelectedIds([])
    } catch (err) {
      console.error(err)
      toast.error("حدث خطأ أثناء التحديث الجماعي")
    } finally {
      setBulkBusy(false)
    }
  }

  const handleBulkDelete = async () => {
    setBulkBusy(true)
    try {
      await Promise.all(
        selectedIds.map((id) =>
          deleteParentWithChildren(COLLECTIONS.SPECIAL_DIPLOMAS, id, COLLECTIONS.SPECIAL_DIPLOMA_LECTURES, "diploma_id")
        )
      )
      setItems((prev) => prev.filter((c) => !selectedIds.includes(c.id)))
      toast.success(`تم حذف ${selectedIds.length} دبلومات ومحاضراتها`)
      setSelectedIds([])
    } catch (err) {
      console.error(err)
      toast.error("حدث خطأ أثناء الحذف الجماعي")
    } finally {
      setBulkBusy(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteParentWithChildren(
        COLLECTIONS.SPECIAL_DIPLOMAS,
        deleteTarget.id,
        COLLECTIONS.SPECIAL_DIPLOMA_LECTURES,
        "diploma_id"
      )
      setItems((prev) => prev.filter((c) => c.id !== deleteTarget.id))
      toast.success(`تم حذف الدبلومة "${deleteTarget.title}" وجميع محاضراتها`)
      onDeleted?.(deleteTarget.id)
      setDeleteTarget(null)
    } catch (error) {
      console.error("Error deleting diploma:", error)
      toast.error("حدث خطأ أثناء حذف الدبلومة")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <TrackBannerHeader
        trackSlug="diplomas"
        title="الدبلومات الخاصة"
        subtitle="إدارة البرامج المتخصصة ومحاضرات الدبلومات"
        actions={
          <Link href="/dashboard/diplomas/add">
            <Button className="bg-white text-slate-900 hover:bg-white/90">
              <Plus className="h-4 w-4 ml-1" />
              إضافة دبلومة جديدة
            </Button>
          </Link>
        }
      />

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="ابحث في الدبلومات..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pr-10 rounded-2xl bg-card"
          />
        </div>

        <TelegramFolderTabs
          layoutId="diplomas-status-tabs"
          value={filterStatus}
          onChange={setFilterStatus}
          items={[
            { value: "all", label: "الكل", count: items.length },
            { value: "published", label: "منشور", count: items.filter((c) => c.is_published).length },
            { value: "draft", label: "مسودة", count: items.filter((c) => !c.is_published).length },
          ]}
        />
      </div>

      <BulkActionsBar
        selectedCount={selectedIds.length}
        busy={bulkBusy}
        onClear={() => setSelectedIds([])}
        onPublishSelected={() => handleBulkPublish(true)}
        onUnpublishSelected={() => handleBulkPublish(false)}
        onDeleteSelected={handleBulkDelete}
      />

      {filteredCourses.length === 0 ? (
        <div className="ios-card p-12 text-center space-y-4">
          <BookOpen className="h-12 w-12 text-muted-foreground mx-auto" />
          <div className="space-y-1">
            <h3 className="text-lg font-semibold">لا توجد دبلومات</h3>
            <p className="text-sm text-muted-foreground">لم يتم العثور على دبلومات تطابق معايير البحث</p>
          </div>
          <Link href="/dashboard/diplomas/add">
            <Button size="sm">
              <Plus className="h-4 w-4 ml-1" />
              إضافة دبلومة
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCourses.map((course, idx) => {
            const isSelected = selectedIds.includes(course.id)
            return (
              <AppleCardMotion
                key={course.id}
                index={idx}
                className={`ios-card overflow-hidden flex flex-col justify-between ${isSelected ? "ring-2 ring-primary" : ""}`}
              >
                <div className="h-1.5 w-full" style={{ backgroundColor: theme.color }} />
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleSelect(course.id)}
                        aria-label={`تحديد ${course.title}`}
                        className={`mt-1 size-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          isSelected ? "bg-primary border-primary text-white" : "border-input bg-card"
                        }`}
                      >
                        {isSelected && <Check className="h-3.5 w-3.5" />}
                      </button>
                      <h3 className="text-lg font-bold line-clamp-2 flex-1">{course.title}</h3>
                      <Badge variant={course.is_published ? "default" : "secondary"}>
                        {course.is_published ? "منشور" : "مسودة"}
                      </Badge>
                    </div>

                    {course.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">{course.description}</p>
                    )}

                    {course.lecturers?.name && (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Users className="h-3.5 w-3.5" />
                        <span>{course.lecturers.name}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-border gap-2">
                    <div className="flex items-center gap-1.5">
                      <Link href={`/dashboard/diplomas/detail?id=${course.id}`}>
                        <Button variant="default" size="sm">
                          <Eye className="h-4 w-4 ml-1" />
                          المحاضرات
                        </Button>
                      </Link>
                      <Link href={`/dashboard/diplomas/edit?id=${course.id}`}>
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
                        onClick={() => handleTogglePublish(course)}
                        title={course.is_published ? "إلغاء النشر" : "نشر"}
                      >
                        {course.is_published ? <EyeOff className="h-4 w-4" /> : <Globe className="h-4 w-4 text-primary" />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteTarget(course)}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </AppleCardMotion>
            )
          })}
        </div>
      )}

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="حذف الدبلومة"
        description={`هل أنت متأكد من حذف الدبلومة "${deleteTarget?.title}"؟ سيتم حذف جميع المحاضرات التابعة لها نهائياً.`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
