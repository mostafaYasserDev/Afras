"use client"

import { useEffect, useState } from "react"
import DashboardLayout from "@/components/dashboard-layout"
import DialogueSessionsView from "@/components/dialogue-sessions-view"
import { COLLECTIONS, listDocuments } from "@/lib/firebase/db"
import { Loader2 } from "lucide-react"

export default function AjdalPage() {
  const [sessions, setSessions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [meetings, lecturers] = await Promise.all([
          listDocuments<any>(COLLECTIONS.AJDAL_MEETINGS, { orderByField: "meeting_date", orderDirection: "desc" }),
          listDocuments<any>(COLLECTIONS.LECTURERS),
        ])
        const lecturerMap = new Map(lecturers.map((l) => [l.id, l]))
        setSessions(
          meetings.map((m) => ({
            ...m,
            lecturers: m.lecturer_id && lecturerMap.has(m.lecturer_id) ? { name: lecturerMap.get(m.lecturer_id)!.name } : null,
          }))
        )
      } catch (err) {
        console.error("Failed to fetch ajdal meetings:", err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (
    <DashboardLayout>
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <DialogueSessionsView
          sessions={sessions}
          tracks={[]}
          selectedTrack="ajdal"
          onDeleted={(id) => setSessions((prev) => prev.filter((s) => s.id !== id))}
        />
      )}
    </DashboardLayout>
  )
}
