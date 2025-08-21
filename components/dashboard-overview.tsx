"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, Users, FileText, MessageSquare, ImageIcon, TrendingUp } from "lucide-react"
import { TrackLogo } from "@/components/ui/track-logo"

const stats = [
  {
    title: "إجمالي الدورات",
    value: "24",
    description: "دورة نشطة",
    icon: BookOpen,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
  },
  {
    title: "المحاضرين",
    value: "8",
    description: "محاضر مسجل",
    icon: Users,
    color: "text-green-600",
    bgColor: "bg-green-50",
  },
  {
    title: "المقالات",
    value: "156",
    description: "مقال منشور",
    icon: FileText,
    color: "text-purple-600",
    bgColor: "bg-purple-50",
  },
  {
    title: "الحوارات",
    value: "12",
    description: "جلسة حوارية",
    icon: MessageSquare,
    color: "text-orange-600",
    bgColor: "bg-orange-50",
  },
  {
    title: "المكتبة الإعلامية",
    value: "89",
    description: "ملف إعلامي",
    icon: ImageIcon,
    color: "text-teal-600",
    bgColor: "bg-teal-50",
  },
  {
    title: "النمو الشهري",
    value: "+12%",
    description: "زيادة في المحتوى",
    icon: TrendingUp,
    color: "text-indigo-600",
    bgColor: "bg-indigo-50",
  },
]

const learningTracks = [
  { id: 1, name: "زاد الركب", color: "#194569", courses: 4 },
  { id: 2, name: "الأجدل", color: "#400d12", courses: 3 },
  { id: 3, name: "السكب", color: "#00441f", courses: 5 },
  { id: 4, name: "مجلة المرتجز", color: "#58595b", courses: 6 },
  { id: 5, name: "فاتح", color: "#625ac4", courses: 3 },
  { id: 6, name: "جناح", color: "#229799", courses: 3 },
]

const recentActivity = [
  {
    type: "course",
    title: "تم إضافة دورة جديدة: مقدمة في الشعر العربي",
    time: "منذ ساعتين",
    icon: BookOpen,
    color: "text-blue-600",
  },
  {
    type: "article",
    title: "تم نشر مقال: تطور الأدب العربي المعاصر",
    time: "منذ 4 ساعات",
    icon: FileText,
    color: "text-purple-600",
  },
  {
    type: "lecturer",
    title: "تم تسجيل محاضر جديد: د. أحمد محمد",
    time: "منذ 6 ساعات",
    icon: Users,
    color: "text-green-600",
  },
  {
    type: "dialogue",
    title: "تم جدولة جلسة حوارية: الأدب والهوية",
    time: "منذ يوم واحد",
    icon: MessageSquare,
    color: "text-orange-600",
  },
]

export default function DashboardOverview() {
  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-[#111812] to-[#1a2a1a] rounded-lg p-6 text-white">
        <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: 'Zain, sans-serif' }}>مرحباً بك في لوحة التحكم</h1>
        <p className="text-lg text-gray-200" style={{ fontFamily: 'Zain, sans-serif' }}>إدارة المحتوى التعليمي والمسارات الأكاديمية</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-gray-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-base font-medium text-gray-600" style={{ fontFamily: 'Zain, sans-serif' }}>{stat.title}</p>
                  <p className="text-3xl font-bold text-[#111812]" style={{ fontFamily: 'Zain, sans-serif' }}>{stat.value}</p>
                  <p className="text-sm text-gray-500" style={{ fontFamily: 'Zain, sans-serif' }}>{stat.description}</p>
                </div>
                <div className={`p-3 rounded-full ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Learning Tracks Overview */}
      <Card className="border-gray-200">
        <CardHeader>
          <CardTitle className="text-xl text-[#111812]" style={{ fontFamily: 'Zain, sans-serif' }}>المسارات التعليمية</CardTitle>
          <CardDescription className="text-base" style={{ fontFamily: 'Zain, sans-serif' }}>نظرة عامة على المسارات الستة الرئيسية</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {learningTracks.map((track) => (
              <div key={track.id} className="p-4 rounded-lg border border-gray-200 hover:shadow-md transition-shadow">
                <div className="flex items-center mb-3">
                  <TrackLogo 
                    trackName={track.name}
                    width={28}
                    height={28}
                    className="ml-3"
                  />
                  <h3 className="text-lg font-semibold text-[#111812]" style={{ fontFamily: 'Zain, sans-serif' }}>{track.name}</h3>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-base text-gray-500" style={{ fontFamily: 'Zain, sans-serif' }}>{track.courses} دورات</span>
                  <BookOpen className="h-4 w-4 text-gray-400" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
