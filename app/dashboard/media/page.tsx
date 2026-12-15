"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import MediaLibraryView from "@/components/media-library-view"
import { COLLECTIONS, listDocuments } from "@/lib/firebase/db"
import { Loader2 } from "lucide-react"

function MediaPageContent() {
  const searchParams = useSearchParams()
  const selectedType = searchParams.get("type") || undefined
  const [mediaItems, setMediaItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    listDocuments<any>(COLLECTIONS.MEDIA_LIBRARY, {
      orderByField: "created_at",
      orderDirection: "desc",
    })
      .then(setMediaItems)
      .catch((err) => console.error("Failed to fetch media:", err))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <MediaLibraryView
      mediaItems={mediaItems}
      selectedType={selectedType}
      onDeleted={(id) => setMediaItems((prev) => prev.filter((item) => item.id !== id))}
    />
  )
}

export default function MediaPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <MediaPageContent />
      </Suspense>
    </DashboardLayout>
  )
}
