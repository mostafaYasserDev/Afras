"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, BookOpen, User, Eye, Edit } from "lucide-react"
import Link from "next/link"
import { TrackLogo } from "@/components/ui/track-logo"

interface Course {
  id: string
  title: string
  description: string
  is_published: boolean
  lecturers: { name: string }[] | null
  lectures: { id: string }[]
}

interface Track {
  id: string
  name: string
  color: string
}

interface CoursesListViewProps {
  courses: Course[]
  tracks: Track[]
  selectedTrack?: string
}

export default function CoursesListView({ courses, tracks, selectedTrack }: CoursesListViewProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterTrack, setFilterTrack] = useState(selectedTrack || "all")
  const [filterStatus, setFilterStatus] = useState("all")

  // تصفية دورات زاد الركب (كل الدورات هنا هي من زاد الركب)
  const filteredCourses = courses.filter((course) => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "published" && course.is_published) ||
      (filterStatus === "draft" && !course.is_published)

    return matchesSearch && matchesStatus
  })

  // Removed difficulty/ duration visuals per requirements

  return (
    <div className="space-y-6">
      {/* Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-4xl font-bold text-[#111812]" style={{ fontFamily: 'Zain, sans-serif' }}>دورات زاد الركب</h1>
            <p className="text-lg text-gray-600 mt-1" style={{ fontFamily: 'Zain, sans-serif' }}>إدارة الدورات المرئية والصوتية مع التفريغات والاختبارات</p>
          </div>
        <Link href="/dashboard/zad-alrakb/add">
          <Button className="bg-[#111812] hover:bg-[#111812]/90" style={{ fontFamily: 'Zain, sans-serif' }}>
            <Plus className="h-4 w-4 ml-2" />
            إضافة دورة جديدة
          </Button>
        </Link>
      </div>

              {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1">
            <Input
              placeholder="البحث في دورات زاد الركب..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm text-base"
              style={{ fontFamily: 'Zain, sans-serif' }}
            />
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

      {/* Courses Grid (two per row on large screens) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
        {filteredCourses.map((course) => (
          <Card key={course.id} className="hover:shadow-lg transition-shadow min-h-[220px]">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-xl text-[#111812]" style={{ fontFamily: 'Zain, sans-serif' }}>{course.title}</CardTitle>
                  <CardDescription className="line-clamp-2 text-base" style={{ fontFamily: 'Zain, sans-serif' }}>
                    {course.description}
                  </CardDescription>
                </div>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <Badge variant={course.is_published ? "default" : "secondary"}>
                    {course.is_published ? "منشور" : "مسودة"}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Course Meta */}
              <div className="flex items-center justify-between mb-5">
                <div className="text-base text-gray-600" style={{ fontFamily: 'Zain, sans-serif' }}>
                  المحاضرات: <span className="font-semibold text-[#111812]">{course.lectures.length}</span>
                </div>
                {course.lecturers && course.lecturers.length > 0 && (
                  <div className="text-base text-gray-600 truncate max-w-[50%] text-left" style={{ fontFamily: 'Zain, sans-serif' }}>
                    المحاضرون: <span className="font-semibold text-[#111812]">{course.lecturers.map(l => l.name).join("، ")}</span>
                  </div>
                )}
              </div>

              

              {/* Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <div className="flex items-center space-x-2 space-x-reverse">
                  <Link href={`/dashboard/zad-alrakb/edit?id=${course.id}`}>
                    <Button variant="outline" size="sm" className="text-base" style={{ fontFamily: 'Zain, sans-serif' }}>
                      <Edit className="h-4 w-4 ml-1" />
                      تعديل
                    </Button>
                  </Link>
                  <Link href={`/dashboard/zad-alrakb/lectures?courseId=${course.id}`}>
                    <Button variant="outline" size="sm" className="text-base" style={{ fontFamily: 'Zain, sans-serif' }}>
                      <Eye className="h-4 w-4 ml-1" />
                      عرض
                    </Button>
                  </Link>
                </div>
                <Badge
                  variant={course.is_published ? "default" : "secondary"}
                  className={`text-base ${course.is_published ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}
                  style={{ fontFamily: 'Zain, sans-serif' }}
                >
                  {course.is_published ? "منشور" : "مسودة"}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredCourses.length === 0 && (
        <div className="text-center py-12">
          <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">لا توجد دورات</h3>
          <p className="text-gray-500">لم يتم العثور على دورات تطابق معايير البحث</p>
        </div>
      )}
    </div>
  )
}
