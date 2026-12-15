import Image from "next/image"

interface TrackLogoProps {
  trackName: string
  className?: string
  width?: number
  height?: number
}

const trackLogos: Record<string, string> = {
  "زاد الركب": "/زاد الركب.svg",
  "الأجدل": "/الأجدل.svg",
  "السكب": "/السكب.svg",
  "مجلة المرتجز": "/المرتجز.svg",
  "فاتح": "/[مسار] فاتح - 1 logo.svg",
  "جناح": "/جناح.svg",
  "الدبلومات الخاصة": "/دبلومات خاصة - 2 logo.svg",
}

export function TrackLogo({ trackName, className = "", width = 28, height = 28 }: TrackLogoProps) {
  const logoPath = trackLogos[trackName]

  if (!logoPath) {
    return (
      <div
        className={`rounded-xl bg-primary/15 border border-primary/20 flex items-center justify-center text-primary font-bold text-xs shrink-0 ${className}`}
        style={{ width: width + 8, height: height + 8 }}
      >
        {(trackName || "م")[0]}
      </div>
    )
  }

  return (
    <div
      className={`bg-white/95 rounded-xl p-1.5 shadow-xs ring-1 ring-black/5 flex items-center justify-center shrink-0 ${className}`}
      style={{ width: width + 8, height: height + 8 }}
    >
      <Image
        src={encodeURI(logoPath)}
        alt={trackName}
        width={width}
        height={height}
        className="w-full h-full object-contain"
      />
    </div>
  )
}

export function TrackLogoWithName({
  trackName,
  className = "",
  logoWidth = 24,
  logoHeight = 24,
}: TrackLogoProps & { logoWidth?: number; logoHeight?: number }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <TrackLogo trackName={trackName} width={logoWidth} height={logoHeight} />
      <span className="text-sm font-medium">{trackName}</span>
    </div>
  )
}
