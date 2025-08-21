"use client"

import { useActionState } from "react"
import { useFormStatus } from "react-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, UserPlus, Mail } from "lucide-react"
import { signUp } from "@/lib/actions"
import Link from "next/link"

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <Button
      type="submit"
      disabled={pending}
      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-6 text-lg font-medium rounded-lg h-[60px]"
    >
      {pending ? (
        <>
          <Loader2 className="ml-2 h-4 w-4 animate-spin" />
          جاري إنشاء الحساب...
        </>
      ) : (
        <>
          <UserPlus className="ml-2 h-4 w-4" />
          إنشاء حساب جديد
        </>
      )}
    </Button>
  )
}

export default function SignUpForm() {
  const [state, formAction] = useActionState(signUp, null)

  return (
    <div className="w-full max-w-md space-y-8">
      {/* Afras Logo */}
      <div className="text-center">
        <div className="mx-auto w-24 h-24 bg-primary rounded-full flex items-center justify-center mb-6">
          <span className="text-primary-foreground text-2xl font-bold">أفراس</span>
        </div>
        <h1 className="text-3xl font-bold text-foreground mb-2">انضم إلينا</h1>
        <p className="text-muted-foreground">أنشئ حساباً جديداً للوصول إلى لوحة التحكم</p>
      </div>

      <Card className="border-border">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl text-center">إنشاء حساب جديد</CardTitle>
          <CardDescription className="text-center">أدخل بياناتك لإنشاء حساب إداري</CardDescription>
        </CardHeader>
        <CardContent>
          {state?.success ? (
            <div className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <Mail className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">تم إرسال رسالة التأكيد</h3>
              <p className="text-muted-foreground text-sm">
                تم إرسال رسالة تأكيد إلى بريدك الإلكتروني. يرجى فتح الرسالة والنقر على رابط التأكيد لتفعيل حسابك.
              </p>
              <Link
                href="/auth/login"
                className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2"
              >
                العودة لتسجيل الدخول
              </Link>
            </div>
          ) : (
            <form action={formAction} className="space-y-6">
              {state?.error && (
                <div className="bg-destructive/10 border border-destructive/50 text-destructive px-4 py-3 rounded-md text-sm">
                  {state.error}
                </div>
              )}

              <div className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="name" className="block text-sm font-medium text-foreground">
                    الاسم الكامل
                  </label>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="أدخل اسمك الكامل"
                    required
                    className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="email" className="block text-sm font-medium text-foreground">
                    البريد الإلكتروني
                  </label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="admin@afras.com"
                    required
                    className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="password" className="block text-sm font-medium text-foreground">
                    كلمة المرور
                  </label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="أدخل كلمة مرور قوية"
                    required
                    minLength={6}
                    className="bg-input border-border text-foreground"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-foreground">
                    تأكيد كلمة المرور
                  </label>
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    placeholder="أعد إدخال كلمة المرور"
                    required
                    minLength={6}
                    className="bg-input border-border text-foreground"
                  />
                </div>
              </div>

              <SubmitButton />

              <div className="text-center">
                <p className="text-sm text-muted-foreground">
                  لديك حساب بالفعل؟{" "}
                  <Link href="/auth/login" className="font-medium text-primary hover:underline">
                    سجل دخولك هنا
                  </Link>
                </p>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
