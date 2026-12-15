"use client"

import { useEffect, useState } from "react"
import DashboardLayout from "@/components/dashboard-layout"
import LecturersView from "@/components/lecturers-view"
import { COLLECTIONS, listDocuments } from "@/lib/firebase/db"
import { Loader2 } from "lucide-react"

interface LecturerRecord {
  id: string
  name: string
  bio: string
  photo_url: string
  email: string
  phone: string
  specialization: string
  created_at: string
}

export default function LecturersPage() {
  const [lecturers, setLecturers] = useState<LecturerRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    listDocuments<LecturerRecord>(COLLECTIONS.LECTURERS, {
      orderByField: "created_at",
      orderDirection: "desc",
    })
      .then(setLecturers)
      .catch((err) => console.error("Failed to fetch lecturers:", err))
      .finally(() => setLoading(false))
  }, [])

  return (
    <DashboardLayout>
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <LecturersView
          lecturers={lecturers}
          onDeleted={(id) => setLecturers((prev) => prev.filter((l) => l.id !== id))}
        />
      )}
    </DashboardLayout>
  )
}
