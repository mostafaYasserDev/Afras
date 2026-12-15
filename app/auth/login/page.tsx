"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import LoginForm from "@/components/login-form"
import { useAuth } from "@/components/auth-provider"
import { FirebaseNotConfiguredNotice } from "@/components/auth-guard"
import { Loader2 } from "lucide-react"

export default function LoginPage() {
  const { user, loading, configured } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (configured && !loading && user) {
      router.replace("/dashboard")
    }
  }, [configured, loading, user, router])

  if (!configured) {
    return <FirebaseNotConfiguredNotice />
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8">
      <LoginForm />
    </div>
  )
}
