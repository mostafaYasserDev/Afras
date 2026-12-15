"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, MessageSquare, Calendar, MapPin, Users, Edit, Trash2, FileText } from "lucide-react"
import Link from "next/link"
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog"
import { COLLECTIONS, deleteDocument } from "@/lib/firebase/db"
import { toast } from "sonner"

interface DialogueSession {
  id: string
  title: string
  description: string
  meeting_date: string
  location: string
  moderator: string
  participants: string
  is_published: boolean
  audio_url: string
  video_url: string
  transcript: string
  lecturer_id: string
  lecturers: { name: string } | null
  created_at: string
}

interface Track {
  id: string
  name: string
  color: string
}

interface DialogueSessionsViewProps {
  sessions: DialogueSession[]
  tracks: Track[]
  selectedStatus?: string
  selectedTrack?: string
  onDeleted?: (id: string) => void
}

export default function DialogueSessionsView({ sessions, tracks, selectedStatus, selectedTrack, onDeleted }: DialogueSessionsViewProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState(selectedStatus || "all")
  const [filterTrack, setFilterTrack] = useState(selectedTrack || "all")
  const [deleteTarget, setDeleteTarget] = useState<DialogueSession | null>(null)
  const [deleting, setDeleting] = useState(false)

  const filteredSessions = sessions.filter((session) => {
    const matchesSearch =
      session.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (session.moderator || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (session.lecturers?.name && session.lecturers.name.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesStatus = filterStatus === "all" || (filterStatus === "published" ? session.is_published : !session.is_published)

    return matchesSearch && matchesStatus
  })

  const getStatusLabel = (published: boolean) => (published ? "منشور" : "مسودة")

  const getStatusColor = (published: boolean) => (published ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800")

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteDocument(COLLECTIONS.AJDAL_MEETINGS, deleteTarget.id)
      toast.success(`تم حذف اللقاء "${deleteTarget.title}"`)
      onDeleted?.(deleteTarget.id)
      setDeleteTarget(null)
    } catch (error) {
      console.error("Error deleting dialogue session:", error)
      toast.error("حدث خطأ أثناء حذف اللقاء")
    } finally {
      setDeleting(false)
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold text-foreground">
            لقاءات الأجدل
          </h1>
          <p className="text-lg text-gray-600 mt-1">
            إدارة اللقاءات الصوتية والمرئية مع التفريغات
          </p>
        </div>
        <Link href="/dashboard/ajdal/add">
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Plus className="h-4 w-4 ml-2" />
            إضافة لقاء جديد
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="البحث في لقاءات الأجدل..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 text-base"
            />
          </div>
        </div>
        <Select value={filterTrack} onValueChange={setFilterTrack}>
          <SelectTrigger className="w-full sm:w-[150px] text-base">
            <SelectValue placeholder="النوع" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ajdal">لقاءات الأجدل</SelectItem>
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
          </SelectContent>
        </Select>
      </div>

      {/* Sessions Grid - two per row on large screens */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
        {filteredSessions.map((session) => (
          <Card key={session.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg text-foreground line-clamp-2">{session.title}</CardTitle>
                </div>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <Badge className={getStatusColor(session.is_published)}>{getStatusLabel(session.is_published)}</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 line-clamp-3 mb-4">{session.description}</p>

              {/* Session Details */}
              <div className="space-y-2 mb-4">
                {session.lecturers?.name && (
                  <div className="flex items-center text-sm text-gray-500">
                    <Users className="h-4 w-4 ml-2" />
                    <span>المحاضر: {session.lecturers.name}</span>
                  </div>
                )}
                {session.moderator && !session.lecturers?.name && (
                  <div className="flex items-center text-sm text-gray-500">
                    <Users className="h-4 w-4 ml-2" />
                    <span>المشرف: {session.moderator}</span>
                  </div>
                )}
                {session.location && (
                  <div className="flex items-center text-sm text-gray-500">
                    <MapPin className="h-4 w-4 ml-2" />
                    <span>{session.location}</span>
                  </div>
                )}
                {session.meeting_date && (
                  <div className="flex items-center text-sm text-gray-500">
                    <Calendar className="h-4 w-4 ml-2" />
                    <span>{formatDate(session.meeting_date)}</span>
                  </div>
                )}
                {session.transcript && (
                  <div className="flex items-center text-sm text-gray-500">
                    <FileText className="h-4 w-4 ml-2" />
                    <span>يوجد تفريغ</span>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end">
                <div className="flex space-x-2 space-x-reverse">
                  <Link href={`/dashboard/ajdal/edit?id=${session.id}`}>
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4 ml-2" />
                      تعديل
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteTarget(session)}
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

      {filteredSessions.length === 0 && (
        <div className="text-center py-12">
          <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">لا توجد لقاءات أجدل</h3>
          <p className="text-gray-500">لم يتم العثور على لقاءات أجدل تطابق معايير البحث</p>
        </div>
      )}
      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="حذف اللقاء"
        description={`هل أنت متأكد من حذف اللقاء "${deleteTarget?.title}"؟`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
