"use client"

import type React from "react"
import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, LogOut, ShieldAlert, Clock } from "lucide-react"

export function FirebaseNotConfiguredNotice() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="max-w-lg w-full">
        <CardHeader className="text-center">
          <div className="mx-auto w-20 h-20 bg-primary rounded-full flex items-center justify-center mb-4">
            <span className="text-primary-foreground text-xl font-bold">أفراس</span>
          </div>
          <CardTitle className="text-2xl">يرجى إعداد Firebase للبدء</CardTitle>
          <CardDescription>
            أضف متغيرات بيئة Firebase في ملف <code className="px-1 py-0.5 bg-muted rounded">.env.local</code>{" "}
            أو في إعدادات Cloudflare Pages ثم أعد تشغيل/بناء التطبيق.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2 text-center">
          <p>المتغيرات المطلوبة: NEXT_PUBLIC_FIREBASE_API_KEY, NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN, NEXT_PUBLIC_FIREBASE_PROJECT_ID</p>
        </CardContent>
      </Card>
    </div>
  )
}

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, adminProfile, loading, configured, signOut } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (configured && !loading && !user) {
      router.replace("/auth/login")
    }
  }, [configured, loading, user, router])

  if (!configured) {
    return <FirebaseNotConfiguredNotice />
  }

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p>جاري التحقق من الجلسة...</p>
        </div>
      </div>
    )
  }

  if (!adminProfile || !adminProfile.is_active) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="mx-auto w-14 h-14 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mb-3">
              {adminProfile ? <Clock className="h-7 w-7" /> : <ShieldAlert className="h-7 w-7" />}
            </div>
            <CardTitle className="text-xl">
              {adminProfile ? "الحساب بانتظار التفعيل" : "غير مصرح بالوصول"}
            </CardTitle>
            <CardDescription>
              {adminProfile
                ? `تم تسجيل حسابك (${user.email}) بنجاح، وهو الآن بانتظار موافقة وتفعيل أحد المشرفين الحاليين.`
                : `لم يتم العثور على سجل صلاحية لحسابك (${user.email}) في قائمة المشرفين.`}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Button
              variant="outline"
              onClick={async () => {
                await signOut()
                router.replace("/auth/login")
              }}
            >
              <LogOut className="h-4 w-4 ml-2" />
              تسجيل الخروج
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return <>{children}</>
}
