"use client"

import { useEffect, useState, useCallback } from "react"
import DashboardLayout from "@/components/dashboard-layout"
import LecturersView, { type Lecturer } from "@/components/lecturers-view"
import { COLLECTIONS, listDocuments } from "@/lib/firebase/db"
import { CardGridSkeleton } from "@/components/ui/motion"

export default function LecturersPage() {
  const [lecturers, setLecturers] = useState<Lecturer[]>([])
  const [loading, setLoading] = useState(true)

  const loadLecturers = useCallback(async () => {
    try {
      const docs = await listDocuments<Lecturer>(COLLECTIONS.LECTURERS, {
        orderByField: "created_at",
        orderDirection: "desc",
      })
      setLecturers(docs)
    } catch (err) {
      console.error("Failed to fetch lecturers:", err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadLecturers()
  }, [loadLecturers])

  return (
    <DashboardLayout>
      {loading ? (
        <CardGridSkeleton count={6} />
      ) : (
        <LecturersView
          lecturers={lecturers}
          onReload={loadLecturers}
          onDeleted={(id) => setLecturers((prev) => prev.filter((l) => l.id !== id))}
        />
      )}
    </DashboardLayout>
  )
}
