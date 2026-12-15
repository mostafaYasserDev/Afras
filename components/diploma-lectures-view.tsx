"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, Edit, Trash2, Play, Headphones, BookOpen } from "lucide-react"
import Link from "next/link"
import { COLLECTIONS, deleteDocument } from "@/lib/firebase/db"

interface DiplomaLecturesViewProps {
  diploma: { id: string; title: string }
  lectures: Array<{
    id: string
    title: string
    description?: string
    video_url?: string | null
    audio_url?: string | null
    transcript?: string | null
    order_number?: number
    is_published: boolean
  }>
  onDeleted?: (id: string) => void
}

export default function DiplomaLecturesView({ diploma, lectures, onDeleted }: DiplomaLecturesViewProps) {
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
      await deleteDocument(COLLECTIONS.SPECIAL_DIPLOMA_LECTURES, id)
      if (onDeleted) {
        onDeleted(id)
      } else {
        window.location.reload()
      }
    } catch (error) {
      console.error("Error deleting diploma lecture:", error)
      alert("حدث خطأ أثناء حذف المحاضرة")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-[#111812]" style={{ fontFamily: 'Zain, sans-serif' }}>محاضرات الدبلومة</h2>
        <Link href={`/dashboard/diplomas/lectures/add?diplomaId=${diploma.id}`}>
          <Button className="bg-[#111812] hover:bg-[#111812]/90" style={{ fontFamily: 'Zain, sans-serif' }}>
            <Plus className="h-4 w-4 ml-2" />
            إضافة محاضرة
          </Button>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="ابحث بعنوان المحاضرة..."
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

      <div className="space-y-4">
        {filteredLectures.map((lecture, index) => (
          <Card key={lecture.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 space-x-reverse mb-2">
                    <Badge variant="outline" className="text-xs">المحاضرة {index + 1}</Badge>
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
                    {lecture.transcript && (
                      <div className="flex items-center">
                        <BookOpen className="h-4 w-4 ml-1" />
                        <span style={{ fontFamily: 'Zain, sans-serif' }}>تفريغ</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <Link href={`/dashboard/diplomas/lectures/edit?diplomaId=${diploma.id}&lectureId=${lecture.id}`}>
                    <Button variant="outline" size="sm" style={{ fontFamily: 'Zain, sans-serif' }}>
                      <Edit className="h-4 w-4 ml-1" /> تعديل
                    </Button>
                  </Link>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(lecture.id)} className="text-red-600 hover:text-red-700">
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
          <h3 className="text-lg font-medium text-gray-900 mb-2" style={{ fontFamily: 'Zain, sans-serif' }}>لا توجد محاضرات</h3>
          <p className="text-gray-500" style={{ fontFamily: 'Zain, sans-serif' }}>لم يتم العثور على محاضرات لهذه الدبلومة</p>
        </div>
      )}
    </div>
  )
}


