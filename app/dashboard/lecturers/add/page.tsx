"use client"

import DashboardLayout from "@/components/dashboard-layout"
import LecturerForm from "@/components/lecturer-form"

export default function AddLecturerPage() {
  return (
    <DashboardLayout>
      <LecturerForm mode="add" />
    </DashboardLayout>
  )
}
