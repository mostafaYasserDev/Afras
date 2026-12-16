"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { TelegramFolderTabs } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog"
import { AppleCardMotion } from "@/components/ui/motion"
import { MediaViewer } from "@/components/media-viewer"
import { Plus, Search, FileText, ImageIcon, Video, Music, Edit, Trash2, Eye, Copy, Check } from "lucide-react"
import { COLLECTIONS, deleteDocument } from "@/lib/firebase/db"
import { toast } from "sonner"

interface MediaItem {
  id: string
  title: string
  description: string
  file_type?: string
  media_type?: string
  file_url?: string
  external_url?: string
  thumbnail_url?: string | null
  tags: string[]
  created_at: string
}

interface MediaLibraryViewProps {
  mediaItems: MediaItem[]
  selectedType?: string
  onDeleted?: (id: string) => void
}

export default function MediaLibraryView({ mediaItems, selectedType, onDeleted }: MediaLibraryViewProps) {
  const [items, setItems] = useState<MediaItem[]>(mediaItems)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState(selectedType || "all")
  const [deleteTarget, setDeleteTarget] = useState<MediaItem | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [previewItem, setPreviewItem] = useState<MediaItem | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  useEffect(() => {
    setItems(mediaItems)
  }, [mediaItems])

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      (item.title || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.tags || []).some((tag) => (tag || "").toLowerCase().includes(searchTerm.toLowerCase()))

    const itemType = item.file_type || item.media_type || "document"
    const matchesType = filterType === "all" || itemType === filterType
    return matchesSearch && matchesType
  })

  const getMediaIcon = (type: string) => {
    switch (type) {
      case "video":
        return Video
      case "audio":
        return Music
      case "image":
        return ImageIcon
      default:
        return FileText
    }
  }

  const getMediaTypeLabel = (type: string) => {
    switch (type) {
      case "video":
        return "فيديو"
      case "audio":
        return "صوتي"
      case "image":
        return "صورة"
      case "document":
        return "مستند"
      default:
        return type
    }
  }

  const handleCopyUrl = (item: MediaItem) => {
    const url = item.file_url || item.external_url
    if (!url) {
      toast.error("لا يوجد رابط لهذا الملف")
      return
    }
    navigator.clipboard.writeText(url)
    setCopiedId(item.id)
    toast.success("تم نسخ رابط الملف")
    setTimeout(() => setCopiedId(null), 1800)
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteDocument(COLLECTIONS.MEDIA_LIBRARY, deleteTarget.id)
      setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id))
      toast.success(`تم حذف "${deleteTarget.title}"`)
      onDeleted?.(deleteTarget.id)
      setDeleteTarget(null)
    } catch (error) {
      console.error("Error deleting media item:", error)
      toast.error("حدث خطأ أثناء حذف الملف")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">المكتبة الإعلامية</h1>
          <p className="text-muted-foreground mt-1">إدارة ومعاينة ونسخ روابط الملفات الإعلامية والوسائط</p>
        </div>
        <Link href="/dashboard/media/add">
          <Button>
            <Plus className="h-4 w-4 ml-1" />
            إضافة ملف إعلامي
          </Button>
        </Link>
      </div>

      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="ابحث بالعنوان أو العلامات..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pr-10 rounded-2xl bg-card"
          />
        </div>

        <TelegramFolderTabs
          layoutId="media-type-tabs"
          value={filterType}
          onChange={setFilterType}
          items={[
            { value: "all", label: "الكل", count: items.length },
            { value: "video", label: "فيديو" },
            { value: "audio", label: "صوتي" },
            { value: "image", label: "صور" },
            { value: "document", label: "مستندات" },
          ]}
        />
      </div>

      {filteredItems.length === 0 ? (
        <div className="ios-card p-12 text-center space-y-4">
          <ImageIcon className="h-12 w-12 text-muted-foreground mx-auto" />
          <div className="space-y-1">
            <h3 className="text-lg font-semibold">لا توجد ملفات إعلامية</h3>
            <p className="text-sm text-muted-foreground">لم يتم العثور على ملفات تطابق معايير البحث</p>
          </div>
          <Link href="/dashboard/media/add">
            <Button size="sm">
              <Plus className="h-4 w-4 ml-1" />
              إضافة ملف
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((item, idx) => {
            const itemType = item.file_type || item.media_type || "document"
            const MediaIcon = getMediaIcon(itemType)
            return (
              <AppleCardMotion key={item.id} index={idx} className="ios-card p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <Badge variant="secondary" className="gap-1">
                        <MediaIcon className="h-3.5 w-3.5 text-primary" />
                        {getMediaTypeLabel(itemType)}
                      </Badge>
                      <h3 className="text-lg font-bold line-clamp-2">{item.title}</h3>
                      {item.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
                      )}
                    </div>
                    <div className="w-20 h-14 rounded-xl bg-secondary flex items-center justify-center overflow-hidden shrink-0">
                      {item.thumbnail_url ? (
                        <img src={item.thumbnail_url} alt={item.title} className="w-full h-full object-cover" />
                      ) : (
                        <MediaIcon className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                  </div>

                  {item.tags && item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {item.tags.slice(0, 4).map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border gap-2">
                  <div className="flex items-center gap-1.5">
                    <Button variant="outline" size="sm" onClick={() => setPreviewItem(item)}>
                      <Eye className="h-4 w-4 ml-1" />
                      معاينة
                    </Button>
                    <Link href={`/dashboard/media/edit?id=${item.id}`}>
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4 ml-1" />
                        تعديل
                      </Button>
                    </Link>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" onClick={() => handleCopyUrl(item)} title="نسخ الرابط">
                      {copiedId === item.id ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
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
              </AppleCardMotion>
            )
          })}
        </div>
      )}

      {/* In-Place Preview Dialog */}
      <Dialog open={Boolean(previewItem)} onOpenChange={(open) => !open && setPreviewItem(null)}>
        <DialogContent className="max-w-3xl">
          {previewItem && (
            <>
              <DialogHeader>
                <DialogTitle>{previewItem.title}</DialogTitle>
              </DialogHeader>
              <MediaViewer
                title={previewItem.title}
                videoUrl={(previewItem.file_type || previewItem.media_type) === "video" ? previewItem.file_url || previewItem.external_url : null}
                audioUrl={(previewItem.file_type || previewItem.media_type) === "audio" ? previewItem.file_url || previewItem.external_url : null}
                documentUrl={
                  (previewItem.file_type || previewItem.media_type) === "document" ||
                  (previewItem.file_type || previewItem.media_type) === "image"
                    ? previewItem.file_url || previewItem.external_url
                    : null
                }
              />
            </>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="حذف الملف الإعلامي"
        description={`هل أنت متأكد من حذف "${deleteTarget?.title}"؟`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
