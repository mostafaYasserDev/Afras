"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Plus, Search, Users, BookOpen, FileText, Mail, Phone, Edit, Trash2 } from "lucide-react"
import Link from "next/link"
import { COLLECTIONS, deleteDocument } from "@/lib/firebase/db"

interface Lecturer {
  id: string
  name: string
  bio: string
  photo_url: string
  email: string
  phone: string
  specialization: string
  created_at: string
}

interface LecturersViewProps {
  lecturers: Lecturer[]
  onDeleted?: (id: string) => void
}

export default function LecturersView({ lecturers, onDeleted }: LecturersViewProps) {
  const [searchTerm, setSearchTerm] = useState("")

  const filteredLecturers = lecturers.filter((lecturer) => {
    const matchesSearch =
      (lecturer.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (lecturer.specialization || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (lecturer.bio || "").toLowerCase().includes(searchTerm.toLowerCase())

    return matchesSearch
  })

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا المحاضر؟")) return

    try {
      await deleteDocument(COLLECTIONS.LECTURERS, id)
      if (onDeleted) {
        onDeleted(id)
      } else {
        window.location.reload()
      }
    } catch (error) {
      console.error("Error deleting lecturer:", error)
      alert("حدث خطأ أثناء حذف المحاضر")
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold text-[#111812]" style={{ fontFamily: 'Zain, sans-serif' }}>المحاضرون</h1>
          <p className="text-lg text-gray-600 mt-1" style={{ fontFamily: 'Zain, sans-serif' }}>إدارة المحاضرين والمدربين</p>
        </div>
        <Link href="/dashboard/lecturers/add">
          <Button className="bg-[#111812] hover:bg-[#111812]/90" style={{ fontFamily: 'Zain, sans-serif' }}>
            <Plus className="h-4 w-4 ml-2" />
            إضافة محاضر جديد
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="ابحث بالاسم أو التخصص..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 text-base"
              style={{ fontFamily: 'Zain, sans-serif' }}
            />
          </div>
        </div>
      </div>

      {/* Lecturers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredLecturers.map((lecturer) => (
          <Card key={lecturer.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-4">
              <div className="flex items-start gap-4">
                <Avatar className="w-16 h-16 flex-shrink-0">
                  <AvatarImage src={lecturer.photo_url || "/placeholder.svg"} alt={lecturer.name} />
                  <AvatarFallback className="bg-[#111812] text-white text-lg">
                    {getInitials(lecturer.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-xl text-[#111812] truncate" style={{ fontFamily: 'Zain, sans-serif' }}>{lecturer.name}</CardTitle>
                  <CardDescription className="text-base truncate" style={{ fontFamily: 'Zain, sans-serif' }}>{lecturer.specialization}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {lecturer.bio && (
                <p className="text-sm text-gray-600 line-clamp-3 mb-4" style={{ fontFamily: 'Zain, sans-serif' }}>{lecturer.bio}</p>
              )}

              {/* Contact Info */}
              <div className="space-y-2 mb-5">
                {lecturer.email && (
                  <div className="flex items-center text-sm text-gray-500">
                    <Mail className="h-4 w-4 ml-2" />
                    <span className="ltr" style={{ fontFamily: 'Zain, sans-serif' }}>{lecturer.email}</span>
                  </div>
                )}
                {lecturer.phone && (
                  <div className="flex items-center text-sm text-gray-500">
                    <Phone className="h-4 w-4 ml-2" />
                    <span className="ltr" style={{ fontFamily: 'Zain, sans-serif' }}>{lecturer.phone}</span>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-3 border-t">
                <Link href={`/dashboard/lecturers/edit?id=${lecturer.id}`}>
                  <Button variant="outline" size="sm" className="px-3" style={{ fontFamily: 'Zain, sans-serif' }}>
                    <Edit className="h-4 w-4 ml-2" />
                    تعديل
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(lecturer.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredLecturers.length === 0 && (
        <div className="text-center py-12">
          <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2" style={{ fontFamily: 'Zain, sans-serif' }}>لا يوجد محاضرون</h3>
          <p className="text-gray-500" style={{ fontFamily: 'Zain, sans-serif' }}>لم يتم العثور على محاضرين يطابقون معايير البحث</p>
        </div>
      )}
    </div>
  )
}
