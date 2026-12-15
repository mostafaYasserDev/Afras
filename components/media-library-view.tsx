"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, FileText, ImageIcon, Video, Music, Edit, Trash2 } from "lucide-react"
import Link from "next/link"
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog"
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
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState(selectedType || "all")
  const [deleteTarget, setDeleteTarget] = useState<MediaItem | null>(null)
  const [deleting, setDeleting] = useState(false)

  const filteredItems = mediaItems.filter((item) => {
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
      case "document":
        return FileText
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

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteDocument(COLLECTIONS.MEDIA_LIBRARY, deleteTarget.id)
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
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold text-foreground">المكتبة الإعلامية</h1>
          <p className="text-lg text-muted-foreground mt-1">إدارة الملفات الإعلامية والوسائط</p>
        </div>
        <Link href="/dashboard/media/add">
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Plus className="h-4 w-4 ml-2" />
            إضافة ملف جديد
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="ابحث بالعنوان أو العلامات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 text-base"
            />
          </div>
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-full sm:w-[180px] text-base">
            <SelectValue placeholder="النوع" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع الأنواع</SelectItem>
            <SelectItem value="video">فيديو</SelectItem>
            <SelectItem value="audio">صوتي</SelectItem>
            <SelectItem value="image">صورة</SelectItem>
            <SelectItem value="document">مستند</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Media Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {filteredItems.map((item) => {
          const itemType = item.file_type || item.media_type || "document"
          const MediaIcon = getMediaIcon(itemType)
          return (
            <Card key={item.id} className="hover:shadow-lg transition-shadow min-h-[220px]">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <MediaIcon className="h-5 w-5 text-muted-foreground" />
                      <Badge variant="outline">{getMediaTypeLabel(itemType)}</Badge>
                    </div>
                    <CardTitle className="text-lg text-foreground line-clamp-2">{item.title}</CardTitle>
                    {item.description && (
                      <CardDescription className="line-clamp-2 mt-1">{item.description}</CardDescription>
                    )}
                  </div>
                  {/* Thumbnail (optional) */}
                  <div className="w-24 h-16 rounded bg-secondary flex items-center justify-center overflow-hidden ml-3">
                    {item.thumbnail_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.thumbnail_url} alt={item.title} className="w-full h-full object-cover" />
                    ) : (
                      <MediaIcon className="h-6 w-6 text-muted-foreground" />
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {/* Tags */}
                {item.tags && item.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {item.tags.slice(0, 4).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {item.tags.length > 4 && (
                      <Badge variant="outline" className="text-xs">+{item.tags.length - 4}</Badge>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="flex gap-2">
                    <Link href={`/dashboard/media/edit?id=${item.id}`}>
                      <Button variant="outline" size="sm" className="px-3">
                        <Edit className="h-4 w-4 ml-2" /> تعديل
                      </Button>
                    </Link>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(item)} className="text-red-600 hover:text-red-700">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-12">
          <ImageIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">لا توجد ملفات إعلامية</h3>
          <p className="text-muted-foreground">لم يتم العثور على ملفات تطابق معايير البحث</p>
        </div>
      )}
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
