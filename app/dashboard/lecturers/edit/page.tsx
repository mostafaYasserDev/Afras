"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import LecturerForm from "@/components/lecturer-form"
import { COLLECTIONS, getDocument } from "@/lib/firebase/db"
import { Loader2 } from "lucide-react"

function EditLecturerContent() {
  const searchParams = useSearchParams()
  const id = searchParams.get("id")
  const [lecturer, setLecturer] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }
    getDocument(COLLECTIONS.LECTURERS, id)
      .then(setLecturer)
      .catch((err) => console.error("Failed to fetch lecturer:", err))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!lecturer) {
    return <p className="text-center text-muted-foreground py-12">لم يتم العثور على المحاضر</p>
  }

  return <LecturerForm mode="edit" lecturer={lecturer} />
}

export default function EditLecturerPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <EditLecturerContent />
      </Suspense>
    </DashboardLayout>
  )
}
