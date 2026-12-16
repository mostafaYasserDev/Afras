"use client"

import { useEffect, useState, useCallback } from "react"
import DashboardLayout from "@/components/dashboard-layout"
import { useAuth, type AdminUserProfile } from "@/components/auth-provider"
import { COLLECTIONS, deleteDocument, listDocuments, updateDocument } from "@/lib/firebase/db"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TelegramFolderTabs } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog"
import { AppleCardMotion, CardGridSkeleton } from "@/components/ui/motion"
import {
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Search,
  Trash2,
  Users,
  Clock,
  UserPlus,
  Copy,
  Check,
  Eye,
  Crown,
} from "lucide-react"
import { toast } from "sonner"

const ROLE_LABELS: Record<string, string> = {
  super_admin: "مدير عام",
  admin: "مشرف",
  editor: "محرر محتوى",
  pending: "بانتظار التفعيل",
}

export default function AdminsPage() {
  const { user, adminProfile } = useAuth()
  const canManageAdmins = adminProfile?.role === "super_admin" || adminProfile?.role === "admin"
  const [admins, setAdmins] = useState<AdminUserProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<AdminUserProfile | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  // Invite & Detail Popups
  const [inviteOpen, setInviteOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [detailAdmin, setDetailAdmin] = useState<AdminUserProfile | null>(null)

  const fetchAdmins = useCallback(async () => {
    setLoading(true)
    try {
      const data = await listDocuments<AdminUserProfile>(COLLECTIONS.ADMIN_USERS, {
        orderByField: "created_at",
        orderDirection: "desc",
      })
      setAdmins(data)
    } catch (error) {
      console.error("Failed to fetch admins:", error)
      toast.error("تعذر جلب قائمة المشرفين")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAdmins()
  }, [fetchAdmins])

  const handleToggleActive = async (admin: AdminUserProfile, nextActive: boolean) => {
    setUpdatingId(admin.id)
    try {
      const nextRole = nextActive ? (admin.role === "pending" ? "admin" : admin.role || "admin") : "pending"
      await updateDocument(COLLECTIONS.ADMIN_USERS, admin.id, {
        is_active: nextActive,
        role: nextRole,
      })
      setAdmins((prev) =>
        prev.map((a) => (a.id === admin.id ? { ...a, is_active: nextActive, role: nextRole } : a))
      )
      toast.success(nextActive ? `تم تفعيل حساب ${admin.name || admin.email}` : `تم تعطيل حساب ${admin.name || admin.email}`)
    } catch (error) {
      console.error("Failed to update admin status:", error)
      toast.error("تعذر تحديث حالة المشرف")
    } finally {
      setUpdatingId(null)
    }
  }

  const handleRoleChange = async (admin: AdminUserProfile, newRole: string) => {
    setUpdatingId(admin.id)
    try {
      const nextActive = newRole !== "pending"
      await updateDocument(COLLECTIONS.ADMIN_USERS, admin.id, {
        role: newRole,
        is_active: nextActive,
      })
      setAdmins((prev) =>
        prev.map((a) => (a.id === admin.id ? { ...a, role: newRole, is_active: nextActive } : a))
      )
      toast.success(`تم تحديث صلاحية ${admin.name || admin.email} إلى "${ROLE_LABELS[newRole] || newRole}"`)
    } catch (error) {
      console.error("Failed to update role:", error)
      toast.error("تعذر تحديث الدور")
    } finally {
      setUpdatingId(null)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteDocument(COLLECTIONS.ADMIN_USERS, deleteTarget.id)
      setAdmins((prev) => prev.filter((a) => a.id !== deleteTarget.id))
      toast.success("تم حذف سجل المشرف")
      setDeleteTarget(null)
    } catch (error) {
      console.error("Failed to delete admin:", error)
      toast.error("تعذر حذف سجل المشرف")
    } finally {
      setDeleting(false)
    }
  }

  const copySignUpLink = () => {
    const url = typeof window !== "undefined" ? `${window.location.origin}/auth/sign-up/` : "/auth/sign-up/"
    navigator.clipboard.writeText(url)
    setCopied(true)
    toast.success("تم نسخ رابط التسجيل لمشاركته مع المشرف الجديد")
    setTimeout(() => setCopied(false), 2000)
  }

  const activeCount = admins.filter((a) => a.is_active).length
  const pendingAdmins = admins.filter((a) => !a.is_active)

  const filtered = admins.filter((a) => {
    const q = searchTerm.toLowerCase()
    const matchesSearch =
      (a.name || "").toLowerCase().includes(q) ||
      (a.email || "").toLowerCase().includes(q) ||
      (ROLE_LABELS[a.role] || "").toLowerCase().includes(q)
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && a.is_active) ||
      (statusFilter === "pending" && !a.is_active)
    return matchesSearch && matchesStatus
  })

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2.5">
              <ShieldCheck className="h-7 w-7 text-primary" />
              إدارة المشرفين والصلاحيات
            </h1>
            <p className="text-muted-foreground mt-1">
              اعتماد الحسابات الجديدة، تعيين الأدوار الإدارية، ومتابعة صلاحيات الوصول
            </p>
          </div>
          <Button onClick={() => setInviteOpen(true)}>
            <UserPlus className="h-4 w-4 ml-1" />
            دعوة مشرف جديد
          </Button>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="ios-card p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">إجمالي الحسابات</p>
              <p className="text-2xl font-bold mt-0.5">{admins.length}</p>
            </div>
            <div className="p-3 rounded-2xl bg-primary/10 text-primary">
              <Users className="h-5 w-5" />
            </div>
          </div>

          <div className="ios-card p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">مشرفون نشطون</p>
              <p className="text-2xl font-bold mt-0.5 text-emerald-600 dark:text-emerald-400">{activeCount}</p>
            </div>
            <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-500">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>

          <div className="ios-card p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">بانتظار الموافقة</p>
              <p className="text-2xl font-bold mt-0.5 text-amber-600 dark:text-amber-400">{pendingAdmins.length}</p>
            </div>
            <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-500">
              <Clock className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Pending Approval Banner */}
        {pendingAdmins.length > 0 && (
          <div className="ios-card p-4 border-amber-500/30 bg-amber-500/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-500/15 text-amber-500 shrink-0">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="font-bold text-sm">يوجد {pendingAdmins.length} حساب بانتظار موافقتك للتفعيل</p>
                <p className="text-xs text-muted-foreground">
                  {pendingAdmins.map((p) => p.name || p.email).join("، ")}
                </p>
              </div>
            </div>
            <Button size="sm" variant="outline" onClick={() => setStatusFilter("pending")}>
              عرض الطلبات المعلقة
            </Button>
          </div>
        )}

        {/* Search & Filter Tabs */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="ابحث بالاسم، البريد، أو الدور..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 rounded-2xl bg-card"
            />
          </div>

          <TelegramFolderTabs
            layoutId="admins-filter-tabs"
            value={statusFilter}
            onChange={setStatusFilter}
            items={[
              { value: "all", label: "الكل", count: admins.length },
              { value: "active", label: "مفعّل", count: activeCount },
              { value: "pending", label: "بانتظار التفعيل", count: pendingAdmins.length },
            ]}
          />
        </div>

        {/* Admins Grid */}
        {loading ? (
          <CardGridSkeleton count={4} />
        ) : filtered.length === 0 ? (
          <div className="ios-card p-12 text-center text-muted-foreground">لا توجد حسابات مطابقة</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((admin, index) => {
              const isSelf = admin.id === user?.uid
              const isBusy = updatingId === admin.id
              return (
                <AppleCardMotion key={admin.id} index={index} className="ios-card p-5 flex flex-col justify-between gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="relative w-12 h-12 rounded-2xl bg-primary/15 text-primary font-bold flex items-center justify-center shrink-0 text-lg">
                        {(admin.name || admin.email || "م")[0]?.toUpperCase()}
                        <span
                          className={`absolute -bottom-0.5 -left-0.5 size-3.5 rounded-full border-2 border-card ${
                            admin.is_active ? "bg-emerald-500" : "bg-amber-500"
                          }`}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-base truncate">{admin.name || "بدون اسم"}</span>
                          {isSelf && <Badge variant="outline">حسابك</Badge>}
                          {admin.role === "super_admin" && (
                            <Badge className="bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/20 gap-1">
                              <Crown className="h-3 w-3" />
                              مدير عام
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground truncate">{admin.email}</p>
                      </div>
                    </div>

                    <Badge variant={admin.is_active ? "default" : "secondary"}>
                      {admin.is_active ? "مفعّل" : "معلّق"}
                    </Badge>
                  </div>

                  {/* Controls Row */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border">
                    <div className="flex items-center gap-2.5 flex-1 min-w-[160px]">
                      <Select
                        disabled={isSelf || isBusy || !canManageAdmins || (admin.role === "super_admin" && adminProfile?.role !== "super_admin")}
                        value={admin.role || (admin.is_active ? "admin" : "pending")}
                        onValueChange={(val) => handleRoleChange(admin, val)}
                      >
                        <SelectTrigger className="h-9 rounded-xl">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="super_admin">مدير عام</SelectItem>
                          <SelectItem value="admin">مشرف</SelectItem>
                          <SelectItem value="editor">محرر محتوى</SelectItem>
                          <SelectItem value="pending">معلّق</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-secondary/60">
                        {isBusy ? (
                          <Loader2 className="h-4 w-4 animate-spin text-primary" />
                        ) : (
                          <Switch
                            disabled={isSelf || !canManageAdmins || (admin.role === "super_admin" && adminProfile?.role !== "super_admin")}
                            checked={Boolean(admin.is_active)}
                            onCheckedChange={(checked) => handleToggleActive(admin, checked)}
                            aria-label={`تفعيل أو تعطيل ${admin.name || admin.email}`}
                          />
                        )}
                        <span className="text-xs text-muted-foreground">{admin.is_active ? "نشط" : "معطّل"}</span>
                      </div>

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDetailAdmin(admin)}
                        aria-label="عرض التفاصيل"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>

                      {!isSelf && canManageAdmins && (admin.role !== "super_admin" || adminProfile?.role === "super_admin") && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => setDeleteTarget(admin)}
                          aria-label="حذف المشرف"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </AppleCardMotion>
              )
            })}
          </div>
        )}
      </div>

      {/* Invite Admin Popup */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>دعوة مشرف جديد</DialogTitle>
            <DialogDescription>
              أرسل رابط التسجيل الآمن للمشرف الجديد؛ سيظهر طلبه هنا بحالة "بانتظار التفعيل" حتى توافق عليه وتحدد دوره.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-3.5 rounded-2xl bg-secondary/60 border border-border flex items-center justify-between gap-2">
              <span className="text-xs font-mono ltr truncate">
                {typeof window !== "undefined" ? `${window.location.origin}/auth/sign-up/` : "/auth/sign-up/"}
              </span>
              <Button size="sm" onClick={copySignUpLink}>
                {copied ? <Check className="h-4 w-4 ml-1" /> : <Copy className="h-4 w-4 ml-1" />}
                {copied ? "تم النسخ" : "نسخ الرابط"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Admin Details Popup */}
      <Dialog open={Boolean(detailAdmin)} onOpenChange={(open) => !open && setDetailAdmin(null)}>
        <DialogContent>
          {detailAdmin && (
            <>
              <DialogHeader>
                <DialogTitle>{detailAdmin.name || "تفاصيل المشرف"}</DialogTitle>
                <DialogDescription>{detailAdmin.email}</DialogDescription>
              </DialogHeader>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between p-3 rounded-xl bg-secondary/50">
                  <span className="text-muted-foreground">الحالة</span>
                  <Badge variant={detailAdmin.is_active ? "default" : "secondary"}>
                    {detailAdmin.is_active ? "مفعّل" : "بانتظار التفعيل"}
                  </Badge>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-secondary/50">
                  <span className="text-muted-foreground">الدور</span>
                  <span className="font-semibold">{ROLE_LABELS[detailAdmin.role] || detailAdmin.role}</span>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-secondary/50 gap-3">
                  <span className="text-muted-foreground shrink-0">معرّف Firebase</span>
                  <span className="font-mono text-xs ltr truncate">{detailAdmin.user_id || detailAdmin.id}</span>
                </div>
                {detailAdmin.created_at && (
                  <div className="flex justify-between p-3 rounded-xl bg-secondary/50">
                    <span className="text-muted-foreground">تاريخ التسجيل</span>
                    <span className="ltr text-xs">{new Date(detailAdmin.created_at).toLocaleString("ar-EG")}</span>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="حذف سجل المشرف"
        description={`هل أنت متأكد من حذف سجل "${deleteTarget?.name || deleteTarget?.email}"؟ لن يتمكن من الوصول إلى لوحة التحكم.`}
        loading={deleting}
        onConfirm={handleDelete}
      />
    </DashboardLayout>
  )
}
