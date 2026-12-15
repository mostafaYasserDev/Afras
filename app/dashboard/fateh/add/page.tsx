"use client"

import { useEffect, useState } from "react"
import DashboardLayout from "@/components/dashboard-layout"
import FatehContentForm from "@/components/fateh-content-form"
import { COLLECTIONS, listDocuments } from "@/lib/firebase/db"
import { Loader2 } from "lucide-react"

export default function AddFatehContentPage() {
  const [lecturers, setLecturers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    listDocuments<any>(COLLECTIONS.LECTURERS, { whereField: "is_active", whereValue: true })
      .then((docs) => setLecturers(docs.sort((a, b) => (a.name || "").localeCompare(b.name || ""))))
      .catch((err) => console.error("Failed to load lecturers:", err))
      .finally(() => setLoading(false))
  }, [])

  return (
    <DashboardLayout>
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <FatehContentForm lecturers={lecturers} mode="add" />
      )}
    </DashboardLayout>
  )
}
