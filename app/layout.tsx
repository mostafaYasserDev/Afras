import type React from "react"
import type { Metadata } from "next"
import { Zain } from "next/font/google"
import "./globals.css"

const zain = Zain({
  subsets: ["arabic", "latin"],
  weight: ["200", "300", "400", "700", "800", "900"],
  display: "swap",
  variable: "--font-zain",
})

export const metadata: Metadata = {
  title: "لوحة تحكم أفراس الإدارية",
  description: "نظام إدارة المحتوى التعليمي لأفراس",
  icons: {
    icon: "/Logo.svg",
  },
}

import { AuthProvider } from "@/components/auth-provider"

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ar" dir="rtl" className={zain.variable}>
      <body className="font-sans antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  )
}
