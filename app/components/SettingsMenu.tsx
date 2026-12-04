"use client"

import { useState, useSyncExternalStore } from "react"
import { useRouter } from "next/navigation"
import { Check, RotateCcw, Settings, X } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { resetPrefs, useHtmlPref } from "@/lib/useHtmlPref"
import { useMessages } from "@/lib/i18n"
import LanguageSwitcher from "./LanguageSwitcher"

const MESSAGES = {
  settings: "Settings",
  closeSettings: "Close settings",
  settingsDescription: "Theme, display, content and behavior preferences.",
  language: "Language",
  display: "Display",
  reduceMotion: "Reduce motion",
  serifFont: "Serif font",
  squareCorners: "Square corners",
  content: "Content",
  collections: "Collections",
  tools: "Tools",
  websites: "Websites",
  textSize: "Text size",
  accentColor: "Accent color",
  colorVision: "Color vision",
  cardDetails: "Card details",
  behavior: "Behavior",
  dimVisitedTools: "Dim visited tools",
  resetSettings: "Reset settings",
  settingsReset: "Settings reset",
  theme: "Theme",
  default: "Default",
  redGreenSafe: "Red-green safe",
  blueYellowSafe: "Blue-yellow safe",
  smallText: "Small text",
  defaultText: "Default text",
  largeText: "Large text",
  full: "Full",
  compact: "Compact",
  minimal: "Minimal",
  blackAndWhite: "Black and white",
  system: "System",
  light: "Light",
  dark: "Dark",
} as const

type MessageKey = keyof typeof MESSAGES

type Option = { value: string; label: MessageKey }

const VISION: Option[] = [
  { value: "off", label: "default" },
  { value: "rg", label: "redGreenSafe" },
  { value: "by", label: "blueYellowSafe" },
]
const TEXT: (Option & { size: string })[] = [
  { value: "sm", label: "smallText", size: "text-xs" },
  { value: "md", label: "defaultText", size: "text-base" },
  { value: "lg", label: "largeText", size: "text-xl" },
]
const CARDS: Option[] = [
  { value: "full", label: "full" },
  { value: "compact", label: "compact" },
  { value: "minimal", label: "minimal" },
]
const ACCENTS: (Option & { background: string })[] = [
  { value: "yellow", label: "default", background: "oklch(0.84 0.16 95)" },
  { value: "bw", label: "blackAndWhite", background: "linear-gradient(135deg, #111 50%, #fff 50%)" },
]

const heading = "px-3 pb-1.5 pt-5 text-xs font-medium uppercase tracking-wide text-muted-foreground"
const row = "flex h-11 w-full items-center justify-between gap-3 rounded-full px-3 text-sm font-medium text-foreground hover:bg-secondary sm:h-10"

function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={row}>
      {label}
      <span className={`flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${checked ? "bg-primary" : "bg-muted-foreground/40"}`}>
        <span className={`size-4 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-4" : ""}`} />
      </span>
    </button>
  )
}

const THEMES: Option[] = [
  { value: "system", label: "system" },
  { value: "light", label: "light" },
  { value: "dark", label: "dark" },
]

function readTheme() {
  try {
    const t = localStorage.getItem("theme")
    return t === "light" || t === "dark" ? t : "system"
  } catch {
    return "system"
  }
}

// Mounts only while the drawer is open, so storage is read on the client only.
// "system" clears the saved choice; the head script then follows the OS setting.
function ThemeSetting() {
  const t = useMessages("settings", MESSAGES)
  const [theme, setTheme] = useState(readTheme)
  return (
    <Segmented
      label={t("theme")}
      value={theme}
      options={THEMES}
      onChange={(v) => {
        setTheme(v)
        try {
          if (v === "system") localStorage.removeItem("theme")
          else localStorage.setItem("theme", v)
        } catch {}
        const dark = v === "dark" || (v === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches)
        document.documentElement.classList.toggle("dark", dark)
      }}
    />
  )
}

function Choice({ label, value, onChange, options }: {
  label: string
  value: string
  onChange: (v: string) => void
  options: Option[]
}) {
  const t = useMessages("settings", MESSAGES)
  return (
    <>
      <p className={heading}>{label}</p>
      <div role="radiogroup" aria-label={label} className="space-y-0.5">
        {options.map((o) => (
          <button key={o.value} role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)} className={row}>
            {t(o.label)}
            {value === o.value && <Check className="size-4 text-primary" aria-hidden />}
          </button>
        ))}
      </div>
    </>
  )
}

