"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import MediaForm from "@/components/media-form"
import { COLLECTIONS, getDocument } from "@/lib/firebase/db"
import { Loader2 } from "lucide-react"

function EditMediaContent() {
  const searchParams = useSearchParams()
  const id = searchParams.get("id")
  const [mediaItem, setMediaItem] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }
    getDocument(COLLECTIONS.MEDIA_LIBRARY, id)
      .then(setMediaItem)
      .catch((err) => console.error("Failed to fetch media item:", err))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!mediaItem) {
    return <p className="text-center text-muted-foreground py-12">لم يتم العثور على الملف الإعلامي</p>
  }

  return <MediaForm mode="edit" mediaItem={mediaItem} />
}

export default function EditMediaPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <EditMediaContent />
      </Suspense>
    </DashboardLayout>
  )
}
