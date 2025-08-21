import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import ArticlesView from "@/components/articles-view"

export default async function ArticlesLegacyRedirect() {
  if (!isSupabaseConfigured) {
    return redirect("/auth/login")
  }
  redirect("/dashboard/mortajez")
}
