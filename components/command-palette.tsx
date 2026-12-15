"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  BookOpen,
  FileText,
  GraduationCap,
  Home,
  ImageIcon,
  MessageSquare,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Layers,
  Globe,
} from "lucide-react"

interface CommandItem {
  label: string
  category: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

const COMMAND_ITEMS: CommandItem[] = [
  { label: "واجهة الموقع العام (للزوار)", category: "التنقل", href: "/", icon: Globe },
  { label: "الرئيسية (لوحة التحكم)", category: "التنقل", href: "/dashboard", icon: Home },
  { label: "إدارة المسارات التعليمية", category: "الإدارة", href: "/dashboard/tracks", icon: Layers },
  { label: "دورات زاد الركب", category: "المسارات", href: "/dashboard/zad-alrakb", icon: BookOpen },
  { label: "لقاءات الأجدل", category: "المسارات", href: "/dashboard/ajdal", icon: MessageSquare },
  { label: "مسار السكب", category: "المسارات", href: "/dashboard/track?slug=alsakb", icon: BookOpen },
  { label: "مجلة المرتجز", category: "المسارات", href: "/dashboard/mortajez", icon: FileText },
  { label: "مسار فاتح", category: "المسارات", href: "/dashboard/fateh", icon: Sparkles },
  { label: "مسار جناح", category: "المسارات", href: "/dashboard/track?slug=janah", icon: BookOpen },
  { label: "الدبلومات الخاصة", category: "المسارات", href: "/dashboard/diplomas", icon: GraduationCap },
  { label: "المحاضرون", category: "الإدارة", href: "/dashboard/lecturers", icon: Users },
  { label: "المكتبة الإعلامية", category: "الإدارة", href: "/dashboard/media", icon: ImageIcon },
  { label: "إدارة المشرفين", category: "الإدارة", href: "/dashboard/admins", icon: ShieldCheck },
  { label: "إضافة دورة زاد الركب", category: "إجراء سريع", href: "/dashboard/zad-alrakb/add", icon: Plus },
  { label: "إضافة لقاء الأجدل", category: "إجراء سريع", href: "/dashboard/ajdal/add", icon: Plus },
  { label: "إضافة مقال المرتجز", category: "إجراء سريع", href: "/dashboard/mortajez/add", icon: Plus },
  { label: "إضافة تفريغ المرتجز", category: "إجراء سريع", href: "/dashboard/mortajez/add?type=transcript", icon: Plus },
  { label: "إضافة محتوى فاتح", category: "إجراء سريع", href: "/dashboard/fateh/add", icon: Plus },
  { label: "إضافة دبلومة خاصة", category: "إجراء سريع", href: "/dashboard/diplomas/add", icon: Plus },
  { label: "إضافة محاضر جديد", category: "إجراء سريع", href: "/dashboard/lecturers/add", icon: Plus },
  { label: "إضافة ملف إعلامي", category: "إجراء سريع", href: "/dashboard/media/add", icon: Plus },
]

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const [query, setQuery] = useState("")

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        onOpenChange(!open)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, onOpenChange])

  const filtered = COMMAND_ITEMS.filter(
    (item) =>
      item.label.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 overflow-hidden max-w-lg">
        <DialogHeader className="sr-only">
          <DialogTitle>البحث السريع</DialogTitle>
          <DialogDescription>ابحث للانتقال السريع بين المسارات والإجراءات</DialogDescription>
        </DialogHeader>
        <div className="flex items-center border-b border-border px-4 py-3 gap-3">
          <Search className="h-5 w-5 text-muted-foreground shrink-0" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن مسار، صفحة، أو إجراء سريع..."
            className="border-0 shadow-none focus-visible:ring-0 px-0 bg-transparent text-base"
          />
        </div>
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-8">لا توجد نتائج مطابقة</p>
          ) : (
            filtered.map((item) => (
              <button
                key={item.href}
                type="button"
                onClick={() => {
                  onOpenChange(false)
                  setQuery("")
                  router.push(item.href)
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm hover:bg-accent hover:text-accent-foreground transition-colors text-right"
              >
                <span className="flex items-center gap-3 font-medium">
                  <item.icon className="h-4 w-4 text-primary" />
                  {item.label}
                </span>
                <span className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
                  {item.category}
                </span>
              </button>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
