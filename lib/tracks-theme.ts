export interface TrackTheme {
  slug: string
  name: string
  color: string
  gradient: string
  softBg: string
  badgeClass: string
  tagline: string
}

export const TRACK_THEMES: Record<string, TrackTheme> = {
  "zad-alrakb": {
    slug: "zad-alrakb",
    name: "زاد الركب",
    color: "#194569",
    gradient: "from-[#194569] via-[#1f5582] to-[#12324d]",
    softBg: "bg-[#194569]/10 text-[#194569] dark:bg-[#2a6fa8]/20 dark:text-[#7cc4ff]",
    badgeClass: "bg-[#194569] text-white",
    tagline: "الدورات العلمية المرئية والصوتية مع التفريغات",
  },
  ajdal: {
    slug: "ajdal",
    name: "الأجدل",
    color: "#7a1c24",
    gradient: "from-[#400d12] via-[#68161e] to-[#2c090c]",
    softBg: "bg-[#7a1c24]/10 text-[#7a1c24] dark:bg-[#b8323e]/20 dark:text-[#ff9aa2]",
    badgeClass: "bg-[#7a1c24] text-white",
    tagline: "اللقاءات الحوارية والندوات الصوتية والمرئية",
  },
  alsakb: {
    slug: "alsakb",
    name: "السكب",
    color: "#0b6e35",
    gradient: "from-[#00441f] via-[#0b6e35] to-[#002b13]",
    softBg: "bg-[#0b6e35]/10 text-[#0b6e35] dark:bg-[#10994b]/20 dark:text-[#6ee7a0]",
    badgeClass: "bg-[#0b6e35] text-white",
    tagline: "المواد والسلاسل التعليمية في مسار السكب",
  },
  mortajez: {
    slug: "mortajez",
    name: "مجلة المرتجز",
    color: "#58595b",
    gradient: "from-[#3f4042] via-[#58595b] to-[#2c2d2e]",
    softBg: "bg-[#58595b]/12 text-[#3f4042] dark:bg-zinc-500/20 dark:text-zinc-200",
    badgeClass: "bg-[#58595b] text-white",
    tagline: "المقالات والأبحاث والتفريغات النصية",
  },
  fateh: {
    slug: "fateh",
    name: "فاتح",
    color: "#625ac4",
    gradient: "from-[#4a43a3] via-[#625ac4] to-[#363080]",
    softBg: "bg-[#625ac4]/12 text-[#625ac4] dark:bg-[#625ac4]/25 dark:text-[#b4afff]",
    badgeClass: "bg-[#625ac4] text-white",
    tagline: "اللقاءات والسلاسل القصصية والمحتوى المعرفي",
  },
  janah: {
    slug: "janah",
    name: "جناح",
    color: "#229799",
    gradient: "from-[#186e70] via-[#229799] to-[#115052]",
    softBg: "bg-[#229799]/12 text-[#187678] dark:bg-[#229799]/25 dark:text-[#7ee8ea]",
    badgeClass: "bg-[#229799] text-white",
    tagline: "المحتوى الإبداعي والتعليمي في مسار جناح",
  },
  diplomas: {
    slug: "diplomas",
    name: "الدبلومات الخاصة",
    color: "#8B5CF6",
    gradient: "from-[#6d3fd6] via-[#8B5CF6] to-[#4f28a8]",
    softBg: "bg-[#8B5CF6]/12 text-[#7c3aed] dark:bg-[#8B5CF6]/25 dark:text-[#c4b5fd]",
    badgeClass: "bg-[#8B5CF6] text-white",
    tagline: "برامج الدبلومات المتخصصة والمحاضرات المنهجية",
  },
}

export function getTrackTheme(slugOrName: string): TrackTheme {
  if (TRACK_THEMES[slugOrName]) return TRACK_THEMES[slugOrName]
  const byName = Object.values(TRACK_THEMES).find((t) => t.name === slugOrName)
  return (
    byName || {
      slug: slugOrName,
      name: slugOrName,
      color: "#2aabee",
      gradient: "from-[#1c6ea4] via-[#2aabee] to-[#165580]",
      softBg: "bg-primary/10 text-primary",
      badgeClass: "bg-primary text-white",
      tagline: "إدارة محتوى المسار التعليمي",
    }
  )
}
