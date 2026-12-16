"use client"

import { useState, useEffect } from "react"
import { Video, Headphones, FileText, ExternalLink, BookOpen } from "lucide-react"
import { TelegramFolderTabs } from "@/components/ui/tabs"

interface MediaViewerProps {
  title: string
  videoUrl?: string | null
  audioUrl?: string | null
  documentUrl?: string | null
  transcript?: string | null
  accentColor?: string
}

function getEmbedVideoInfo(url: string): { kind: "iframe" | "video"; src: string } {
  const trimmed = url.trim()

  // YouTube
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  )
  if (ytMatch?.[1]) {
    return { kind: "iframe", src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0` }
  }

  // Vimeo
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vimeoMatch?.[1]) {
    return { kind: "iframe", src: `https://player.vimeo.com/video/${vimeoMatch[1]}` }
  }

  // Google Drive
  const driveMatch = trimmed.match(/drive\.google\.com\/file\/d\/([^/]+)/)
  if (driveMatch?.[1]) {
    return { kind: "iframe", src: `https://drive.google.com/file/d/${driveMatch[1]}/preview` }
  }

  return { kind: "video", src: trimmed }
}

function getEmbedDocUrl(url: string): string {
  const trimmed = url.trim()
  const driveMatch = trimmed.match(/drive\.google\.com\/file\/d\/([^/]+)/)
  if (driveMatch?.[1]) {
    return `https://drive.google.com/file/d/${driveMatch[1]}/preview`
  }
  if (/\.pdf($|\?)/i.test(trimmed)) {
    return `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(trimmed)}`
  }
  return trimmed
}

export function MediaViewer({
  title,
  videoUrl,
  audioUrl,
  documentUrl,
  transcript,
  accentColor = "#2aabee",
}: MediaViewerProps) {
  const hasMedia = Boolean(videoUrl || audioUrl)
  const hasTranscript = Boolean(transcript && transcript.trim().length > 0)
  const hasDoc = Boolean(documentUrl)

  const defaultTab = hasMedia ? "media" : hasTranscript ? "transcript" : hasDoc ? "document" : "none"
  const [activeTab, setActiveTab] = useState(defaultTab)

  useEffect(() => {
    setActiveTab(hasMedia ? "media" : hasTranscript ? "transcript" : hasDoc ? "document" : "none")
  }, [title, hasMedia, hasTranscript, hasDoc])

  if (defaultTab === "none") return null

  const tabs = [
    ...(hasMedia ? [{ value: "media", label: videoUrl ? "المشاهدة والاستماع" : "الاستماع الصوتي" }] : []),
    ...(hasTranscript ? [{ value: "transcript", label: "التفريغ / النص" }] : []),
    ...(hasDoc ? [{ value: "document", label: "المستند المرفق" }] : []),
  ]

  const videoInfo = videoUrl ? getEmbedVideoInfo(videoUrl) : null

  return (
    <div className="ios-card overflow-hidden">
      <div className="h-1 w-full" style={{ backgroundColor: accentColor }} />
      <div className="p-5 sm:p-6 space-y-5">
        {tabs.length > 1 && (
          <TelegramFolderTabs
            layoutId="media-viewer-tabs"
            value={activeTab}
            onChange={setActiveTab}
            items={tabs}
          />
        )}

        {activeTab === "media" && hasMedia && (
          <div className="space-y-4">
            {videoInfo && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                    <Video className="h-4 w-4 text-primary" />
                    مشغل الفيديو
                  </span>
                  <a
                    href={videoUrl!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-muted-foreground hover:text-primary inline-flex items-center gap-1"
                  >
                    <span>فتح المصدر</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-border shadow-inner">
                  {videoInfo.kind === "iframe" ? (
                    <iframe
                      src={videoInfo.src}
                      title={title}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <video src={videoInfo.src} controls playsInline className="w-full h-full" />
                  )}
                </div>
              </div>
            )}

            {audioUrl && (
              <div className="p-4 rounded-2xl bg-secondary/60 border border-border space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold flex items-center gap-2">
                    <Headphones className="h-4 w-4 text-primary" />
                    التسجيل الصوتي: {title}
                  </span>
                  <a
                    href={audioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-muted-foreground hover:text-primary inline-flex items-center gap-1"
                  >
                    <span>تنزيل</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <audio controls src={audioUrl} className="w-full" />
              </div>
            )}
          </div>
        )}

        {activeTab === "transcript" && hasTranscript && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-primary">
              <BookOpen className="h-4 w-4" />
              <span>النص الكامل</span>
            </div>
            <div className="p-5 rounded-2xl bg-secondary/40 border border-border whitespace-pre-wrap leading-loose text-foreground text-base">
              {transcript}
            </div>
          </div>
        )}

        {activeTab === "document" && hasDoc && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                عارض المستند
              </span>
              <a
                href={documentUrl!}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary hover:underline inline-flex items-center gap-1"
              >
                <span>فتح في نافذة جديدة</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
            <div className="w-full h-[520px] rounded-2xl overflow-hidden border border-border bg-secondary/30">
              <iframe src={getEmbedDocUrl(documentUrl!)} title={title} className="w-full h-full border-0" />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
