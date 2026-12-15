"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { FirebaseNotConfiguredNotice } from "@/components/auth-guard"
import { Loader2 } from "lucide-react"

export default function Home() {
  const { user, loading, configured } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!configured || loading) return
    if (user) {
      router.replace("/dashboard")
    } else {
      router.replace("/auth/login")
    }
  }, [configured, loading, user, router])

  if (!configured) {
    return <FirebaseNotConfiguredNotice />
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  )
}
