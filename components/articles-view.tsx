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
import { Plus, Search, FileText, User, Star, Edit, Trash2, Eye, Globe, EyeOff, Check } from "lucide-react"
import { COLLECTIONS, deleteDocument, toggleDocumentField } from "@/lib/firebase/db"
import { getTrackTheme } from "@/lib/tracks-theme"
import { toast } from "sonner"

interface Article {
  id: string
  title: string
  content: string
  excerpt: string
  category: string
  tags: string[]
  is_featured: boolean
  is_published: boolean
  created_at: string
  lecturers?: { name: string } | null
  author?: string
  article_type: string
  file_url: string
}

interface ArticlesViewProps {
  articles: Article[]
  lecturers?: { id: string; name: string }[]
  tracks?: { id: string; name: string; color: string }[]
  selectedCategory?: string
  selectedAuthor?: string
  selectedTrack?: string
  selectedType?: string
  onDeleted?: (id: string) => void
}

export default function ArticlesView({
  articles,
  selectedType,
  onDeleted,
}: ArticlesViewProps) {
  const [items, setItems] = useState<Article[]>(articles)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState(selectedType || "all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [bulkBusy, setBulkBusy] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Article | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    setItems(articles)
  }, [articles])

  const theme = getTrackTheme("mortajez")

  const filteredArticles = items.filter((article) => {
    const q = searchTerm.toLowerCase()
    const matchesSearch =
      (article.title || "").toLowerCase().includes(q) ||
      (article.content || "").toLowerCase().includes(q) ||
      (article.tags || []).some((t) => t.toLowerCase().includes(q))
    const matchesType = filterType === "all" || article.article_type === filterType
    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "published" && article.is_published) ||
      (filterStatus === "draft" && !article.is_published) ||
      (filterStatus === "featured" && article.is_featured)
    return matchesSearch && matchesType && matchesStatus
  })

  const getCol = (type: string) =>
    type === "transcript" ? COLLECTIONS.MORTAJEZ_TRANSCRIPTS : COLLECTIONS.MORTAJEZ_ARTICLES

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const handleToggleField = async (article: Article, field: "is_published" | "is_featured") => {
    const nextVal = !article[field]
    try {
      await toggleDocumentField(getCol(article.article_type), article.id, field, nextVal)
      setItems((prev) => prev.map((a) => (a.id === article.id ? { ...a, [field]: nextVal } : a)))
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
      const targets = items.filter((a) => selectedIds.includes(a.id))
      await Promise.all(targets.map((a) => toggleDocumentField(getCol(a.article_type), a.id, "is_published", publish)))
      setItems((prev) => prev.map((a) => (selectedIds.includes(a.id) ? { ...a, is_published: publish } : a)))
      toast.success(publish ? `تم نشر ${targets.length} مواد` : `تم تحويل ${targets.length} مواد لمسودة`)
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
      const targets = items.filter((a) => selectedIds.includes(a.id))
      await Promise.all(targets.map((a) => deleteDocument(getCol(a.article_type), a.id)))
      setItems((prev) => prev.filter((a) => !selectedIds.includes(a.id)))
      toast.success(`تم حذف ${targets.length} مواد`)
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
      await deleteDocument(getCol(deleteTarget.article_type), deleteTarget.id)
      setItems((prev) => prev.filter((a) => a.id !== deleteTarget.id))
      toast.success(`تم حذف "${deleteTarget.title}"`)
      onDeleted?.(deleteTarget.id)
      setDeleteTarget(null)
    } catch (error) {
      console.error("Error deleting article:", error)
      toast.error("حدث خطأ أثناء الحذف")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <TrackBannerHeader
        trackSlug="mortajez"
        title="مجلة المرتجز"
        subtitle="إدارة المقالات والأبحاث والتفريغات (PDF/نص)"
        actions={
          <>
            <Link href="/dashboard/mortajez/add">
              <Button className="bg-white text-slate-900 hover:bg-white/90">
                <Plus className="h-4 w-4 ml-1" />
                إضافة مقال
              </Button>
            </Link>
            <Link href="/dashboard/mortajez/add?type=transcript">
              <Button variant="outline" className="bg-white/15 text-white border-white/25 hover:bg-white/25">
                <Plus className="h-4 w-4 ml-1" />
                إضافة تفريغ
              </Button>
            </Link>
          </>
        }
      />

      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="البحث في المقالات والتفريغات..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pr-10 rounded-2xl bg-card"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <TelegramFolderTabs
            layoutId="mortajez-type-tabs"
            value={filterType}
            onChange={setFilterType}
            items={[
              { value: "all", label: "الكل", count: items.length },
              { value: "article", label: "مقالات", count: items.filter((a) => a.article_type === "article").length },
              { value: "transcript", label: "تفريغات", count: items.filter((a) => a.article_type === "transcript").length },
            ]}
          />
          <TelegramFolderTabs
            layoutId="mortajez-status-tabs"
            value={filterStatus}
            onChange={setFilterStatus}
            items={[
              { value: "all", label: "كل الحالات" },
              { value: "published", label: "منشور" },
              { value: "draft", label: "مسودة" },
              { value: "featured", label: "مميز" },
            ]}
          />
        </div>
      </div>

      <BulkActionsBar
        selectedCount={selectedIds.length}
        busy={bulkBusy}
        onClear={() => setSelectedIds([])}
        onPublishSelected={() => handleBulkPublish(true)}
        onUnpublishSelected={() => handleBulkPublish(false)}
        onDeleteSelected={handleBulkDelete}
      />

      {filteredArticles.length === 0 ? (
        <div className="ios-card p-12 text-center space-y-4">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto" />
          <div className="space-y-1">
            <h3 className="text-lg font-semibold">لا توجد مقالات أو تفريغات</h3>
            <p className="text-sm text-muted-foreground">لم يتم العثور على مواد تطابق معايير البحث</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredArticles.map((article, idx) => {
            const isSelected = selectedIds.includes(article.id)
            return (
              <AppleCardMotion
                key={article.id}
                index={idx}
                className={`ios-card overflow-hidden flex flex-col justify-between ${isSelected ? "ring-2 ring-primary" : ""}`}
              >
                <div className="h-1.5 w-full" style={{ backgroundColor: theme.color }} />
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleSelect(article.id)}
                        aria-label={`تحديد ${article.title}`}
                        className={`mt-1 size-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          isSelected ? "bg-primary border-primary text-white" : "border-input bg-card"
                        }`}
                      >
                        {isSelected && <Check className="h-3.5 w-3.5" />}
                      </button>
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <Badge variant="outline">
                            {article.article_type === "transcript" ? "تفريغ" : "مقال"}
                          </Badge>
                          <Badge variant={article.is_published ? "default" : "secondary"}>
                            {article.is_published ? "منشور" : "مسودة"}
                          </Badge>
                        </div>
                        <h3 className="text-lg font-bold line-clamp-2">{article.title}</h3>
                      </div>
                    </div>

                    {(article.excerpt || article.content) && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {article.excerpt || article.content}
                      </p>
                    )}

                    {article.lecturers?.name && (
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <User className="h-3.5 w-3.5" />
                        <span>{article.lecturers.name}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-border gap-2">
                    <div className="flex items-center gap-1.5">
                      <Link href={`/dashboard/mortajez/detail?id=${article.id}&type=${article.article_type}`}>
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4 ml-1" />
                          عرض
                        </Button>
                      </Link>
                      <Link href={`/dashboard/mortajez/edit?id=${article.id}&type=${article.article_type}`}>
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
                        onClick={() => handleToggleField(article, "is_featured")}
                        title="تمييز"
                      >
                        <Star className={`h-4 w-4 ${article.is_featured ? "fill-amber-400 text-amber-400" : ""}`} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleToggleField(article, "is_published")}
                        title={article.is_published ? "إلغاء النشر" : "نشر"}
                      >
                        {article.is_published ? <EyeOff className="h-4 w-4" /> : <Globe className="h-4 w-4 text-primary" />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteTarget(article)}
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
        title="تأكيد الحذف"
        description={`هل أنت متأكد من حذف "${deleteTarget?.title}"؟`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
