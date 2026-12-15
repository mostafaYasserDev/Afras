"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import DialogueForm from "@/components/dialogue-form"
import { COLLECTIONS, getDocument, listDocuments } from "@/lib/firebase/db"
import { Loader2 } from "lucide-react"

function EditAjdalContent() {
  const searchParams = useSearchParams()
  const id = searchParams.get("id")
  const [session, setSession] = useState<any>(null)
  const [lecturers, setLecturers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }
    Promise.all([
      getDocument(COLLECTIONS.AJDAL_MEETINGS, id),
      listDocuments<any>(COLLECTIONS.LECTURERS, { whereField: "is_active", whereValue: true }),
    ])
      .then(([meeting, lecs]) => {
        setSession(meeting)
        setLecturers(lecs.sort((a, b) => (a.name || "").localeCompare(b.name || "")))
      })
      .catch((err) => console.error("Failed to fetch ajdal meeting:", err))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!session) {
    return <p className="text-center text-muted-foreground py-12">لم يتم العثور على اللقاء</p>
  }

  return <DialogueForm mode="edit" session={session} lecturers={lecturers} tracks={[]} />
}

export default function EditAjdalPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <EditAjdalContent />
      </Suspense>
    </DashboardLayout>
  )
}
