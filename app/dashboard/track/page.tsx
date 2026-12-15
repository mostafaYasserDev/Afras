"use client"

import { Suspense, useEffect, useState, useCallback } from "react"
import { useSearchParams } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import {
  COLLECTIONS,
  DEFAULT_LEARNING_TRACKS,
  createDocument,
  deleteDocument,
  listDocuments,
  toggleDocumentField,
  updateDocument,
  type LearningTrackRecord,
} from "@/lib/firebase/db"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { TelegramFolderTabs } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog"
import { AppleCardMotion, CardGridSkeleton } from "@/components/ui/motion"
import { Plus, Search, BookOpen, Edit, Trash2, Globe, EyeOff, Loader2, Video, Headphones, FileText } from "lucide-react"
import { toast } from "sonner"

interface TrackContentItem {
  id: string
  track_slug: string
  title: string
  description: string
  video_url?: string
  audio_url?: string
  document_url?: string
  is_published: boolean
  created_at?: string
}

function GenericTrackContent() {
  const searchParams = useSearchParams()
  const slug = searchParams.get("slug") || "alsakb"

  const [trackInfo, setTrackInfo] = useState<Omit<LearningTrackRecord, "id"> | null>(null)
  const [items, setItems] = useState<TrackContentItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<TrackContentItem | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<TrackContentItem | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [form, setForm] = useState({
    title: "",
    description: "",
    video_url: "",
    audio_url: "",
    document_url: "",
    is_published: true,
  })

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [tracksDocs, contentDocs] = await Promise.all([
        listDocuments<LearningTrackRecord>(COLLECTIONS.LEARNING_TRACKS, {
          whereField: "slug",
          whereValue: slug,
        }),
        listDocuments<TrackContentItem>(COLLECTIONS.TRACK_CONTENT, {
          whereField: "track_slug",
          whereValue: slug,
          orderByField: "created_at",
          orderDirection: "desc",
        }),
      ])
      const fallback = DEFAULT_LEARNING_TRACKS.find((t) => t.slug === slug) || {
        slug,
        name: slug,
        description: "إدارة محتوى المسار",
        color: "#2aabee",
        sort_order: 99,
        is_active: true,
        href: `/dashboard/track?slug=${slug}`,
      }
      setTrackInfo(tracksDocs[0] || fallback)
      setItems(contentDocs)
    } catch (err) {
      console.error(err)
      toast.error("تعذر تحميل محتوى المسار")
    } finally {
      setLoading(false)
    }
  }, [slug])

  useEffect(() => {
    loadData()
  }, [loadData])

  const openAdd = () => {
    setEditing(null)
    setForm({ title: "", description: "", video_url: "", audio_url: "", document_url: "", is_published: true })
    setDialogOpen(true)
  }

  const openEdit = (item: TrackContentItem) => {
    setEditing(item)
    setForm({
      title: item.title,
      description: item.description || "",
      video_url: item.video_url || "",
      audio_url: item.audio_url || "",
      document_url: item.document_url || "",
      is_published: Boolean(item.is_published),
    })
    setDialogOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) {
      toast.error("العنوان مطلوب")
      return
    }
    setSaving(true)
    try {
      const payload = {
        track_slug: slug,
        title: form.title.trim(),
        description: form.description.trim(),
        video_url: form.video_url.trim() || null,
        audio_url: form.audio_url.trim() || null,
        document_url: form.document_url.trim() || null,
        is_published: form.is_published,
      }
      if (editing) {
        await updateDocument(COLLECTIONS.TRACK_CONTENT, editing.id, payload)
        toast.success("تم تحديث المحتوى")
      } else {
        await createDocument(COLLECTIONS.TRACK_CONTENT, payload)
        toast.success("تم إضافة المحتوى")
      }
      setDialogOpen(false)
      await loadData()
    } catch (err) {
      console.error(err)
      toast.error("حدث خطأ أثناء الحفظ")
    } finally {
      setSaving(false)
    }
  }

  const handleTogglePublish = async (item: TrackContentItem) => {
    const nextVal = !item.is_published
    try {
      await toggleDocumentField(COLLECTIONS.TRACK_CONTENT, item.id, "is_published", nextVal)
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, is_published: nextVal } : i)))
      toast.success(nextVal ? "تم نشر المحتوى" : "تم تحويله إلى مسودة")
    } catch (err) {
      console.error(err)
      toast.error("تعذر تغيير حالة النشر")
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteDocument(COLLECTIONS.TRACK_CONTENT, deleteTarget.id)
      setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id))
      toast.success(`تم حذف "${deleteTarget.title}"`)
      setDeleteTarget(null)
    } catch (err) {
      console.error(err)
      toast.error("تعذر حذف المحتوى")
    } finally {
      setDeleting(false)
    }
  }

  const filtered = items.filter((item) => {
    const matchesSearch =
      (item.title || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.description || "").toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "published" && item.is_published) ||
      (statusFilter === "draft" && !item.is_published)
    return matchesSearch && matchesStatus
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">{trackInfo?.name || slug}</h1>
          <p className="text-muted-foreground mt-1">{trackInfo?.description}</p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4 ml-1" />
          إضافة محتوى جديد
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="ابحث في محتوى المسار..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pr-10 rounded-2xl bg-card"
          />
        </div>

        <TelegramFolderTabs
          layoutId={`track-tabs-${slug}`}
          value={statusFilter}
          onChange={setStatusFilter}
          items={[
            { value: "all", label: "الكل", count: items.length },
            { value: "published", label: "منشور", count: items.filter((i) => i.is_published).length },
            { value: "draft", label: "مسودة", count: items.filter((i) => !i.is_published).length },
          ]}
        />
      </div>

      {loading ? (
        <CardGridSkeleton count={4} />
      ) : filtered.length === 0 ? (
        <div className="ios-card p-12 text-center space-y-4">
          <BookOpen className="h-12 w-12 text-muted-foreground mx-auto" />
          <div className="space-y-1">
            <h3 className="text-lg font-semibold">لا يوجد محتوى في هذا المسار بعد</h3>
            <p className="text-sm text-muted-foreground">ابدأ بإضافة أول مادة تعليمية لمسار {trackInfo?.name}</p>
          </div>
          <Button size="sm" onClick={openAdd}>
            <Plus className="h-4 w-4 ml-1" />
            إضافة أول مادة
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((item, idx) => (
            <AppleCardMotion key={item.id} index={idx} className="ios-card p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-xl font-bold">{item.title}</h3>
                  <Badge variant={item.is_published ? "default" : "secondary"}>
                    {item.is_published ? "منشور" : "مسودة"}
                  </Badge>
                </div>
                {item.description && <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>}
                <div className="flex flex-wrap gap-3 text-xs text-muted-foreground pt-1">
                  {item.video_url && (
                    <span className="flex items-center gap-1">
                      <Video className="h-3.5 w-3.5 text-primary" /> فيديو
                    </span>
                  )}
                  {item.audio_url && (
                    <span className="flex items-center gap-1">
                      <Headphones className="h-3.5 w-3.5 text-primary" /> صوتي
                    </span>
                  )}
                  {item.document_url && (
                    <span className="flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5 text-primary" /> مستند
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-border">
                <Button variant="outline" size="sm" onClick={() => openEdit(item)}>
                  <Edit className="h-4 w-4 ml-1" />
                  تعديل
                </Button>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" onClick={() => handleTogglePublish(item)}>
                    {item.is_published ? <EyeOff className="h-4 w-4" /> : <Globe className="h-4 w-4 text-primary" />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => setDeleteTarget(item)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </AppleCardMotion>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "تعديل المحتوى" : `إضافة محتوى - ${trackInfo?.name}`}</DialogTitle>
            <DialogDescription>أدخل بيانات المادة التعليمية وروابطها</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="tc-title">العنوان *</Label>
              <Input id="tc-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tc-desc">الوصف</Label>
              <Textarea id="tc-desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tc-video">رابط الفيديو</Label>
              <Input id="tc-video" dir="ltr" className="text-left" value={form.video_url} onChange={(e) => setForm({ ...form, video_url: e.target.value })} placeholder="https://..." />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tc-audio">رابط الصوت</Label>
              <Input id="tc-audio" dir="ltr" className="text-left" value={form.audio_url} onChange={(e) => setForm({ ...form, audio_url: e.target.value })} placeholder="https://..." />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tc-doc">رابط المستند / PDF</Label>
              <Input id="tc-doc" dir="ltr" className="text-left" value={form.document_url} onChange={(e) => setForm({ ...form, document_url: e.target.value })} placeholder="https://..." />
            </div>
            <div className="flex items-center justify-between p-3 rounded-2xl bg-secondary/50 border border-border">
              <Label htmlFor="tc-pub">نشر للزوار</Label>
              <Switch id="tc-pub" checked={form.is_published} onCheckedChange={(c) => setForm({ ...form, is_published: c })} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                إلغاء
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin ml-1" />}
                حفظ
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="حذف المحتوى"
        description={`هل أنت متأكد من حذف "${deleteTarget?.title}"؟`}
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  )
}

export default function TrackPage() {
  return (
    <DashboardLayout>
      <Suspense fallback={<CardGridSkeleton count={4} />}>
        <GenericTrackContent />
      </Suspense>
    </DashboardLayout>
  )
}
