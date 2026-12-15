"use client"

import DashboardLayout from "@/components/dashboard-layout"
import CourseForm from "@/components/course-form"

export default function AddZadAlrakbCoursePage() {
  return (
    <DashboardLayout>
      <CourseForm tracks={[]} />
    </DashboardLayout>
  )
}
