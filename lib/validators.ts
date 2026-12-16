import { z } from "zod"

const httpUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true
      try {
        const u = new URL(val)
        return u.protocol === "http:" || u.protocol === "https:"
      } catch {
        return false
      }
    },
    { message: "يرجى إدخال رابط صحيح يبدأ بـ http:// أو https://" }
  )

export function validateOptionalUrl(url: string | undefined | null, label = "الرابط"): string | null {
  if (!url || !url.trim()) return null
  const res = httpUrlSchema.safeParse(url)
  if (!res.success) {
    return `${label}: ${res.error.errors[0]?.message || "غير صالح"}`
  }
  return null
}

export function validateRequiredText(value: string | undefined | null, label: string): string | null {
  if (!value || !value.trim()) {
    return `${label} مطلوب`
  }
  return null
}
