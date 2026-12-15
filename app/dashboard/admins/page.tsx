"use client"

import { useEffect, useState, useCallback } from "react"
import DashboardLayout from "@/components/dashboard-layout"
import { useAuth, type AdminUserProfile } from "@/components/auth-provider"
import { COLLECTIONS, listDocuments, updateDocument } from "@/lib/firebase/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, XCircle, Loader2, ShieldCheck } from "lucide-react"

export default function AdminsPage() {
  const { user } = useAuth()
  const [admins, setAdmins] = useState<AdminUserProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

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
      await fetchAdmins()
    } catch (error) {
      console.error("Failed to update admin status:", error)
      alert("تعذر تحديث حالة المشرف")
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">إدارة المشرفين</h1>
          <p className="text-muted-foreground">تفعيل الحسابات الجديدة وإدارة صلاحيات الدخول للوحة التحكم</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" />
              قائمة الحسابات المسجلة
            </CardTitle>
            <CardDescription>أي حساب جديد يبدأ بحالة معطّلة حتى يتم تفعيله من قِبل مشرف نشط</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : admins.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">لا توجد حسابات مسجلة حالياً</p>
            ) : (
              <div className="space-y-3">
                {admins.map((admin) => {
                  const isSelf = admin.id === user?.uid
                  return (
                    <div
                      key={admin.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border rounded-lg"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">{admin.name || "بدون اسم"}</span>
                          <Badge variant={admin.is_active ? "default" : "secondary"}>
                            {admin.is_active ? "مفعّل" : "بانتظار التفعيل"}
                          </Badge>
                          {isSelf && <Badge variant="outline">حسابك الحالي</Badge>}
                        </div>
                        <p className="text-sm text-muted-foreground">{admin.email}</p>
                      </div>

                      <Button
                        variant={admin.is_active ? "destructive" : "default"}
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
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
