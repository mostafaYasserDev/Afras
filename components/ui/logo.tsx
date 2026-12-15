import Image from "next/image"

interface LogoProps {
  className?: string
  width?: number
  height?: number
}

export function Logo({ className = "", width = 40, height = 40 }: LogoProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div
        className="bg-white rounded-xl p-1.5 shadow-xs border border-border/50 flex items-center justify-center"
        style={{ width: width + 10, height: height + 10 }}
      >
        <Image
          src="/Logo.svg"
          alt="أفراس"
          width={width}
          height={height}
          className="w-full h-full object-contain"
        />
      </div>
      <span className="text-foreground text-xl font-bold tracking-tight">أفراس</span>
    </div>
  )
}

export function LogoOnly({ className = "", width = 40, height = 40 }: LogoProps) {
  return (
    <div 
      className={`bg-white rounded-lg p-2 ${className}`}
      style={{ width: width + 16, height: height + 16 }}
    >
      <Image
        src="/Logo.svg"
        alt="أفراس"
        width={width}
        height={height}
        className="w-full h-full object-contain"
      />
    </div>
  )
} 