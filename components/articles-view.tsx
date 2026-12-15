"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, FileText, User, Calendar, Star, Edit, Trash2, Eye } from "lucide-react"
import Link from "next/link"
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog"
import { COLLECTIONS, deleteDocument } from "@/lib/firebase/db"
import { toast } from "sonner"

interface Article {
  id: string
  title: string
  content: string
  excerpt: string
  category: string
  tags: string[]
  reading_time_minutes?: number
  is_featured: boolean
  is_published: boolean
  published_at?: string
  created_at: string
  lecturers?: { name: string } | null
  author?: string
  learning_tracks: { name: string; color: string } | null
  article_type: string
  file_url: string
  file_type: string
  file_size_mb: number
}

interface Lecturer {
  id: string
  name: string
}

interface Track {
  id: string
  name: string
  color: string
}

interface ArticlesViewProps {
  articles: Article[]
  lecturers: Lecturer[]
  tracks: Track[]
  selectedCategory?: string
  selectedAuthor?: string
  selectedTrack?: string
  selectedType?: string
  onDeleted?: (id: string) => void
}

export default function ArticlesView({ articles, lecturers, tracks, selectedCategory, selectedAuthor, selectedTrack, selectedType, onDeleted }: ArticlesViewProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterCategory, setFilterCategory] = useState(selectedCategory || "all")
  const [filterAuthor, setFilterAuthor] = useState(selectedAuthor || "all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterTrack, setFilterTrack] = useState(selectedTrack || "mortajez")
  const [filterType, setFilterType] = useState(selectedType || "all")
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; type: string; title: string } | null>(null)
  const [deleting, setDeleting] = useState(false)

  const filteredArticles = articles.filter((article) => {
    const matchesSearch =
      article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesCategory = filterCategory === "all" || article.category === filterCategory
    const matchesAuthor =
      filterAuthor === "all" || (article.author || "").toLowerCase() === (lecturers.find((l) => l.id === filterAuthor)?.name || '').toLowerCase()
    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "published" && article.is_published) ||
      (filterStatus === "draft" && !article.is_published) ||
      (filterStatus === "featured" && article.is_featured)
    
    // عرض مقالات مجلة المرتجز فقط
    const matchesTrack = article.learning_tracks?.name === "مجلة المرتجز"
    
    const matchesType = filterType === "all" || article.article_type === filterType

    return matchesSearch && matchesCategory && matchesAuthor && matchesStatus && matchesTrack && matchesType
  })

  // Get unique categories
  const categories = Array.from(new Set(articles.map((article) => article.category).filter(Boolean)))

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const col = deleteTarget.type === "transcript" ? COLLECTIONS.MORTAJEZ_TRANSCRIPTS : COLLECTIONS.MORTAJEZ_ARTICLES
      await deleteDocument(col, deleteTarget.id)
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

  const formatDate = (dateString: string) => {
    try {
      const df = new Intl.DateTimeFormat("ar-EG-u-ca-gregory-nu-latn", {
        timeZone: "UTC",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
      return df.format(new Date(dateString))
    } catch {
      const d = new Date(dateString)
      return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold text-foreground">
            مجلة المرتجز
          </h1>
          <p className="text-lg text-gray-600 mt-1">
            إدارة المقالات والتفريغات (PDF/صور)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard/mortajez/add">
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Plus className="h-4 w-4 ml-1" />
              إضافة مقال
            </Button>
          </Link>
          <Link href="/dashboard/mortajez/add?type=transcript">
            <Button variant="outline">
              <Plus className="h-4 w-4 ml-1" />
              إضافة تفريغ
            </Button>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="البحث في مجلة المرتجز..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 text-base"
            />
          </div>
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-full sm:w-[150px] text-base">
            <SelectValue placeholder="النوع" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع الأنواع</SelectItem>
            <SelectItem value="article">مقالات</SelectItem>
            <SelectItem value="transcript">تفريغات</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-full sm:w-[180px] text-base">
            <SelectValue placeholder="الفئة" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع الفئات</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterAuthor} onValueChange={setFilterAuthor}>
          <SelectTrigger className="w-full sm:w-[180px] text-base">
            <SelectValue placeholder="الكاتب" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع الكتاب</SelectItem>
            {lecturers.map((lecturer) => (
              <SelectItem key={lecturer.id} value={lecturer.id}>
                {lecturer.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-full sm:w-[150px] text-base">
            <SelectValue placeholder="الحالة" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع الحالات</SelectItem>
            <SelectItem value="published">منشور</SelectItem>
            <SelectItem value="draft">مسودة</SelectItem>
            <SelectItem value="featured">مميز</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Articles Grid - two per row on lg */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
        {filteredArticles.map((article) => (
          <Card key={article.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg text-foreground line-clamp-2">{article.title}</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    {article.article_type === "transcript" ? "تفريغ" : "مقال"}
                  </Badge>
                  {article.is_featured && (
                    <Badge className="bg-yellow-100 text-yellow-800">
                      <Star className="h-3 w-3 ml-1" />
                      مميز
                    </Badge>
                  )}
                  <Badge variant={article.is_published ? "default" : "secondary"}>
                    {article.is_published ? "منشور" : "مسودة"}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 line-clamp-3 mb-4">{article.excerpt}</p>

              {/* Article Meta */}
              <div className="space-y-2 mb-4">
                {article.lecturers && (
                  <div className="flex items-center text-sm text-gray-500">
                    <User className="h-4 w-4 ml-2" />
                    <span>{article.lecturers.name}</span>
                  </div>
                )}
                <div className="flex items-center text-sm text-gray-500">
                  <Calendar className="h-4 w-4 ml-2" />
                  <span>{formatDate(article.created_at)}</span>
                </div>
                {article.article_type !== "article" ? (
                  article.file_url && (
                    <div className="flex items-center text-sm text-gray-500">
                      <FileText className="h-4 w-4 ml-2" />
                      <span>
                        {article.file_type?.toUpperCase()} - {article.file_size_mb} ميجابايت
                      </span>
                    </div>
                  )
                ) : null}
              </div>

              {/* Tags */}
              {article.tags && article.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {article.tags.slice(0, 3).map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {article.tags.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{article.tags.length - 3}
                    </Badge>
                  )}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-between">
                <Link href={`/dashboard/mortajez/detail?id=${article.id}&type=${article.article_type}`}>
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 ml-2" />
                    عرض التفاصيل
                  </Button>
                </Link>
                <div className="flex gap-2">
                  <Link href={`/dashboard/mortajez/edit?id=${article.id}&type=${article.article_type}`}>
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteTarget({ id: article.id, type: article.article_type, title: article.title })}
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

      {filteredArticles.length === 0 && (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            لا توجد محتويات في مجلة المرتجز
          </h3>
          <p className="text-gray-500">
            لم يتم العثور على مقالات أو تفريغات تطابق معايير البحث
          </p>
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
