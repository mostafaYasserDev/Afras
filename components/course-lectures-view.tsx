"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, BookOpen, Clock, Eye, Edit, Trash2, ArrowRight, Play, Headphones } from "lucide-react"
import Link from "next/link"
import { COLLECTIONS, deleteDocument } from "@/lib/firebase/db"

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
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")

  const filteredLectures = lectures.filter((lecture) => {
    const matchesSearch = lecture.title.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "published" && lecture.is_published) ||
      (filterStatus === "draft" && !lecture.is_published)

    return matchesSearch && matchesStatus
  })

  const handleDelete = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذه المحاضرة؟")) return

    try {
      await deleteDocument(COLLECTIONS.ZAD_LECTURES, id)
      if (onDeleted) {
        onDeleted(id)
      } else {
        window.location.reload()
      }
    } catch (error) {
      console.error("Error deleting lecture:", error)
      alert("حدث خطأ أثناء حذف المحاضرة")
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
          <h1 className="text-4xl font-bold text-[#111812]" style={{ fontFamily: 'Zain, sans-serif' }}>
            محاضرات الدورة
          </h1>
          <p className="text-lg text-gray-600 mt-1" style={{ fontFamily: 'Zain, sans-serif' }}>
            {course.title}
          </p>
        </div>
        <div className="flex space-x-2 space-x-reverse">
          <Link href={`/dashboard/zad-alrakb/edit?id=${course.id}`}>
            <Button variant="outline" style={{ fontFamily: 'Zain, sans-serif' }}>
              <Edit className="h-4 w-4 ml-2" />
              تعديل الدورة
            </Button>
          </Link>
          <Link href={`/dashboard/zad-alrakb/lectures/add?courseId=${course.id}`}>
            <Button className="bg-[#111812] hover:bg-[#111812]/90" style={{ fontFamily: 'Zain, sans-serif' }}>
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
              <p className="text-sm text-gray-500" style={{ fontFamily: 'Zain, sans-serif' }}>عدد المحاضرات</p>
              <p className="text-base font-semibold text-[#111812]" style={{ fontFamily: 'Zain, sans-serif' }}>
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
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="البحث في محاضرات الدورة..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 text-base"
              style={{ fontFamily: 'Zain, sans-serif' }}
            />
          </div>
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-full sm:w-[150px] text-base" style={{ fontFamily: 'Zain, sans-serif' }}>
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
                  <div className="flex items-center space-x-2 space-x-reverse mb-2">
                    <Badge variant="outline" className="text-xs">
                      المحاضرة {index + 1}
                    </Badge>
                    <Badge variant={lecture.is_published ? "default" : "secondary"}>
                      {lecture.is_published ? "منشور" : "مسودة"}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-semibold text-[#111812] mb-2" style={{ fontFamily: 'Zain, sans-serif' }}>
                    {lecture.title}
                  </h3>
                  {lecture.description && (
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2" style={{ fontFamily: 'Zain, sans-serif' }}>
                      {lecture.description}
                    </p>
                  )}
                  
                  {/* Lecture Meta */}
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                    {lecture.video_url && (
                      <div className="flex items-center">
                        <Play className="h-4 w-4 ml-1" />
                        <span style={{ fontFamily: 'Zain, sans-serif' }}>فيديو</span>
                      </div>
                    )}
                    {lecture.audio_url && (
                      <div className="flex items-center">
                        <Headphones className="h-4 w-4 ml-1" />
                        <span style={{ fontFamily: 'Zain, sans-serif' }}>صوتي</span>
                      </div>
                    )}
                    {(lecture.transcript || lecture.transcript_file_url) && (
                      <div className="flex items-center">
                        <BookOpen className="h-4 w-4 ml-1" />
                        <span style={{ fontFamily: 'Zain, sans-serif' }}>{lecture.transcript_file_url ? "تفريغ ملف" : "تفريغ نصي"}</span>
                      </div>
                    )}
                    
                  </div>
                </div>
                
                {/* Actions */}
                <div className="flex items-center space-x-2 space-x-reverse">
                  <Link href={`/dashboard/zad-alrakb/lectures/edit?courseId=${course.id}&lectureId=${lecture.id}`}>
                    <Button variant="outline" size="sm" style={{ fontFamily: 'Zain, sans-serif' }}>
                      <Edit className="h-4 w-4 ml-1" />
                      تعديل
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(lecture.id)}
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
          <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2" style={{ fontFamily: 'Zain, sans-serif' }}>
            لا توجد محاضرات
          </h3>
          <p className="text-gray-500" style={{ fontFamily: 'Zain, sans-serif' }}>
            لم يتم العثور على محاضرات تطابق معايير البحث
          </p>
        </div>
      )}
    </div>
  )
}
