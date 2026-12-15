"use client"

import DashboardLayout from "@/components/dashboard-layout"
import MediaForm from "@/components/media-form"

export default function AddMediaPage() {
  return (
    <DashboardLayout>
      <MediaForm mode="add" />
    </DashboardLayout>
  )
}
