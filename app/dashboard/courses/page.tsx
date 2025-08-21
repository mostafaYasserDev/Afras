import { isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export default async function CoursesLegacyRedirect() {
  if (!isSupabaseConfigured) {
    return redirect("/auth/login")
  }
  redirect("/dashboard/zad-alrakb")
}
