"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, BookOpen, Calendar, MapPin, Users, Edit, Trash2, Play, Headphones, FileText } from "lucide-react"
import Link from "next/link"
import { COLLECTIONS, deleteDocument } from "@/lib/firebase/db"

interface FatehContent {
  id: string
  title: string
  description: string
  content_type: string
  category: string
  lecturer_id: string
  meeting_date: string
  video_url: string
  audio_url: string
  document_url?: string
  location: string
  story_series_order?: number
  story_series_part?: string
  is_published: boolean
  is_featured: boolean
  created_at: string
  lecturers: { name: string } | null
}

interface Lecturer {
  id: string
  name: string
}

interface FatehContentViewProps {
  content: FatehContent[]
  lecturers: Lecturer[]
  selectedType?: string
  selectedCategory?: string
  selectedLecturer?: string
  onDeleted?: (id: string) => void
}

export default function FatehContentView({ content, lecturers, selectedType, selectedCategory, selectedLecturer, onDeleted }: FatehContentViewProps) {
  const [searchTerm, setSearchTerm] = useState("")
  // Type is fixed to meetings; no type filter
  const [filterCategory, setFilterCategory] = useState(selectedCategory || "all")
  const [filterLecturer, setFilterLecturer] = useState(selectedLecturer || "all")
  const [filterStatus, setFilterStatus] = useState("all")

  const filteredContent = content.filter((item) => {
    const matchesSearch = 
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.lecturers?.name && item.lecturers.name.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesType = true
    const matchesCategory = filterCategory === "all" || item.category === filterCategory
    const matchesLecturer = filterLecturer === "all" || item.lecturer_id === filterLecturer
    const matchesStatus = filterStatus === "all" || 
      (filterStatus === "published" && item.is_published) ||
      (filterStatus === "draft" && !item.is_published) ||
      (filterStatus === "featured" && item.is_featured)

    return matchesSearch && matchesType && matchesCategory && matchesLecturer && matchesStatus
  })

  // Get unique categories
  const categories = Array.from(new Set(content.map((item) => item.category).filter(Boolean)))

  const handleDelete = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا المحتوى؟")) return

    try {
      await deleteDocument(COLLECTIONS.FATEH_CONTENT, id)
      if (onDeleted) {
        onDeleted(id)
      } else {
        window.location.reload()
      }
    } catch (error) {
      console.error("Error deleting content:", error)
      alert("حدث خطأ أثناء حذف المحتوى")
    }
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return "غير محدد"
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

  // removed duration usage per requirements

  const getContentTypeIcon = (_type?: string) => <BookOpen className="h-4 w-4" />

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold text-[#111812]" style={{ fontFamily: 'Zain, sans-serif' }}>
            مسار فاتح
          </h1>
          <p className="text-lg text-gray-600 mt-1" style={{ fontFamily: 'Zain, sans-serif' }}>
            إدارة اللقاءات والسلاسل القصصية مع التصنيفات
          </p>
        </div>
        <Link href="/dashboard/fateh/add">
          <Button className="bg-[#111812] hover:bg-[#111812]/90" style={{ fontFamily: 'Zain, sans-serif' }}>
            <Plus className="h-4 w-4 ml-2" />
            إضافة محتوى جديد
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="البحث في محتوى فاتح..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 text-base"
              style={{ fontFamily: 'Zain, sans-serif' }}
            />
          </div>
        </div>
        {/* Removed type filter; content is meetings only */}
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-full sm:w-[150px] text-base" style={{ fontFamily: 'Zain, sans-serif' }}>
            <SelectValue placeholder="التصنيف" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع التصنيفات</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterLecturer} onValueChange={setFilterLecturer}>
          <SelectTrigger className="w-full sm:w-[150px] text-base" style={{ fontFamily: 'Zain, sans-serif' }}>
            <SelectValue placeholder="المحاضر" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع المحاضرين</SelectItem>
            {lecturers.map((lecturer) => (
              <SelectItem key={lecturer.id} value={lecturer.id}>
                {lecturer.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-full sm:w-[150px] text-base" style={{ fontFamily: 'Zain, sans-serif' }}>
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

      {/* Content Grid - two per row on lg */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
        {filteredContent.map((item) => (
          <Card key={item.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg text-[#111812] line-clamp-2" style={{ fontFamily: 'Zain, sans-serif' }}>
                    {item.title}
                  </CardTitle>
                </div>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <Badge variant="outline" className="text-xs">لقاء</Badge>
                  {item.is_featured && (
                    <Badge className="bg-yellow-100 text-yellow-800">
                      مميز
                    </Badge>
                  )}
                  <Badge variant={item.is_published ? "default" : "secondary"}>
                    {item.is_published ? "منشور" : "مسودة"}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 line-clamp-3 mb-4" style={{ fontFamily: 'Zain, sans-serif' }}>
                {item.description}
              </p>

              {/* Content Meta */}
              <div className="space-y-2 mb-4">
                <div className="flex items-center text-sm text-gray-500">
                  {getContentTypeIcon(item.content_type)}
                  <span className="ml-2" style={{ fontFamily: 'Zain, sans-serif' }}>
                    {item.category}
                  </span>
                </div>
                
                {item.lecturers?.name && (
                  <div className="flex items-center text-sm text-gray-500">
                    <Users className="h-4 w-4 ml-2" />
                    <span style={{ fontFamily: 'Zain, sans-serif' }}>{item.lecturers.name}</span>
                  </div>
                )}

                {item.meeting_date && (
                  <div className="flex items-center text-sm text-gray-500">
                    <Calendar className="h-4 w-4 ml-2" />
                    <span style={{ fontFamily: 'Zain, sans-serif' }}>{formatDate(item.meeting_date)}</span>
                  </div>
                )}

                {item.location && (
                  <div className="flex items-center text-sm text-gray-500">
                    <MapPin className="h-4 w-4 ml-2" />
                    <span style={{ fontFamily: 'Zain, sans-serif' }}>{item.location}</span>
                  </div>
                )}

                {/* Series hint via category only */}

                {/* Media indicators */}
                <div className="flex items-center space-x-2 space-x-reverse text-sm text-gray-500">
                  {item.video_url && (
                    <div className="flex items-center">
                      <Play className="h-4 w-4 ml-1" />
                      <span style={{ fontFamily: 'Zain, sans-serif' }}>فيديو</span>
                    </div>
                  )}
                  {item.audio_url && (
                    <div className="flex items-center">
                      <Headphones className="h-4 w-4 ml-1" />
                      <span style={{ fontFamily: 'Zain, sans-serif' }}>صوتي</span>
                    </div>
                  )}
                  {item.document_url && (
                    <div className="flex items-center">
                      <FileText className="h-4 w-4 ml-1" />
                      <span style={{ fontFamily: 'Zain, sans-serif' }}>مستند</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between">
                <Link href={`/dashboard/fateh/detail?id=${item.id}`}>
                  <Button variant="outline" size="sm" style={{ fontFamily: 'Zain, sans-serif' }}>
                    {getContentTypeIcon()}
                    <span className="ml-2">عرض التفاصيل</span>
                  </Button>
                </Link>
                <div className="flex space-x-2 space-x-reverse">
                  <Link href={`/dashboard/fateh/edit?id=${item.id}`}>
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(item.id)}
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

      {filteredContent.length === 0 && (
        <div className="text-center py-12">
          <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2" style={{ fontFamily: 'Zain, sans-serif' }}>
            لا يوجد محتوى في مسار فاتح
          </h3>
          <p className="text-gray-500" style={{ fontFamily: 'Zain, sans-serif' }}>
            لم يتم العثور على محتوى تطابق معايير البحث
          </p>
        </div>
      )}
    </div>
  )
}
