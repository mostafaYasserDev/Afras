"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, BookOpen, Clock, Users, Edit, Trash2, Play, Headphones, FileText } from "lucide-react"
import Link from "next/link"
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog"
import { COLLECTIONS, deleteParentWithChildren } from "@/lib/firebase/db"
import { toast } from "sonner"

interface Course {
  id: string
  title: string
  description: string
  duration_hours?: number
  requirements?: string
  certificate_template?: string
  is_published: boolean
  is_featured: boolean
  created_at: string
  lecturers: { name: string } | null
}

interface Lecturer {
  id: string
  name: string
}

interface DiplomasViewProps {
  courses: Course[]
  lecturers: Lecturer[]
  onDeleted?: (id: string) => void
}

export default function DiplomasView({ courses, lecturers, onDeleted }: DiplomasViewProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterLecturer, setFilterLecturer] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null)
  const [deleting, setDeleting] = useState(false)

  const filteredCourses = courses.filter((course) => {
    const matchesSearch = 
      course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (course.lecturers?.name && course.lecturers.name.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesLecturer = filterLecturer === "all" || (course as any).lecturer_id === filterLecturer
    const matchesLevel = true
    const matchesStatus = filterStatus === "all" || 
      (filterStatus === "published" && course.is_published) ||
      (filterStatus === "draft" && !course.is_published) ||
      (filterStatus === "featured" && course.is_featured)

    return matchesSearch && matchesLecturer && matchesLevel && matchesStatus
  })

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

  const getLevelLabel = (_level: string) => ""

  const getLevelColor = (_level: string) => "bg-gray-100 text-gray-800"

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold text-foreground">
            الدبلومات الخاصة
          </h1>
          <p className="text-lg text-gray-600 mt-1">
            إدارة الدبلومات المتخصصة في مجالات مختلفة
          </p>
        </div>
        <Link href="/dashboard/diplomas/add">
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Plus className="h-4 w-4 ml-2" />
            إضافة دبلومة جديدة
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="البحث في الدبلومات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 text-base"
            />
          </div>
        </div>
        <Select value={filterLecturer} onValueChange={setFilterLecturer}>
          <SelectTrigger className="w-full sm:w-[150px] text-base">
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

      {/* Courses Grid (two per row on large screens) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {filteredCourses.map((course) => (
          <Card key={course.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg text-foreground line-clamp-2">
                    {course.title}
                  </CardTitle>
                </div>
                <div className="flex items-center space-x-2 space-x-reverse">
                  {course.is_featured && (
                    <Badge className="bg-yellow-100 text-yellow-800">
                      مميز
                    </Badge>
                  )}
                  <Badge variant={course.is_published ? "default" : "secondary"}>
                    {course.is_published ? "منشور" : "مسودة"}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 line-clamp-3 mb-4">
                {course.description}
              </p>

              {/* Course Meta */}
              <div className="space-y-2 mb-4">
                {course.lecturers?.name && (
                  <div className="flex items-center text-sm text-gray-500">
                    <Users className="h-4 w-4 ml-2" />
                    <span>{course.lecturers.name}</span>
                  </div>
                )}

                {/* لا نعرض مدة للدبلومة */}

                {(course as any).requirements && (
                  <div className="flex items-center text-sm text-gray-500">
                    <span>
                      المتطلبات: {(course as any).requirements}
                    </span>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between">
                <Link href={`/dashboard/diplomas/detail?id=${course.id}`}>
                  <Button variant="outline" size="sm">
                    <BookOpen className="h-4 w-4 ml-2" />
                    عرض التفاصيل
                  </Button>
                </Link>
                <div className="flex space-x-2 space-x-reverse">
                  <Link href={`/dashboard/diplomas/edit?id=${course.id}`}>
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteTarget(course)}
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

      {filteredCourses.length === 0 && (
        <div className="text-center py-12">
          <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            لا توجد دبلومات خاصة
          </h3>
          <p className="text-gray-500">
            لم يتم العثور على دبلومات تطابق معايير البحث
          </p>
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
