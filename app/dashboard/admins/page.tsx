"use client"

import { useEffect, useState, useCallback } from "react"
import DashboardLayout from "@/components/dashboard-layout"
import { useAuth, type AdminUserProfile } from "@/components/auth-provider"
import { COLLECTIONS, deleteDocument, listDocuments, updateDocument } from "@/lib/firebase/db"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { TelegramFolderTabs } from "@/components/ui/tabs"
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog"
import { AppleCardMotion, CardGridSkeleton } from "@/components/ui/motion"
import { CheckCircle2, XCircle, Loader2, ShieldCheck, Search, Trash2 } from "lucide-react"
import { toast } from "sonner"

export default function AdminsPage() {
  const { user } = useAuth()
  const [admins, setAdmins] = useState<AdminUserProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<AdminUserProfile | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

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

  const toggleActive = async (admin: AdminUserProfile) => {
    setUpdatingId(admin.id)
    try {
      const nextActive = !admin.is_active
      await updateDocument(COLLECTIONS.ADMIN_USERS, admin.id, {
        is_active: nextActive,
        role: nextActive ? "admin" : "pending",
      })
      setAdmins((prev) =>
        prev.map((a) => (a.id === admin.id ? { ...a, is_active: nextActive, role: nextActive ? "admin" : "pending" } : a))
      )
      toast.success(nextActive ? `تم تفعيل حساب ${admin.name || admin.email}` : `تم تعطيل حساب ${admin.name || admin.email}`)
    } catch (error) {
      console.error("Failed to update admin status:", error)
      toast.error("تعذر تحديث حالة المشرف")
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

  const filtered = admins.filter((a) => {
    const matchesSearch =
      (a.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (a.email || "").toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && a.is_active) ||
      (statusFilter === "pending" && !a.is_active)
    return matchesSearch && matchesStatus
  })

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <ShieldCheck className="h-7 w-7 text-primary" />
              إدارة المشرفين
            </h1>
            <p className="text-muted-foreground mt-1">
              تفعيل الحسابات الجديدة وإدارة صلاحيات الدخول للوحة التحكم
            </p>
          </div>
          <TelegramFolderTabs
            layoutId="admins-filter-tabs"
            value={statusFilter}
            onChange={setStatusFilter}
            items={[
              { value: "all", label: "الكل", count: admins.length },
              { value: "active", label: "مفعّل", count: admins.filter((a) => a.is_active).length },
              { value: "pending", label: "بانتظار التفعيل", count: admins.filter((a) => !a.is_active).length },
            ]}
          />
        </div>

        <div className="relative max-w-md">
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="ابحث بالاسم أو البريد الإلكتروني..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pr-10 rounded-2xl bg-card"
          />
        </div>

        {loading ? (
          <CardGridSkeleton count={3} />
        ) : filtered.length === 0 ? (
          <div className="ios-card p-12 text-center text-muted-foreground">
            لا توجد حسابات مطابقة
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((admin, index) => {
              const isSelf = admin.id === user?.uid
              return (
                <AppleCardMotion key={admin.id} index={index} className="ios-card p-5 flex flex-col justify-between gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-full bg-primary/15 text-primary font-bold flex items-center justify-center shrink-0">
                        {(admin.name || admin.email || "م")[0]?.toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold truncate">{admin.name || "بدون اسم"}</span>
                          {isSelf && <Badge variant="outline">حسابك</Badge>}
                        </div>
                        <p className="text-sm text-muted-foreground truncate">{admin.email}</p>
                      </div>
                    </div>
                    <Badge variant={admin.is_active ? "default" : "secondary"}>
                      {admin.is_active ? "مفعّل" : "بانتظار التفعيل"}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-border">
                    <Button
                      variant={admin.is_active ? "outline" : "default"}
                      size="sm"
                      disabled={isSelf || updatingId === admin.id}
                      onClick={() => toggleActive(admin)}
                    >
                      {updatingId === admin.id ? (
                        <Loader2 className="h-4 w-4 animate-spin ml-2" />
                      ) : admin.is_active ? (
                        <XCircle className="h-4 w-4 ml-2" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4 ml-2" />
                      )}
                      {admin.is_active ? "تعطيل الحساب" : "تفعيل المشرف"}
                    </Button>

                    {!isSelf && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={() => setDeleteTarget(admin)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </AppleCardMotion>
              )
            })}
          </div>
        )}
      </div>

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
