import Image from "next/image"

interface LogoProps {
  className?: string
  width?: number
  height?: number
}

export function Logo({ className = "", width = 34, height = 34 }: LogoProps) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="relative flex items-center justify-center shrink-0" style={{ width, height }}>
        <Image
          src="/Logo.svg"
          alt="أفراس"
          width={width}
          height={height}
          className="w-full h-full object-contain dark:invert dark:brightness-200 transition-all duration-300"
        />
      </div>
      <span className="text-foreground text-xl font-bold tracking-tight">أفراس</span>
    </div>
  )
}

export function LogoOnly({ className = "", width = 40, height = 40 }: LogoProps) {
  return (
    <div className={`relative flex items-center justify-center shrink-0 ${className}`} style={{ width, height }}>
      <Image
        src="/Logo.svg"
        alt="أفراس"
        width={width}
        height={height}
        className="w-full h-full object-contain dark:invert dark:brightness-200 transition-all duration-300"
      />
    </div>
  )
}
