"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog"
import { AppleCardMotion } from "@/components/ui/motion"
import { Plus, Search, Users, Mail, Phone, Edit, Trash2, Eye } from "lucide-react"
import { COLLECTIONS, deleteDocument } from "@/lib/firebase/db"
import { toast } from "sonner"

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
  const [deleteTarget, setDeleteTarget] = useState<Lecturer | null>(null)
  const [deleting, setDeleting] = useState(false)

  const filteredLecturers = lecturers.filter((lecturer) => {
    const q = searchTerm.toLowerCase()
    return (
      (lecturer.name || "").toLowerCase().includes(q) ||
      (lecturer.specialization || "").toLowerCase().includes(q) ||
      (lecturer.bio || "").toLowerCase().includes(q)
    )
  })

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteDocument(COLLECTIONS.LECTURERS, deleteTarget.id)
      toast.success(`تم حذف المحاضر "${deleteTarget.name}"`)
      if (onDeleted) onDeleted(deleteTarget.id)
      setDeleteTarget(null)
    } catch (error) {
      console.error("Error deleting lecturer:", error)
      toast.error("حدث خطأ أثناء حذف المحاضر")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">المحاضرون</h1>
          <p className="text-muted-foreground mt-1">إدارة المحاضرين والمدربين والملفات الشخصية</p>
        </div>
        <Link href="/dashboard/lecturers/add">
          <Button>
            <Plus className="h-4 w-4 ml-1" />
            إضافة محاضر جديد
          </Button>
        </Link>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          placeholder="ابحث بالاسم أو التخصص..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pr-10 rounded-2xl bg-card"
        />
      </div>

      {filteredLecturers.length === 0 ? (
        <div className="ios-card p-12 text-center space-y-4">
          <Users className="h-12 w-12 text-muted-foreground mx-auto" />
          <div className="space-y-1">
            <h3 className="text-lg font-semibold">لا يوجد محاضرون</h3>
            <p className="text-sm text-muted-foreground">لم يتم العثور على محاضرين يطابقون معايير البحث</p>
          </div>
          <Link href="/dashboard/lecturers/add">
            <Button size="sm">
              <Plus className="h-4 w-4 ml-1" />
              إضافة أول محاضر
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredLecturers.map((lecturer, index) => (
            <AppleCardMotion key={lecturer.id} index={index} className="ios-card p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3.5">
                  <Avatar className="h-14 w-14 ring-2 ring-primary/15">
                    <AvatarImage src={lecturer.photo_url || "/placeholder.svg"} alt={lecturer.name} />
                    <AvatarFallback className="bg-primary/10 text-primary font-bold">
                      {getInitials(lecturer.name || "م")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold truncate">{lecturer.name}</h3>
                    {lecturer.specialization && (
                      <p className="text-sm text-primary font-medium truncate">{lecturer.specialization}</p>
                    )}
                  </div>
                </div>

                {lecturer.bio && <p className="text-sm text-muted-foreground line-clamp-2">{lecturer.bio}</p>}

                <div className="space-y-1 text-xs text-muted-foreground">
                  {lecturer.email && (
                    <div className="flex items-center gap-2 truncate">
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{lecturer.email}</span>
                    </div>
                  )}
                  {lecturer.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 shrink-0" />
                      <span className="ltr">{lecturer.phone}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-border">
                <div className="flex gap-2">
                  <Link href={`/dashboard/lecturers/detail?id=${lecturer.id}`}>
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4 ml-1" />
                      عرض
                    </Button>
                  </Link>
                  <Link href={`/dashboard/lecturers/edit?id=${lecturer.id}`}>
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4 ml-1" />
                      تعديل
                    </Button>
                  </Link>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setDeleteTarget(lecturer)}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </AppleCardMotion>
          ))}
        </div>
      )}

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="حذف المحاضر"
        description={`هل أنت متأكد من حذف المحاضر "${deleteTarget?.name}"؟`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
