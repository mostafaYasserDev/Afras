"use client"

import { useEffect, useState, useCallback } from "react"
import Link from "next/link"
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
import { TrackLogo } from "@/components/ui/track-logo"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog"
import { AppleCardMotion, CardGridSkeleton } from "@/components/ui/motion"
import { Layers, Plus, Edit, Trash2, ExternalLink, Loader2, Sparkles } from "lucide-react"
import { toast } from "sonner"

export default function TracksManagementPage() {
  const [tracks, setTracks] = useState<LearningTrackRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [seeding, setSeeding] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<LearningTrackRecord | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<LearningTrackRecord | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    color: "#2aabee",
    sort_order: 1,
    is_active: true,
    href: "",
  })

  const loadTracks = useCallback(async () => {
    setLoading(true)
    try {
      const docs = await listDocuments<LearningTrackRecord>(COLLECTIONS.LEARNING_TRACKS)
      docs.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
      setTracks(docs)
    } catch (err) {
      console.error("Failed to fetch tracks:", err)
      toast.error("تعذر تحميل المسارات التعليمية")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadTracks()
  }, [loadTracks])

  const handleSeedDefaults = async () => {
    setSeeding(true)
    try {
      await Promise.all(
        DEFAULT_LEARNING_TRACKS.map((track) =>
          createDocument(COLLECTIONS.LEARNING_TRACKS, { ...track }, track.slug)
        )
      )
      toast.success("تم تهيئة المسارات السبعة بنجاح")
      await loadTracks()
    } catch (err) {
      console.error(err)
      toast.error("تعذر تهيئة المسارات الافتراضية")
    } finally {
      setSeeding(false)
    }
  }

  const openAdd = () => {
    setEditing(null)
    setForm({
      name: "",
      slug: "",
      description: "",
      color: "#2aabee",
      sort_order: tracks.length + 1,
      is_active: true,
      href: "",
    })
    setDialogOpen(true)
  }

  const openEdit = (track: LearningTrackRecord) => {
    setEditing(track)
    setForm({
      name: track.name,
      slug: track.slug,
      description: track.description || "",
      color: track.color || "#2aabee",
      sort_order: track.sort_order || 1,
      is_active: Boolean(track.is_active),
      href: track.href || `/dashboard/track?slug=${track.slug}`,
    })
    setDialogOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) {
      toast.error("اسم المسار مطلوب")
      return
    }
    const slug =
      form.slug.trim() ||
      form.name
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "-")
    const href = form.href.trim() || `/dashboard/track?slug=${slug}`

    setSaving(true)
    try {
      const payload = {
        name: form.name.trim(),
        slug,
        description: form.description.trim(),
        color: form.color || "#2aabee",
        sort_order: Number(form.sort_order) || 1,
        is_active: form.is_active,
        href,
      }
      if (editing) {
        await updateDocument(COLLECTIONS.LEARNING_TRACKS, editing.id, payload)
        toast.success("تم تحديث المسار بنجاح")
      } else {
        await createDocument(COLLECTIONS.LEARNING_TRACKS, payload, slug)
        toast.success("تم إضافة المسار بنجاح")
      }
      setDialogOpen(false)
      await loadTracks()
    } catch (err) {
      console.error(err)
      toast.error("تعذر حفظ المسار")
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (track: LearningTrackRecord) => {
    const nextVal = !track.is_active
    try {
      await toggleDocumentField(COLLECTIONS.LEARNING_TRACKS, track.id, "is_active", nextVal)
      setTracks((prev) => prev.map((t) => (t.id === track.id ? { ...t, is_active: nextVal } : t)))
      toast.success(nextVal ? `تم تفعيل مسار "${track.name}"` : `تم تعطيل مسار "${track.name}"`)
    } catch (err) {
      console.error(err)
      toast.error("تعذر تحديث حالة المسار")
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteDocument(COLLECTIONS.LEARNING_TRACKS, deleteTarget.id)
      setTracks((prev) => prev.filter((t) => t.id !== deleteTarget.id))
      toast.success(`تم حذف مسار "${deleteTarget.name}"`)
      setDeleteTarget(null)
    } catch (err) {
      console.error(err)
      toast.error("تعذر حذف المسار")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Layers className="h-7 w-7 text-primary" />
              إدارة المسارات التعليمية
            </h1>
            <p className="text-muted-foreground mt-1">
              تفعيل وتعطيل المسارات وتعديل أسمائها وألوانها وترتيبها في الموقع ولوحة التحكم
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {tracks.length === 0 && !loading && (
              <Button variant="outline" onClick={handleSeedDefaults} disabled={seeding}>
                {seeding ? <Loader2 className="h-4 w-4 animate-spin ml-1" /> : <Sparkles className="h-4 w-4 ml-1" />}
                تهيئة المسارات السبعة
              </Button>
            )}
            <Button onClick={openAdd}>
              <Plus className="h-4 w-4 ml-1" />
              إضافة مسار جديد
            </Button>
          </div>
        </div>

        {loading ? (
          <CardGridSkeleton count={6} />
        ) : tracks.length === 0 ? (
          <div className="ios-card p-12 text-center space-y-4">
            <Layers className="h-12 w-12 text-muted-foreground mx-auto" />
            <div className="space-y-1">
              <h3 className="text-lg font-semibold">لا توجد مسارات مسجلة في Firestore بعد</h3>
              <p className="text-sm text-muted-foreground">
                اضغط على زر التهيئة لإنشاء المسارات السبعة (بما فيها السكب وجناح) والتحكم بها بالكامل.
              </p>
            </div>
            <Button onClick={handleSeedDefaults} disabled={seeding}>
              {seeding ? <Loader2 className="h-4 w-4 animate-spin ml-1" /> : <Sparkles className="h-4 w-4 ml-1" />}
              تهيئة المسارات السبعة الآن
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {tracks.map((track, idx) => (
              <AppleCardMotion key={track.id} index={idx} className="ios-card p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <TrackLogo trackName={track.name} width={30} height={30} />
                      <div className="min-w-0">
                        <h3 className="text-lg font-bold truncate">{track.name}</h3>
                        <p className="text-xs text-muted-foreground">الترتيب: {track.sort_order}</p>
                      </div>
                    </div>
                    <Badge variant={track.is_active ? "default" : "secondary"}>
                      {track.is_active ? "مفعّل" : "معطّل"}
                    </Badge>
                  </div>
                  {track.description && <p className="text-sm text-muted-foreground line-clamp-2">{track.description}</p>}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border gap-2">
                  <div className="flex items-center gap-2">
                    <Switch checked={Boolean(track.is_active)} onCheckedChange={() => handleToggleActive(track)} />
                    <span className="text-xs text-muted-foreground">{track.is_active ? "نشط" : "مخفي"}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Link href={track.href || `/dashboard/track?slug=${track.slug}`}>
                      <Button variant="ghost" size="icon" title="فتح المسار">
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button variant="ghost" size="icon" onClick={() => openEdit(track)} title="تعديل">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => setDeleteTarget(track)}
                      title="حذف"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </AppleCardMotion>
            ))}
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "تعديل المسار" : "إضافة مسار تعليمي جديد"}</DialogTitle>
            <DialogDescription>تحكم باسم المسار، وصفه، ترتيبه، وحالة ظهوره للزوار.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="track-name">اسم المسار *</Label>
                <Input
                  id="track-name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="track-order">الترتيب</Label>
                <Input
                  id="track-order"
                  type="number"
                  min={1}
                  value={form.sort_order}
                  onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) || 1 })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="track-slug">المعرّف (Slug)</Label>
                <Input
                  id="track-slug"
                  dir="ltr"
                  className="text-left"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="alsakb"
                  disabled={Boolean(editing)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="track-color">اللون</Label>
                <Input
                  id="track-color"
                  type="color"
                  value={form.color}
                  onChange={(e) => setForm({ ...form, color: e.target.value })}
                  className="h-10 p-1 cursor-pointer"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="track-desc">الوصف</Label>
              <Textarea
                id="track-desc"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-secondary/50 border border-border">
              <Label htmlFor="track-active">مسار مفعّل</Label>
              <Switch
                id="track-active"
                checked={form.is_active}
                onCheckedChange={(checked) => setForm({ ...form, is_active: checked })}
              />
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
        title="حذف المسار"
        description={`هل أنت متأكد من حذف مسار "${deleteTarget?.name}"؟`}
        loading={deleting}
        onConfirm={handleDelete}
      />
    </DashboardLayout>
  )
}