function Segmented({ label, value, onChange, options }: {
  label: string
  value: string
  onChange: (v: string) => void
  options: Option[]
}) {
  const t = useMessages("settings", MESSAGES)
  return (
    <>
      <p className={heading}>{label}</p>
      <div role="radiogroup" aria-label={label} className="flex h-11 items-center rounded-full bg-secondary p-1 sm:h-10">
        {options.map((o) => (
          <button
            key={o.value}
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className={`grid h-9 flex-1 place-items-center rounded-full text-xs font-semibold transition-colors ${
              value === o.value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t(o.label)}
          </button>
        ))}
      </div>
    </>
  )
}

const NARROW = "(max-width: 639px)"
const subscribeNarrow = (cb: () => void) => {
  const mq = window.matchMedia(NARROW)
  mq.addEventListener("change", cb)
  return () => mq.removeEventListener("change", cb)
}

export default function SettingsMenu({ fullWidth, iconOnly }: { fullWidth?: boolean; iconOnly?: boolean }) {
  const router = useRouter()
  const narrow = useSyncExternalStore(subscribeNarrow, () => window.matchMedia(NARROW).matches, () => false)
  const [vision, setVision] = useHtmlPref("vision", "off")
  const [accent, setAccent] = useHtmlPref("accent", "yellow")
  const [motion, setMotion] = useHtmlPref("motion", "full")
  const [font, setFont] = useHtmlPref("font", "sans")
  const [corners, setCorners] = useHtmlPref("corners", "round")
  const [text, setText] = useHtmlPref("text", "md")
  const [cards, setCards] = useHtmlPref("cards", "full")
  const [seen, setSeen] = useHtmlPref("seen", "off")
  const [collections, setCollections] = useHtmlPref("collections", "show")
  const [tools, setTools] = useHtmlPref("tools", "show")
  const [github, setGithub] = useHtmlPref("github", "show")
  const [websites, setWebsites] = useHtmlPref("websites", "show")
  const t = useMessages("settings", MESSAGES)

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size={iconOnly ? "icon-lg" : "lg"}
          aria-label={t("settings")}
          className={
            iconOnly
              ? "size-11 rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
              : `justify-start gap-3 rounded-full px-4 text-muted-foreground hover:bg-secondary hover:text-foreground ${fullWidth ? "w-full" : ""}`
          }
        >
          <Settings className="size-5" />
          {!iconOnly && <span>{t("settings")}</span>}
        </Button>
      </SheetTrigger>
      <SheetContent
        side={narrow ? "bottom" : "right"}
        showCloseButton={false}
        className="thin-scrollbar max-h-[85dvh] gap-0 overflow-y-auto rounded-t-2xl p-2 pb-[env(safe-area-inset-bottom)] sm:h-dvh sm:max-h-none sm:w-80 sm:max-w-80 sm:rounded-none"
      >
        <SheetHeader className="relative p-3 pr-14">
          <SheetTitle>{t("settings")}</SheetTitle>
          <SheetDescription className="sr-only">{t("settingsDescription")}</SheetDescription>
          <SheetClose
            aria-label={t("closeSettings")}
            className="absolute right-2 top-1.5 flex size-11 items-center justify-center rounded-full bg-secondary text-foreground transition-colors hover:bg-accent"
          >
            <X className="size-5" />
          </SheetClose>
        </SheetHeader>
        <div className="px-1 pb-4">
        <ThemeSetting />

        <p className={heading}>{t("language")}</p>
        <div className="px-3 pb-1">
          <LanguageSwitcher />
        </div>

        <p className={heading}>{t("display")}</p>
        <Switch label={t("reduceMotion")} checked={motion === "reduce"} onChange={(v) => setMotion(v ? "reduce" : "full")} />
        <Switch label={t("serifFont")} checked={font === "serif"} onChange={(v) => setFont(v ? "serif" : "sans")} />
        <Switch label={t("squareCorners")} checked={corners === "square"} onChange={(v) => setCorners(v ? "square" : "round")} />

        <p className={heading}>{t("content")}</p>
        <Switch label={t("collections")} checked={collections !== "hide"} onChange={(v) => setCollections(v ? "show" : "hide")} />
        <Switch label={t("tools")} checked={tools !== "hide"} onChange={(v) => setTools(v ? "show" : "hide")} />
        <Switch label="GitHub" checked={github !== "hide"} onChange={(v) => setGithub(v ? "show" : "hide")} />
        <Switch label={t("websites")} checked={websites !== "hide"} onChange={(v) => setWebsites(v ? "show" : "hide")} />

        <p className={heading}>{t("textSize")}</p>
        <div role="radiogroup" aria-label={t("textSize")} className="flex h-11 items-center rounded-full bg-secondary p-1 sm:h-10">
          {TEXT.map((o) => (
            <button
              key={o.value}
              role="radio"
              aria-checked={text === o.value}
              aria-label={t(o.label)}
              onClick={() => setText(o.value)}
              className={`grid h-9 flex-1 place-items-center rounded-full font-semibold leading-none transition-colors ${o.size} ${
                text === o.value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              A
            </button>
          ))}
        </div>

        <p className={heading}>{t("accentColor")}</p>
        <div role="radiogroup" aria-label={t("accentColor")} className="flex gap-2 px-3 py-1">
          {ACCENTS.map((a) => (
            <button
              key={a.value}
              role="radio"
              aria-checked={accent === a.value}
              aria-label={t(a.label)}
              title={t(a.label)}
              onClick={() => setAccent(a.value)}
              style={{ background: a.background }}
              className="grid size-10 place-items-center rounded-full ring-offset-2 sm:size-8 ring-offset-popover transition-all aria-checked:ring-2 aria-checked:ring-foreground"
            >
              {accent === a.value && <Check className="size-4 text-black mix-blend-difference invert" strokeWidth={3} aria-hidden />}
            </button>
          ))}
        </div>

        <Choice label={t("colorVision")} value={vision} onChange={setVision} options={VISION} />

        <Segmented label={t("cardDetails")} value={cards} onChange={setCards} options={CARDS} />

        <p className={heading}>{t("behavior")}</p>
        <Switch label={t("dimVisitedTools")} checked={seen === "dim"} onChange={(v) => setSeen(v ? "dim" : "off")} />

        <div className="mt-3 border-t border-border pt-2">
          <button
            onClick={() => { resetPrefs(); router.refresh(); toast.success(t("settingsReset")) }}
            className={`${row} justify-start text-muted-foreground`}
          >
            <RotateCcw className="size-4" /> {t("resetSettings")}
          </button>
        </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
