"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { TelegramFolderTabs } from "@/components/ui/tabs"
import { BulkActionsBar } from "@/components/ui/bulk-actions-bar"
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog"
import { AppleCardMotion } from "@/components/ui/motion"
import { TrackBannerHeader } from "@/components/track-header"
import { Plus, Search, MessageSquare, Calendar, MapPin, Users, Edit, Trash2, FileText, Globe, EyeOff, Check } from "lucide-react"
import { COLLECTIONS, deleteDocument, toggleDocumentField } from "@/lib/firebase/db"
import { getTrackTheme } from "@/lib/tracks-theme"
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

interface DialogueSessionsViewProps {
  sessions: DialogueSession[]
  tracks?: { id: string; name: string; color: string }[]
  selectedStatus?: string
  selectedTrack?: string
  onDeleted?: (id: string) => void
}

export default function DialogueSessionsView({
  sessions,
  selectedStatus,
  onDeleted,
}: DialogueSessionsViewProps) {
  const [items, setItems] = useState<DialogueSession[]>(sessions)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState(selectedStatus || "all")
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [bulkBusy, setBulkBusy] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<DialogueSession | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    setItems(sessions)
  }, [sessions])

  const theme = getTrackTheme("ajdal")

  const filteredSessions = items.filter((session) => {
    const q = searchTerm.toLowerCase()
    const matchesSearch =
      (session.title || "").toLowerCase().includes(q) ||
      (session.moderator || "").toLowerCase().includes(q) ||
      (session.lecturers?.name || "").toLowerCase().includes(q)
    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "published" && session.is_published) ||
      (filterStatus === "draft" && !session.is_published)
    return matchesSearch && matchesStatus
  })

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const handleTogglePublish = async (session: DialogueSession) => {
    const nextVal = !session.is_published
    try {
      await toggleDocumentField(COLLECTIONS.AJDAL_MEETINGS, session.id, "is_published", nextVal)
      setItems((prev) => prev.map((s) => (s.id === session.id ? { ...s, is_published: nextVal } : s)))
      toast.success(nextVal ? "تم نشر اللقاء" : "تم تحويل اللقاء لمسودة")
    } catch (err) {
      console.error(err)
      toast.error("تعذر تغيير حالة النشر")
    }
  }

  const handleBulkPublish = async (publish: boolean) => {
    setBulkBusy(true)
    try {
      await Promise.all(selectedIds.map((id) => toggleDocumentField(COLLECTIONS.AJDAL_MEETINGS, id, "is_published", publish)))
      setItems((prev) => prev.map((s) => (selectedIds.includes(s.id) ? { ...s, is_published: publish } : s)))
      toast.success(publish ? `تم نشر ${selectedIds.length} لقاءات` : `تم تحويل ${selectedIds.length} لقاءات لمسودة`)
      setSelectedIds([])
    } catch (err) {
      console.error(err)
      toast.error("حدث خطأ أثناء التحديث الجماعي")
    } finally {
      setBulkBusy(false)
    }
  }

  const handleBulkDelete = async () => {
    setBulkBusy(true)
    try {
      await Promise.all(selectedIds.map((id) => deleteDocument(COLLECTIONS.AJDAL_MEETINGS, id)))
      setItems((prev) => prev.filter((s) => !selectedIds.includes(s.id)))
      toast.success(`تم حذف ${selectedIds.length} لقاءات`)
      setSelectedIds([])
    } catch (err) {
      console.error(err)
      toast.error("حدث خطأ أثناء الحذف الجماعي")
    } finally {
      setBulkBusy(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteDocument(COLLECTIONS.AJDAL_MEETINGS, deleteTarget.id)
      setItems((prev) => prev.filter((s) => s.id !== deleteTarget.id))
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
      return new Intl.DateTimeFormat("ar-EG-u-ca-gregory-nu-latn", {
        timeZone: "UTC",
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(new Date(dateString))
    } catch {
      return dateString
    }
  }

  return (
    <div className="space-y-6">
      <TrackBannerHeader
        trackSlug="ajdal"
        title="لقاءات الأجدل"
        subtitle="إدارة اللقاءات الصوتية والمرئية مع التفريغات"
        actions={
          <Link href="/dashboard/ajdal/add">
            <Button className="bg-white text-slate-900 hover:bg-white/90">
              <Plus className="h-4 w-4 ml-1" />
              إضافة لقاء جديد
            </Button>
          </Link>
        }
      />

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="البحث في لقاءات الأجدل..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pr-10 rounded-2xl bg-card"
          />
        </div>

        <TelegramFolderTabs
          layoutId="ajdal-status-tabs"
          value={filterStatus}
          onChange={setFilterStatus}
          items={[
            { value: "all", label: "الكل", count: items.length },
            { value: "published", label: "منشور", count: items.filter((s) => s.is_published).length },
            { value: "draft", label: "مسودة", count: items.filter((s) => !s.is_published).length },
          ]}
        />
      </div>

      <BulkActionsBar
        selectedCount={selectedIds.length}
        busy={bulkBusy}
        onClear={() => setSelectedIds([])}
        onPublishSelected={() => handleBulkPublish(true)}
        onUnpublishSelected={() => handleBulkPublish(false)}
        onDeleteSelected={handleBulkDelete}
      />

      {filteredSessions.length === 0 ? (
        <div className="ios-card p-12 text-center space-y-4">
          <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto" />
          <div className="space-y-1">
            <h3 className="text-lg font-semibold">لا توجد لقاءات أجدل</h3>
            <p className="text-sm text-muted-foreground">لم يتم العثور على لقاءات أجدل تطابق معايير البحث</p>
          </div>
          <Link href="/dashboard/ajdal/add">
            <Button size="sm">
              <Plus className="h-4 w-4 ml-1" />
              إضافة لقاء
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredSessions.map((session, idx) => {
            const isSelected = selectedIds.includes(session.id)
            return (
              <AppleCardMotion
                key={session.id}
                index={idx}
                className={`ios-card overflow-hidden flex flex-col justify-between ${isSelected ? "ring-2 ring-primary" : ""}`}
              >
                <div className="h-1.5 w-full" style={{ backgroundColor: theme.color }} />
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleSelect(session.id)}
                        aria-label={`تحديد ${session.title}`}
                        className={`mt-1 size-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          isSelected ? "bg-primary border-primary text-white" : "border-input bg-card"
                        }`}
                      >
                        {isSelected && <Check className="h-3.5 w-3.5" />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-bold line-clamp-2">{session.title}</h3>
                      </div>
                      <Badge variant={session.is_published ? "default" : "secondary"}>
                        {session.is_published ? "منشور" : "مسودة"}
                      </Badge>
                    </div>

                    {session.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">{session.description}</p>
                    )}

                    <div className="space-y-1.5 text-xs text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{formatDate(session.meeting_date)}</span>
                      </div>
                      {session.location && (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5" />
                          <span className="truncate">{session.location}</span>
                        </div>
                      )}
                      {session.moderator && (
                        <div className="flex items-center gap-2">
                          <Users className="h-3.5 w-3.5" />
                          <span>المحاور: {session.moderator}</span>
                        </div>
                      )}
                      {session.transcript && (
                        <div className="flex items-center gap-2 text-primary">
                          <FileText className="h-3.5 w-3.5" />
                          <span>متوفر تفريغ نصي</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-border">
                    <Link href={`/dashboard/ajdal/edit?id=${session.id}`}>
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4 ml-1" />
                        تعديل
                      </Button>
                    </Link>

                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleTogglePublish(session)}
                        title={session.is_published ? "إلغاء النشر" : "نشر"}
                      >
                        {session.is_published ? <EyeOff className="h-4 w-4" /> : <Globe className="h-4 w-4 text-primary" />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteTarget(session)}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </AppleCardMotion>
            )
          })}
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
