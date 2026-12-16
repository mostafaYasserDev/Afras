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
import { Plus, Search, BookOpen, MapPin, Edit, Trash2, Eye, Globe, EyeOff, Star, Check } from "lucide-react"
import { COLLECTIONS, deleteDocument, toggleDocumentField } from "@/lib/firebase/db"
import { getTrackTheme } from "@/lib/tracks-theme"
import { toast } from "sonner"

interface FatehContent {
  id: string
  title: string
  description: string
  content_type: string
  category: string
  lecturer_id: string
  location: string
  is_published: boolean
  is_featured: boolean
  lecturers: { name: string } | null
}

interface FatehContentViewProps {
  content: FatehContent[]
  lecturers?: { id: string; name: string }[]
  selectedType?: string
  selectedCategory?: string
  selectedLecturer?: string
  onDeleted?: (id: string) => void
}

export default function FatehContentView({ content, onDeleted }: FatehContentViewProps) {
  const [items, setItems] = useState<FatehContent[]>(content)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [bulkBusy, setBulkBusy] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<FatehContent | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    setItems(content)
  }, [content])

  const theme = getTrackTheme("fateh")

  const filteredContent = items.filter((item) => {
    const q = searchTerm.toLowerCase()
    const matchesSearch =
      (item.title || "").toLowerCase().includes(q) ||
      (item.description || "").toLowerCase().includes(q) ||
      (item.lecturers?.name || "").toLowerCase().includes(q)
    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "published" && item.is_published) ||
      (filterStatus === "draft" && !item.is_published) ||
      (filterStatus === "featured" && item.is_featured)
    return matchesSearch && matchesStatus
  })

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const handleToggleField = async (item: FatehContent, field: "is_published" | "is_featured") => {
    const nextVal = !item[field]
    try {
      await toggleDocumentField(COLLECTIONS.FATEH_CONTENT, item.id, field, nextVal)
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, [field]: nextVal } : i)))
      toast.success(
        field === "is_published"
          ? nextVal
            ? "تم نشر المحتوى"
            : "تم تحويل المحتوى لمسودة"
          : nextVal
            ? "تم تمييز المحتوى"
            : "تم إلغاء التمييز"
      )
    } catch (err) {
      console.error(err)
      toast.error("تعذر تحديث الحالة")
    }
  }

  const handleBulkPublish = async (publish: boolean) => {
    setBulkBusy(true)
    try {
      await Promise.all(selectedIds.map((id) => toggleDocumentField(COLLECTIONS.FATEH_CONTENT, id, "is_published", publish)))
      setItems((prev) => prev.map((i) => (selectedIds.includes(i.id) ? { ...i, is_published: publish } : i)))
      toast.success(publish ? `تم نشر ${selectedIds.length} مواد` : `تم تحويل ${selectedIds.length} مواد لمسودة`)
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
      await Promise.all(selectedIds.map((id) => deleteDocument(COLLECTIONS.FATEH_CONTENT, id)))
      setItems((prev) => prev.filter((i) => !selectedIds.includes(i.id)))
      toast.success(`تم حذف ${selectedIds.length} مواد`)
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
      await deleteDocument(COLLECTIONS.FATEH_CONTENT, deleteTarget.id)
      setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id))
      toast.success(`تم حذف "${deleteTarget.title}"`)
      onDeleted?.(deleteTarget.id)
      setDeleteTarget(null)
    } catch (error) {
      console.error("Error deleting content:", error)
      toast.error("حدث خطأ أثناء حذف المحتوى")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <TrackBannerHeader
        trackSlug="fateh"
        title="مسار فاتح"
        subtitle="إدارة اللقاءات والسلاسل القصصية مع التصنيفات"
        actions={
          <Link href="/dashboard/fateh/add">
            <Button className="bg-white text-slate-900 hover:bg-white/90">
              <Plus className="h-4 w-4 ml-1" />
              إضافة محتوى جديد
            </Button>
          </Link>
        }
      />

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="البحث في محتوى فاتح..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pr-10 rounded-2xl bg-card"
          />
        </div>

        <TelegramFolderTabs
          layoutId="fateh-status-tabs"
          value={filterStatus}
          onChange={setFilterStatus}
          items={[
            { value: "all", label: "الكل", count: items.length },
            { value: "published", label: "منشور", count: items.filter((i) => i.is_published).length },
            { value: "draft", label: "مسودة", count: items.filter((i) => !i.is_published).length },
            { value: "featured", label: "مميز", count: items.filter((i) => i.is_featured).length },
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

      {filteredContent.length === 0 ? (
        <div className="ios-card p-12 text-center space-y-4">
          <BookOpen className="h-12 w-12 text-muted-foreground mx-auto" />
          <div className="space-y-1">
            <h3 className="text-lg font-semibold">لا يوجد محتوى في مسار فاتح</h3>
            <p className="text-sm text-muted-foreground">لم يتم العثور على محتوى يطابق معايير البحث</p>
          </div>
          <Link href="/dashboard/fateh/add">
            <Button size="sm">
              <Plus className="h-4 w-4 ml-1" />
              إضافة محتوى
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredContent.map((item, idx) => {
            const isSelected = selectedIds.includes(item.id)
            return (
              <AppleCardMotion
                key={item.id}
                index={idx}
                className={`ios-card overflow-hidden flex flex-col justify-between ${isSelected ? "ring-2 ring-primary" : ""}`}
              >
                <div className="h-1.5 w-full" style={{ backgroundColor: theme.color }} />
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleSelect(item.id)}
                        aria-label={`تحديد ${item.title}`}
                        className={`mt-1 size-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          isSelected ? "bg-primary border-primary text-white" : "border-input bg-card"
                        }`}
                      >
                        {isSelected && <Check className="h-3.5 w-3.5" />}
                      </button>
                      <h3 className="text-lg font-bold line-clamp-2 flex-1">{item.title}</h3>
                      <Badge variant={item.is_published ? "default" : "secondary"}>
                        {item.is_published ? "منشور" : "مسودة"}
                      </Badge>
                    </div>

                    {item.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
                    )}

                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                      {item.category && <Badge variant="outline">{item.category}</Badge>}
                      {item.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {item.location}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-border gap-2">
                    <div className="flex items-center gap-1.5">
                      <Link href={`/dashboard/fateh/detail?id=${item.id}`}>
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4 ml-1" />
                          عرض
                        </Button>
                      </Link>
                      <Link href={`/dashboard/fateh/edit?id=${item.id}`}>
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4 ml-1" />
                          تعديل
                        </Button>
                      </Link>
                    </div>

                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleToggleField(item, "is_featured")} title="تمييز">
                        <Star className={`h-4 w-4 ${item.is_featured ? "fill-amber-400 text-amber-400" : ""}`} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleToggleField(item, "is_published")}
                        title={item.is_published ? "إلغاء النشر" : "نشر"}
                      >
                        {item.is_published ? <EyeOff className="h-4 w-4" /> : <Globe className="h-4 w-4 text-primary" />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteTarget(item)}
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
        title="حذف المحتوى"
        description={`هل أنت متأكد من حذف "${deleteTarget?.title}"؟`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
