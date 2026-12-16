"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Globe, EyeOff, Trash2, X, CheckSquare } from "lucide-react"

interface BulkActionsBarProps {
  selectedCount: number
  onClear: () => void
  onPublishSelected?: () => void
  onUnpublishSelected?: () => void
  onDeleteSelected?: () => void
  busy?: boolean
}

export function BulkActionsBar({
  selectedCount,
  onClear,
  onPublishSelected,
  onUnpublishSelected,
  onDeleteSelected,
  busy = false,
}: BulkActionsBarProps) {
  return (
    <AnimatePresence>
      {selectedCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          className="ios-card p-3 px-4 border-primary/40 bg-primary/8 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-primary">
            <CheckSquare className="h-4 w-4" />
            <span>تم تحديد {selectedCount} عنصر</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onPublishSelected && (
              <Button size="sm" variant="outline" disabled={busy} onClick={onPublishSelected}>
                <Globe className="h-3.5 w-3.5 ml-1 text-primary" />
                نشر المحدد
              </Button>
            )}
            {onUnpublishSelected && (
              <Button size="sm" variant="outline" disabled={busy} onClick={onUnpublishSelected}>
                <EyeOff className="h-3.5 w-3.5 ml-1" />
                تحويل لمسودة
              </Button>
            )}
            {onDeleteSelected && (
              <Button size="sm" variant="destructive" disabled={busy} onClick={onDeleteSelected}>
                <Trash2 className="h-3.5 w-3.5 ml-1" />
                حذف المحدد
              </Button>
            )}
            <Button size="icon" variant="ghost" onClick={onClear} title="إلغاء التحديد">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
