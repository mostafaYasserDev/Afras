import Image from "next/image"

interface LogoProps {
  className?: string
  width?: number
  height?: number
}

export function Logo({ className = "", width = 40, height = 40 }: LogoProps) {
  return (
    <div className={`flex items-center ${className}`}>
      <div 
        className="bg-white rounded-lg p-2 ml-3"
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
      <span className="text-white text-xl font-bold" style={{ fontFamily: 'Zain, sans-serif' }}>أفراس</span>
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