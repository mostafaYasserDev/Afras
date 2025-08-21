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
  // شعار مسار فاتح
  "فاتح": "/[مسار] فاتح - 1 logo.svg",
  "جناح": "/جناح.svg",
  "الدبلومات الخاصة": "/دبلومات خاصة - 2 logo.svg",
}

export function TrackLogo({ trackName, className = "", width = 28, height = 28 }: TrackLogoProps) {
  const logoPath = trackLogos[trackName]

  if (!logoPath) {
    return (
      <div
        className={`rounded-full bg-white ${className}`}
        style={{ width, height }}
      />
    )
  }

  return (
    <div
      className={`bg-white rounded-lg p-2 ${className}`}
      style={{ width: width + 12, height: height + 12 }}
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

export function TrackLogoWithName({ trackName, className = "", logoWidth = 24, logoHeight = 24 }: TrackLogoProps & { logoWidth?: number; logoHeight?: number }) {
  return (
    <div className={`flex items-center ${className}`}>
      <TrackLogo 
        trackName={trackName} 
        width={logoWidth} 
        height={logoHeight}
        className="ml-2"
      />
      <span className="text-sm font-medium">{trackName}</span>
    </div>
  )
} 