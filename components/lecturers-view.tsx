"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog"
import { AppleCardMotion } from "@/components/ui/motion"
import { Skeleton } from "@/components/ui/skeleton"
import { Plus, Search, Users, Mail, Phone, Edit, Trash2, Eye, Upload, Loader2, BookOpen, FileText, MessageSquare } from "lucide-react"
import {
  COLLECTIONS,
  compressImageToDataUrl,
  createDocument,
  deleteDocument,
  listDocuments,
  updateDocument,
} from "@/lib/firebase/db"
import { toast } from "sonner"

export interface Lecturer {
  id: string
  name: string
  bio: string
  photo_url: string
  email: string
  phone: string
  specialization: string
  is_active?: boolean
  created_at?: string
}

interface LecturersViewProps {
  lecturers: Lecturer[]
  onReload: () => Promise<void> | void
  onDeleted?: (id: string) => void
}

const EMPTY_FORM = {
  name: "",
  specialization: "",
  bio: "",
  email: "",
  phone: "",
  photo_url: "",
}

export default function LecturersView({ lecturers, onReload, onDeleted }: LecturersViewProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [deleteTarget, setDeleteTarget] = useState<Lecturer | null>(null)
  const [deleting, setDeleting] = useState(false)

  // Add / Edit Popup state
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Lecturer | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  // Detail Sheet state
  const [detailOpen, setDetailOpen] = useState(false)
  const [selectedLecturer, setSelectedLecturer] = useState<Lecturer | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [related, setRelated] = useState<{ courses: any[]; articles: any[]; meetings: any[] }>({
    courses: [],
    articles: [],
    meetings: [],
  })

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

  const openAdd = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setFormOpen(true)
  }

  const openEdit = (lecturer: Lecturer) => {
    setEditing(lecturer)
    setForm({
      name: lecturer.name || "",
      specialization: lecturer.specialization || "",
      bio: lecturer.bio || "",
      email: lecturer.email || "",
      phone: lecturer.phone || "",
      photo_url: lecturer.photo_url || "",
    })
    setFormOpen(true)
  }

  const openDetail = async (lecturer: Lecturer) => {
    setSelectedLecturer(lecturer)
    setDetailOpen(true)
    setDetailLoading(true)
    try {
      const [courses, articles, meetings] = await Promise.all([
        listDocuments<any>(COLLECTIONS.ZAD_COURSES, { whereField: "lecturer_id", whereValue: lecturer.id }),
        listDocuments<any>(COLLECTIONS.MORTAJEZ_ARTICLES, { whereField: "author_id", whereValue: lecturer.id }),
        listDocuments<any>(COLLECTIONS.AJDAL_MEETINGS, { whereField: "lecturer_id", whereValue: lecturer.id }),
      ])
      setRelated({ courses, articles, meetings })
    } catch (err) {
      console.error(err)
      toast.error("تعذر جلب ارتباطات المحاضر")
    } finally {
      setDetailLoading(false)
    }
  }

  const handleImageUpload = async (file: File) => {
    setUploading(true)
    try {
      const dataUrl = await compressImageToDataUrl(file, 400, 0.8)
      setForm((prev) => ({ ...prev, photo_url: dataUrl }))
      toast.success("تم ضغط الصورة وتجهيزها")
    } catch (e) {
      console.error(e)
      toast.error("تعذر معالجة الصورة")
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) {
      toast.error("اسم المحاضر مطلوب")
      return
    }
    setSaving(true)
    try {
      const payload = {
        name: form.name.trim(),
        specialization: form.specialization.trim(),
        bio: form.bio.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        photo_url: form.photo_url || "",
        is_active: true,
      }
      if (editing) {
        await updateDocument(COLLECTIONS.LECTURERS, editing.id, payload)
        toast.success("تم تحديث بيانات المحاضر")
      } else {
        await createDocument(COLLECTIONS.LECTURERS, payload)
        toast.success("تم إضافة المحاضر بنجاح")
      }
      setFormOpen(false)
      await onReload()
    } catch (err) {
      console.error(err)
      toast.error("حدث خطأ أثناء حفظ بيانات المحاضر")
    } finally {
      setSaving(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteDocument(COLLECTIONS.LECTURERS, deleteTarget.id)
      toast.success(`تم حذف المحاضر "${deleteTarget.name}"`)
      onDeleted?.(deleteTarget.id)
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
          <p className="text-muted-foreground mt-1">إدارة المحاضرين والمدربين بسرعة عبر النوافذ المنبثقة</p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4 ml-1" />
          إضافة محاضر جديد
        </Button>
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
          <Button size="sm" onClick={openAdd}>
            <Plus className="h-4 w-4 ml-1" />
            إضافة أول محاضر
          </Button>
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
                  <Button variant="outline" size="sm" onClick={() => openDetail(lecturer)}>
                    <Eye className="h-4 w-4 ml-1" />
                    عرض
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => openEdit(lecturer)}>
                    <Edit className="h-4 w-4 ml-1" />
                    تعديل
                  </Button>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`حذف ${lecturer.name}`}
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

      {/* Add / Edit Lecturer Popup */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "تعديل بيانات المحاضر" : "إضافة محاضر جديد"}</DialogTitle>
            <DialogDescription>أدخل بيانات المحاضر وصورته الشخصية</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16 ring-2 ring-primary/15">
                <AvatarImage src={form.photo_url || "/placeholder.svg"} alt={form.name} />
                <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                  {getInitials(form.name || "م")}
                </AvatarFallback>
              </Avatar>
              <div className="space-y-1.5">
                <Label htmlFor="lec-photo">الصورة الشخصية</Label>
                <label
                  htmlFor="lec-photo"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-input bg-card hover:bg-accent text-sm font-medium cursor-pointer transition-colors"
                >
                  <Upload className="h-4 w-4 text-primary" />
                  {uploading ? "جاري المعالجة..." : "اختيار صورة من الجهاز"}
                </label>
                <input
                  id="lec-photo"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) handleImageUpload(file)
                  }}
                  disabled={uploading}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label htmlFor="lec-name">الاسم *</Label>
                <Input
                  id="lec-name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lec-spec">التخصص *</Label>
                <Input
                  id="lec-spec"
                  value={form.specialization}
                  onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                  placeholder="الأدب العربي، البلاغة..."
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="lec-bio">السيرة الذاتية</Label>
              <Textarea
                id="lec-bio"
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="نبذة مختصرة عن المحاضر"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label htmlFor="lec-email">البريد الإلكتروني</Label>
                <Input
                  id="lec-email"
                  type="email"
                  dir="ltr"
                  className="text-left"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="example@afras.com"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lec-phone">رقم الهاتف</Label>
                <Input
                  id="lec-phone"
                  dir="ltr"
                  className="text-left"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+966 50 123 4567"
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                إلغاء
              </Button>
              <Button type="submit" disabled={saving || uploading}>
                {saving && <Loader2 className="h-4 w-4 animate-spin ml-1" />}
                {editing ? "حفظ التعديلات" : "إضافة المحاضر"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Lecturer Detail Slide-over Sheet */}
      <Sheet open={detailOpen} onOpenChange={setDetailOpen}>
        <SheetContent side="left" className="overflow-y-auto">
          {selectedLecturer && (
            <div className="space-y-6 pt-4">
              <SheetHeader>
                <div className="flex items-center gap-3.5">
                  <Avatar className="h-16 w-16 ring-2 ring-primary/20">
                    <AvatarImage src={selectedLecturer.photo_url || "/placeholder.svg"} alt={selectedLecturer.name} />
                    <AvatarFallback className="bg-primary/10 text-primary font-bold text-lg">
                      {getInitials(selectedLecturer.name || "م")}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <SheetTitle>{selectedLecturer.name}</SheetTitle>
                    {selectedLecturer.specialization && (
                      <Badge variant="secondary" className="mt-1">
                        {selectedLecturer.specialization}
                      </Badge>
                    )}
                  </div>
                </div>
                {selectedLecturer.bio && (
                  <SheetDescription className="pt-2 leading-relaxed">{selectedLecturer.bio}</SheetDescription>
                )}
              </SheetHeader>

              <div className="space-y-2 text-sm text-muted-foreground p-3.5 rounded-2xl bg-secondary/50 border border-border">
                {selectedLecturer.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-primary" />
                    <span>{selectedLecturer.email}</span>
                  </div>
                )}
                {selectedLecturer.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-primary" />
                    <span className="ltr">{selectedLecturer.phone}</span>
                  </div>
                )}
              </div>

              {detailLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-20 w-full" />
                  <Skeleton className="h-20 w-full" />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <h4 className="font-bold text-sm flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-primary" />
                      دورات زاد الركب ({related.courses.length})
                    </h4>
                    {related.courses.length === 0 ? (
                      <p className="text-xs text-muted-foreground">لا توجد دورات مرتبطة</p>
                    ) : (
                      related.courses.map((c) => (
                        <Link
                          key={c.id}
                          href={`/dashboard/zad-alrakb/lectures?courseId=${c.id}`}
                          className="block p-2.5 rounded-xl bg-secondary/50 hover:bg-secondary text-sm font-medium"
                        >
                          {c.title}
                        </Link>
                      ))
                    )}
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-bold text-sm flex items-center gap-2">
                      <FileText className="h-4 w-4 text-primary" />
                      مقالات المرتجز ({related.articles.length})
                    </h4>
                    {related.articles.length === 0 ? (
                      <p className="text-xs text-muted-foreground">لا توجد مقالات مرتبطة</p>
                    ) : (
                      related.articles.map((a) => (
                        <Link
                          key={a.id}
                          href={`/dashboard/mortajez/detail?id=${a.id}&type=article`}
                          className="block p-2.5 rounded-xl bg-secondary/50 hover:bg-secondary text-sm font-medium"
                        >
                          {a.title}
                        </Link>
                      ))
                    )}
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-bold text-sm flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-primary" />
                      لقاءات الأجدل ({related.meetings.length})
                    </h4>
                    {related.meetings.length === 0 ? (
                      <p className="text-xs text-muted-foreground">لا توجد لقاءات مرتبطة</p>
                    ) : (
                      related.meetings.map((m) => (
                        <Link
                          key={m.id}
                          href={`/dashboard/ajdal/edit?id=${m.id}`}
                          className="block p-2.5 rounded-xl bg-secondary/50 hover:bg-secondary text-sm font-medium"
                        >
                          {m.title}
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-3 border-t border-border">
                <Button
                  className="flex-1"
                  onClick={() => {
                    setDetailOpen(false)
                    openEdit(selectedLecturer)
                  }}
                >
                  <Edit className="h-4 w-4 ml-1" />
                  تعديل البيانات
                </Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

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
