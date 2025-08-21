import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export default async function AuthCallback({
  searchParams,
}: {
  searchParams?: { code?: string }
}) {
  const code = searchParams?.code

  if (code) {
    const supabase = await createClient()

    try {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code)

      if (error) {
        console.error("Auth callback error:", error)
        return redirect("/auth/login?error=callback_error")
      }

      if (data.user) {
        await supabase
          .from("admin_users")
          .upsert(
            {
              email: data.user.email as string,
              user_id: data.user.id,
              name: (data.user.user_metadata as any)?.name ?? null,
              role: "admin",
              is_active: true,
            },
            { onConflict: "email" }
          )
        return redirect("/dashboard")
      }
    } catch (error) {
      console.error("Auth callback error:", error)
      return redirect("/auth/login?error=callback_error")
    }
  }

  return redirect("/auth/login")
}
