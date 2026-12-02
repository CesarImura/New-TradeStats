"use client"

import { useMemo, useState } from "react"
import { toast } from "@/lib/toast"
import { Bell, BarChart3, Camera, ChevronDown, Crosshair, LineChart, Lock, Maximize, Minus, MoreHorizontal, Pencil, Pin, Plus, Settings2, Square, Trash2 } from "@/components/icons"
import { Switch } from "@/components/ui/switch"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { INTERVALS, MARKETS, INDICATORS, type ChartSettings, type CoachChart } from "@/lib/data/trades"
import { cn } from "@/lib/utils"
import { SlideTrack } from "@/components/admin/ui/slide-thumb"
import { AdminButton, AdminField, AdminModal, adminControl } from "../ui"

/**
 * Charts · 01 Live chart (Figma Screens · Admin, 1485:102745): a charting workspace. Drawing tools on the left, a toolbar with the
 * symbol and timeframes, candles with volume and the coach's levels in the middle, and on the right the watchlist,
 * the charts the coach marked up and the levels on this chart. Prices are sample data, steady per symbol and timeframe.
 */
/** Sample prices for the symbols a coach can watch. NQ and ES sit inside the levels students already see (Journal, student Charts). */
const PRICES: Record<string, { price: number; chg: number; full?: string }> = {
  NQ: { price: 30640, chg: 0.84, full: "Nasdaq 100 futures" },
  ES: { price: 7812.25, chg: 0.41, full: "S&P 500 futures" },
  CL: { price: 71.84, chg: -0.62, full: "Crude oil futures" },
  GC: { price: 2641.3, chg: -0.28, full: "Gold futures" },
  EURUSD: { price: 1.0892, chg: 0.12, full: "Euro / US dollar" },
  GBPUSD: { price: 1.2934, chg: -0.08, full: "Pound / US dollar" },
  USDJPY: { price: 154.21, chg: 0.19, full: "US dollar / Yen" },
  XAUUSD: { price: 2641.3, chg: -0.28, full: "Gold spot" },
  US30: { price: 47850, chg: 0.33, full: "Dow Jones" },
  DAX: { price: 23850, chg: 0.21, full: "DAX 40" },
  UK100: { price: 9680, chg: -0.11, full: "FTSE 100" },
  BTCUSDT: { price: 91480, chg: 1.92, full: "Bitcoin" },
  ETHUSDT: { price: 3020.5, chg: 1.35, full: "Ether" },
  SOLUSDT: { price: 138.4, chg: 2.1, full: "Solana" },
  AAPL: { price: 271.2, chg: 0.45, full: "Apple" },
  NVDA: { price: 178.9, chg: -0.74, full: "Nvidia" },
  TSLA: { price: 392.4, chg: 1.02, full: "Tesla" },
  Silver: { price: 30.4, chg: 0.52, full: "Silver" },
  Brent: { price: 74.9, chg: -0.4, full: "Brent oil" },
  "Natural gas": { price: 3.12, chg: 1.7, full: "Natural gas" },
}
const decOf = (p: number) => (p >= 10000 ? 0 : p >= 10 ? 2 : 4)
const symOf = (w: { tv: string; name: string }) => {
  const x = PRICES[w.name] ?? { price: 100, chg: 0, full: w.name }
  return { k: w.name, tv: w.tv, name: x.full ?? w.name, price: x.price, chg: x.chg, dec: decOf(x.price) }
}
type Sym = ReturnType<typeof symOf>
const FRAMES = ["1m", "5m", "15m", "1h", "4h", "1D"] as const
type Frame = (typeof FRAMES)[number]
const TOOLS = [Crosshair, LineChart, Minus, Square, Pencil, Settings2] as const
const TOOL_NAMES = ["Cursor", "Trend line", "Horizontal line", "Rectangle", "Brush", "Measure"] as const
type Tone = "danger" | "success" | "muted"
type Level = { label: string; role: string; at: number; tone: Tone }
/** Example levels, shown only while the coach has marked up at least one chart and none is picked. */
const SAMPLE = [
  { label: "Weekly high", role: "Resistance", off: 0.0079, tone: "danger" },
  { label: "Gap fill", role: "Target", off: -0.0076, tone: "muted" },
  { label: "Value area low", role: "Support", off: -0.0184, tone: "success" },
] as const
const KIND: Record<CoachChart["levels"][number]["kind"], { role: string; tone: Tone }> = { resistance: { role: "Resistance", tone: "danger" }, support: { role: "Support", tone: "success" }, target: { role: "Target", tone: "muted" } }
type Layout = { name: string; frame: Frame; inds: string[]; style: ChartSettings["style"] }
/** The saved layouts besides "Weekly levels", which starts from Settings (Figma Charts · 02 Layouts). */
const LAYOUTS: Layout[] = [
  { name: "NQ intraday", frame: "1h", inds: ["VWAP@tv-basicstudies", "Volume@tv-basicstudies"], style: "candles" },
  { name: "Gap fill ideas", frame: "4h", inds: ["MAExp@tv-basicstudies"], style: "line" },
]
const MAX_LAYOUT_NAME = 32
const IND_VOLUME = "Volume@tv-basicstudies"
const TB = "flex h-7 items-center gap-1.5 rounded-a-sm px-2 t-caption text-a-text-2 outline-none hover:bg-a-hover hover:text-a-text focus-visible:ring-2 focus-visible:ring-a-border-focus aria-expanded:bg-a-hover aria-expanded:text-a-text"
const IB = "grid size-7 place-items-center rounded-a-sm text-a-text-2 outline-none hover:bg-a-hover hover:text-a-text focus-visible:ring-2 focus-visible:ring-a-border-focus aria-expanded:bg-a-hover"

const fmt = (n: number, dec: number) => n.toLocaleString("en", { minimumFractionDigits: dec, maximumFractionDigits: dec }).replace(/,/g, " ")

function useCandles(sym: Sym, frame: string) {
  return useMemo(() => {
    let seed = [...`${sym.k}${frame}`].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 4294967296, 11)
    const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)
    const step = sym.price * 0.0016
    let p = sym.price * 0.972
    const out: { o: number; c: number; h: number; l: number; v: number }[] = []
    for (let i = 0; i < 64; i++) {
      const o = p
      p = o + (rnd() - 0.42) * step * 2 + (sym.price - o) * 0.035
      out.push({ o, c: p, h: Math.max(o, p) + rnd() * step, l: Math.min(o, p) - rnd() * step, v: 0.2 + rnd() * 0.8 })
    }
    const shift = sym.price - out[out.length - 1]!.c
    return out.map((c) => ({ ...c, o: c.o + shift, c: c.c + shift, h: c.h + shift, l: c.l + shift }))
  }, [sym, frame])
}

const frameOf = (id: string): Frame => (INTERVALS.find((i) => i.id === id)?.label as Frame | undefined) ?? "4h"
const tone = { danger: "border-a-border-danger bg-a-danger-soft text-a-danger", success: "border-[var(--admin-color-status-success)]/40 bg-a-success-soft text-a-success", muted: "border-a-border-strong bg-a-muted text-a-text-2" } as const
// Trading days up to the prototype's "today" (Wed 12 Nov).
const DAYS = ["Nov 6", "Nov 7", "Nov 10", "Nov 11", "Nov 12"]

/**
 * Charts · 01 Live chart, 01b Level selected, 02 Layouts and 02b to 02d Rename layout, 03 Share snapshot, 01c No charts yet (Figma Screens · Admin, section 09 Charts 1485:102744).
 * The workspace follows Settings (watchlist, timeframe, chart type, indicators) and the charts the coach marked up: picking one in
 * the list opens its symbol, timeframe and levels. Every button answers: a menu, a toast, or "coming soon". Prices are sample data.
 */
export function ChartWorkspace({ charts, settings, onPin, onArchive, onNew, onAddSymbol, onRemoveLevel }: {
  charts: CoachChart[]
  settings: ChartSettings
  onPin: (id: string) => void
  onArchive: (id: string) => void
  onNew: () => void
  onAddSymbol: (s: { tv: string; name: string }) => void
  onRemoveLevel: (chartId: string, index: number) => void
}) {
  const watch = useMemo(() => settings.watchlist.map(symOf), [settings.watchlist])
  const [symPick, setSymPick] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [frame, setFrame] = useState<Frame>(frameOf(settings.interval))
  const [style, setStyle] = useState(settings.style)
  const [inds, setInds] = useState<string[]>(settings.indicators)
  const [coachLevels, setCoachLevels] = useState(true)
  const [tool, setTool] = useState(0)
  const [locked, setLocked] = useState(false)
  const [levelKey, setLevelKey] = useState<string | null>(null)
  const [layouts, setLayouts] = useState<Layout[]>(() => [{ name: "Weekly levels", frame: frameOf(settings.interval), inds: settings.indicators, style: settings.style }, ...LAYOUTS])
  const [layoutName, setLayoutName] = useState("Weekly levels")
  /** The new name being typed in the Rename layout modal; null while it is closed. */
  const [draftName, setDraftName] = useState<string | null>(null)
  const chart = charts.find((c) => c.id === selected) ?? null
  const sym = useMemo(() => (chart ? symOf(chart.symbol) : (watch.find((w) => w.k === symPick) ?? watch[0] ?? symOf({ tv: "CAPITALCOM:US100", name: "NQ" }))), [chart, watch, symPick])
  const candles = useCandles(sym, frame)
  const levels: Level[] = !coachLevels
    ? []
    : chart
      ? chart.levels.map((l) => ({ label: l.label || KIND[l.kind].role, ...KIND[l.kind], at: l.at }))
      : charts.length === 0
        ? []
        : SAMPLE.map((l) => ({ label: l.label, role: l.role, tone: l.tone, at: sym.price * (1 + l.off) }))
  const hi = Math.max(...candles.map((c) => c.h), ...levels.map((l) => l.at)) * 1.002
  const lo = Math.min(...candles.map((c) => c.l), ...levels.map((l) => l.at)) * 0.998
  const y = (v: number) => ((hi - v) / (hi - lo)) * 100
  const ticks = [0, 1, 2, 3, 4].map((i) => lo + ((hi - lo) * (i + 0.5)) / 5)
  // A grid number gives way when it would touch a level or price tag (distance in % of the scale height); its grid line stays.
  const axisTicks = ticks.filter((t) => [...levels.map((l) => l.at), sym.price].every((at) => Math.abs(y(t) - y(at)) >= 4.5))
  const picked = levelKey ? levels.find((l) => `${l.label}|${l.at}` === levelKey) ?? null : null
  const pickedIndex = picked && chart ? levels.indexOf(picked) : -1
  const showVolume = inds.includes(IND_VOLUME)
  const addable = MARKETS.flatMap((m) => m.symbols).filter((s) => !settings.watchlist.some((w) => w.tv === s.tv))
  const pickChart = (c: CoachChart) => {
    if (selected === c.id) return setSelected(null)
    setSelected(c.id)
    setLevelKey(null)
    if (c.interval && (FRAMES as readonly string[]).includes(c.interval)) setFrame(c.interval as Frame)
  }
  const chooseSymbol = (k: string) => { setSelected(null); setLevelKey(null); setSymPick(k) }
  const soon = (what: string) => toast(`${what} is coming soon`)
  const applyLayout = (name: string) => {
    const l = layouts.find((x) => x.name === name)
    if (!l) return
    setLayoutName(l.name)
    setFrame(l.frame)
    setInds(l.inds)
    setStyle(l.style)
    toast(`${l.name} layout applied`)
  }
  const saveLayout = () => {
    let n = layouts.length + 1
    while (layouts.some((l) => l.name.toLowerCase() === `layout ${n}`)) n++
    const name = `Layout ${n}`
    setLayouts((x) => [...x, { name, frame, inds, style }])
    setLayoutName(name)
    toast.success(`${name} saved`)
  }
  const nextName = draftName?.trim() ?? ""
  const nameError = draftName === null ? null : !nextName ? "Enter a name" : layouts.some((l) => l.name !== layoutName && l.name.toLowerCase() === nextName.toLowerCase()) ? "A layout with this name already exists" : null
  const renameLayout = () => {
    if (draftName === null || nameError) return
    setLayouts((x) => x.map((l) => (l.name === layoutName ? { ...l, name: nextName } : l)))
    setLayoutName(nextName)
    setDraftName(null)
    toast.success("Layout renamed")
  }
  const body = (c: (typeof candles)[number], i: number) => {
    const up = c.c >= c.o
    const col = up ? "bg-a-success-fill" : "bg-a-danger-fill"
    const left = `${(i / candles.length) * 100 + 0.6}%`
    const width = `${100 / candles.length - 0.5}%`
    if (style === "line") return <span key={i} aria-hidden className={cn("absolute size-1 -translate-x-1/2 -translate-y-1/2 rounded-full", col)} style={{ left: `calc(${left} + ${100 / candles.length / 2}%)`, top: `${y(c.c)}%` }} />
    return (
      <span key={i} aria-hidden className="absolute" style={{ left, width, top: `${y(c.h)}%`, height: `${y(c.l) - y(c.h)}%` }}>
        <span className={cn("absolute left-1/2 h-full w-px -translate-x-1/2", col)} />
        <span className={cn("absolute min-h-px", style === "bars" ? "left-1/2 w-[2px] -translate-x-1/2" : "inset-x-[15%]", col)} style={{ top: `${((c.h - Math.max(c.o, c.c)) / (c.h - c.l)) * 100}%`, height: `${(Math.abs(c.c - c.o) / (c.h - c.l)) * 100}%` }} />
      </span>
    )
  }

  return (
    <div className="grid overflow-hidden rounded-a-lg border border-a-border bg-a-panel lg:h-[704px] lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex min-w-0 flex-col">
        <div className="flex flex-wrap items-center gap-2 border-b border-a-border px-3 py-2">
          <DropdownMenu>
            <DropdownMenuTrigger render={<button aria-label="Symbol" className="flex h-7 items-center gap-1.5 rounded-a-sm border border-a-border px-2 t-caption text-a-text outline-none hover:bg-a-hover focus-visible:ring-2 focus-visible:ring-a-border-focus" />}>
              <span className="text-a-text-3">Symbol</span>
              {sym.k}
              <ChevronDown className="size-3.5 text-a-text-3" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="max-h-72 overflow-y-auto">
              {watch.length === 0 && <DropdownMenuItem disabled>Watchlist is empty</DropdownMenuItem>}
              {watch.map((w) => <DropdownMenuItem key={w.tv} onClick={() => chooseSymbol(w.k)}>{w.k}</DropdownMenuItem>)}
            </DropdownMenuContent>
          </DropdownMenu>
          <div
            role="radiogroup"
            aria-label="Timeframe"
            className="flex rounded-a-md border border-a-border-subtle bg-a-subtle p-0.5"
            onKeyDown={(e) => {
              if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return
              e.preventDefault()
              const next = FRAMES[(FRAMES.indexOf(frame) + (e.key === "ArrowRight" ? 1 : FRAMES.length - 1)) % FRAMES.length]
              setFrame(next)
              ;(e.currentTarget.querySelectorAll("[role=radio]")[FRAMES.indexOf(next)] as HTMLElement | undefined)?.focus()
            }}
          >
            <SlideTrack
              items={FRAMES.map((f) => ({ key: f }))}
              activeKey={frame}
              rowClass="flex gap-0.5"
              thumbClass="rounded-a-sm bg-a-raised shadow-[inset_0_0_0_1px_var(--admin-color-border-default)]"
              renderItem={(f, layer, s) => {
                const item = "inline-flex h-6 items-center rounded-a-sm px-2 t-caption"
                if (layer === "base") return <span data-slide={f.key} aria-hidden className={cn(item, "transition-colors duration-150", s.pre ? "bg-a-raised text-a-text shadow-[inset_0_0_0_1px_var(--admin-color-border-default)]" : s.hovered ? "text-a-text" : "text-a-text-2")}>{f.key}</span>
                if (layer === "copy") return <span className={cn(item, "text-a-text")}>{f.key}</span>
                return <button type="button" role="radio" aria-checked={f.key === frame} tabIndex={f.key === frame ? 0 : -1} onClick={() => setFrame(f.key as Frame)} {...s.hover} className={cn(item, "text-transparent outline-none focus-visible:ring-2 focus-visible:ring-a-border-focus")}>{f.key}</button>
              }}
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger render={<button aria-label="Chart type" className={IB} />}><BarChart3 className="size-4" aria-hidden /></DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {(["candles", "bars", "line"] as const).map((t) => <DropdownMenuCheckboxItem key={t} checked={style === t} onCheckedChange={() => setStyle(t)}>{t === "candles" ? "Candles" : t === "bars" ? "Bars" : "Line"}</DropdownMenuCheckboxItem>)}
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger render={<button className={TB} />}>Indicators{inds.length > 0 && <span className="text-a-text-3">{inds.length}</span>}<ChevronDown className="size-3.5" aria-hidden /></DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {INDICATORS.map((i) => <DropdownMenuCheckboxItem key={i.id} checked={inds.includes(i.id)} onCheckedChange={(on) => setInds((x) => (on ? [...x, i.id] : x.filter((y) => y !== i.id)))}>{i.label}</DropdownMenuCheckboxItem>)}
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger render={<button aria-label={`Layout: ${layoutName}`} className={TB} />}>
              <LineChart className="size-4" aria-hidden />
              <span className="max-w-[220px] truncate">{layoutName}</span>
              <ChevronDown className="size-3.5" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-64">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Layouts</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={layoutName} onValueChange={(v) => applyLayout(String(v))}>
                  {layouts.map((l) => (
                    <DropdownMenuRadioItem key={l.name} value={l.name} closeOnClick>
                      <span className="min-w-0 truncate">{l.name}</span>
                      {l.name !== layoutName && <span aria-hidden className="absolute right-2 t-caption text-a-text-3">{l.frame}</span>}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={saveLayout}><Plus className="size-4" aria-hidden /> Save current layout</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setDraftName(layoutName)}><Pencil className="size-4" aria-hidden /> Rename layout</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <div className="ml-auto flex items-center gap-1">
            <label className="mr-2 flex items-center gap-2 t-caption text-a-text-2">
              <Switch checked={coachLevels} onCheckedChange={setCoachLevels} aria-label="Coach levels" />
              Coach levels
            </label>
            <button aria-label="Alert" className={IB} onClick={() => (picked ? toast.success(`Alert set at ${fmt(picked.at, sym.dec)}`, { description: "You get a notice when price touches it." }) : toast("Pick a level first", { description: "Select a level on the right, then set the alert." }))}><Bell className="size-4" aria-hidden /></button>
            <DropdownMenu>
              <DropdownMenuTrigger render={<button aria-label="Snapshot" className={IB} />}><Camera className="size-4" aria-hidden /></DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => toast.success("Snapshot link copied")}>Copy link</DropdownMenuItem>
                <DropdownMenuItem onClick={() => toast.success("Snapshot posted", { description: "Students see it in the community." })}>Post to community</DropdownMenuItem>
                <DropdownMenuItem onClick={() => toast.success("Image downloaded")}>Download image</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <button aria-label="Full screen" className={IB} onClick={() => soon("Full screen")}><Maximize className="size-4" aria-hidden /></button>
          </div>
        </div>
        <div className="relative flex min-h-[420px] flex-1">
          <div className="flex w-11 shrink-0 flex-col items-center gap-1 border-r border-a-border py-2" role="toolbar" aria-label="Drawing tools" aria-orientation="vertical">
            {TOOLS.map((Icon, i) => <button key={i} aria-label={TOOL_NAMES[i]} aria-pressed={tool === i} onClick={() => setTool(i)} className={cn("grid size-8 place-items-center rounded-a-sm text-a-text-2 outline-none hover:bg-a-hover hover:text-a-text focus-visible:ring-2 focus-visible:ring-a-border-focus", tool === i && "bg-a-selected text-a-text")}><Icon className="size-4" aria-hidden /></button>)}
            <span className="flex-1" />
            <button aria-label="Lock drawings" aria-pressed={locked} onClick={() => { setLocked((v) => !v); toast(locked ? "Drawings unlocked" : "Drawings locked") }} className={cn("grid size-8 place-items-center rounded-a-sm outline-none hover:bg-a-hover hover:text-a-text focus-visible:ring-2 focus-visible:ring-a-border-focus", locked ? "bg-a-selected text-a-text" : "text-a-text-3")}><Lock className="size-4" aria-hidden /></button>
            <button aria-label="Remove drawings" onClick={() => toast("No drawings to remove", { description: "Pick a tool and draw on the chart first." })} className="grid size-8 place-items-center rounded-a-sm text-a-text-3 outline-none hover:bg-a-hover hover:text-a-text focus-visible:ring-2 focus-visible:ring-a-border-focus"><Trash2 className="size-4" aria-hidden /></button>
          </div>
          <div className="relative min-w-0 flex-1">
            <div className="absolute inset-x-0 top-0 bottom-[22%]" role="img" aria-label={`${sym.k} ${frame} ${style}`}>
              {ticks.map((t) => <span key={t} aria-hidden className="absolute right-0 left-0 h-px bg-a-border-subtle" style={{ top: `${y(t)}%` }} />)}
              {candles.map(body)}
              {levels.map((l) => (
                <div key={`${l.label}|${l.at}`} className="absolute inset-x-0" style={{ top: `${y(l.at)}%` }}>
                  <span aria-hidden className={cn("absolute inset-x-0 border-t border-dashed", l.tone === "danger" ? "border-a-danger/50" : l.tone === "success" ? "border-a-success/50" : "border-a-border-active")} />
                  <span className={cn("absolute left-3 -translate-y-full rounded-a-xs border px-1.5 py-0.5 t-micro", tone[l.tone], levelKey === `${l.label}|${l.at}` && "ring-1 ring-a-border-focus")}>{l.role} · {l.label}</span>
                </div>
              ))}
              <div className="absolute inset-x-0" style={{ top: `${y(sym.price)}%` }}><span aria-hidden className="absolute inset-x-0 border-t border-dotted border-a-border-active" /></div>
            </div>
            {showVolume && (
              <div aria-hidden className="absolute inset-x-0 bottom-[6%] h-[16%]">
                {candles.map((c, i) => <span key={i} className={cn("absolute bottom-0 opacity-70", c.c >= c.o ? "bg-a-success-fill" : "bg-a-danger-fill")} style={{ left: `${(i / candles.length) * 100 + 0.6}%`, width: `${100 / candles.length - 0.5}%`, height: `${c.v * 55}%` }} />)}
              </div>
            )}
            <div aria-hidden className="absolute inset-x-0 bottom-0 flex h-[6%] items-center justify-between px-6 t-micro text-a-text-3">{DAYS.map((d) => <span key={d}>{d}</span>)}</div>
          </div>
          <div aria-hidden className="relative w-[60px] shrink-0 border-l border-a-border">
            <div className="absolute inset-x-0 top-0 bottom-[22%]">
              {axisTicks.map((t) => <span key={t} className="absolute right-2 -translate-y-1/2 t-micro text-a-text-3 tabular-nums" style={{ top: `${y(t)}%` }}>{fmt(t, sym.dec)}</span>)}
              {levels.map((l) => <span key={`${l.label}|${l.at}`} className={cn("absolute right-1 -translate-y-1/2 rounded-a-xs px-1 t-micro tabular-nums", l.tone === "danger" ? "bg-a-danger-soft text-a-danger" : l.tone === "success" ? "bg-a-success-soft text-a-success" : "bg-a-muted text-a-text-2")} style={{ top: `${y(l.at)}%` }}>{fmt(l.at, sym.dec)}</span>)}
              <span className="absolute right-1 -translate-y-1/2 rounded-a-xs bg-a-selected px-1 t-micro text-a-text tabular-nums" style={{ top: `${y(sym.price)}%` }}>{fmt(sym.price, sym.dec)}</span>
            </div>
          </div>
        </div>
      </div>

      <aside aria-label="Watchlist and charts" className="flex min-h-0 flex-col divide-y divide-a-border overflow-y-auto border-t border-a-border lg:border-t-0 lg:border-l">
        <section>
          <div className="flex h-9 items-center justify-between px-4 t-caption text-a-text-3">Watchlist
            <DropdownMenu>
              <DropdownMenuTrigger render={<button aria-label="Add a symbol" disabled={addable.length === 0} className="grid size-6 place-items-center rounded-a-sm outline-none hover:bg-a-hover hover:text-a-text focus-visible:ring-2 focus-visible:ring-a-border-focus disabled:opacity-40" />}><Plus className="size-4" aria-hidden /></DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="max-h-72 overflow-y-auto">
                {addable.map((a) => <DropdownMenuItem key={a.tv} onClick={() => { onAddSymbol(a); toast.success(`${a.name} added to the watchlist`) }}>{a.name}</DropdownMenuItem>)}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          {watch.length === 0 && <p className="px-4 py-3 t-body-m text-a-text-2">Your watchlist is empty. Add a symbol with the plus button or in Settings.</p>}
          {watch.map((w) => (
            <button key={w.tv} onClick={() => chooseSymbol(w.k)} aria-pressed={!chart && w.k === sym.k} className={cn("grid w-full grid-cols-[1fr_auto] gap-x-3 px-4 py-1.5 text-left outline-none transition-colors duration-300 ease-out hover:bg-a-hover focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-a-border-focus", w.k === sym.k && "bg-a-selected")}>
              <span className="t-body-m text-a-text">{w.k}</span>
              <span className="t-body-m text-a-text tabular-nums">{fmt(w.price, w.dec)}</span>
              <span className={cn("t-caption", w.k === sym.k ? "text-a-text-2" : "text-a-text-3")}>{w.name}</span>
              <span className={cn("t-caption tabular-nums", w.chg >= 0 ? "text-a-success" : "text-a-danger")}>{w.chg >= 0 ? "+" : ""}{w.chg.toFixed(2)}%</span>
            </button>
          ))}
        </section>
        <section>
          <div className="flex h-9 items-center justify-between px-4 t-caption text-a-text-3">Marked up by you <span>{charts.length} chart{charts.length === 1 ? "" : "s"}</span></div>
          {charts.length === 0 && (
            <div className="grid gap-1 px-4 py-3">
              <span className="t-body-m text-a-text">No marked-up charts yet</span>
              <span className="t-caption text-a-text-2">Share levels for the week. Students see them on their chart.</span>
              <button onClick={onNew} className="mt-1 w-fit t-body-m text-a-text outline-none underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-a-border-focus">Mark up your first chart</button>
            </div>
          )}
          {charts.map((c) => (
            <div key={c.id} className={cn("flex items-center gap-2 px-4 py-2 hover:bg-a-hover", selected === c.id && "bg-a-selected")}>
              <span className="grid size-4 shrink-0 place-items-center text-a-text-2">{c.pinned && <Pin className="size-3.5" aria-label="Pinned" />}</span>
              <button type="button" aria-pressed={selected === c.id} onClick={() => pickChart(c)} className="flex min-w-0 flex-1 flex-col text-left outline-none focus-visible:ring-2 focus-visible:ring-a-border-focus">
                <span className="truncate t-body-m text-a-text">{c.title}</span>
                <span className="truncate t-caption text-a-text-3">{c.symbol.name} · {c.interval ?? "4h"} · {c.levels.length} level{c.levels.length === 1 ? "" : "s"}</span>
              </button>
              <DropdownMenu>
                <DropdownMenuTrigger render={<button aria-label={`Actions for ${c.title}`} className="grid size-6 place-items-center rounded-a-sm text-a-text-3 outline-none hover:bg-a-selected hover:text-a-text focus-visible:ring-2 focus-visible:ring-a-border-focus" />}><MoreHorizontal className="size-4" /></DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onPin(c.id)}>{c.pinned ? "Unpin" : "Pin to the top"}</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => { if (selected === c.id) setSelected(null); onArchive(c.id) }}>Archive</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ))}
        </section>
        <section>
          <div className="flex h-9 items-center justify-between px-4 t-caption text-a-text-3">On this chart <span>{sym.k} · {frame}</span></div>
          {levels.length === 0 && <p className="px-4 py-2 t-caption text-a-text-2">{!coachLevels ? "Coach levels are hidden." : "No levels yet."}</p>}
          {levels.map((l) => {
            const key = `${l.label}|${l.at}`
            return (
              <button key={key} type="button" aria-pressed={levelKey === key} onClick={() => setLevelKey(levelKey === key ? null : key)} className={cn("flex w-full items-center justify-between px-4 py-1.5 text-left outline-none hover:bg-a-hover focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-a-border-focus", levelKey === key && "bg-a-selected")}>
                <div className="flex flex-col"><span className="t-body-m text-a-text">{l.label}</span><span className={cn("t-caption", l.tone === "danger" ? "text-a-danger" : l.tone === "success" ? "text-a-success" : "text-a-text-3")}>{l.role}</span></div>
                <span className="t-body-m text-a-text tabular-nums">{fmt(l.at, sym.dec)}</span>
              </button>
            )
          })}
          {picked && (
            <div role="group" aria-label={`${picked.label} level`} className="grid gap-2 border-t border-a-border px-4 py-3">
              <p className="t-caption text-a-text-2">{chart ? chart.note || "No note on this chart." : "Example level. Mark up a chart to share your own."}</p>
              <div className="flex flex-wrap gap-1.5">
                <AdminButton hierarchy="secondary" size="md" onClick={() => toast.success("Alert sent to students", { description: `${picked.label} at ${fmt(picked.at, sym.dec)}` })}>Alert students</AdminButton>
                <AdminButton hierarchy="ghost" size="md" onClick={() => soon("Editing a level")}>Edit level</AdminButton>
                {chart && <AdminButton hierarchy="ghost" size="md" onClick={() => { onRemoveLevel(chart.id, pickedIndex); setLevelKey(null) }}>Remove</AdminButton>}
              </div>
            </div>
          )}
        </section>
      </aside>

      <AdminModal
        open={draftName !== null}
        onOpenChange={(o) => !o && setDraftName(null)}
        title="Rename layout"
        className="sm:max-w-[440px]"
        footer={
          <div className="flex w-full items-center justify-between gap-2">
            <AdminButton hierarchy="ghost" onClick={() => setDraftName(null)}>Cancel</AdminButton>
            <AdminButton disabled={!!nameError} onClick={renameLayout}>Rename</AdminButton>
          </div>
        }>
        <AdminField label="Layout name" error={nameError}>
          {(c) => <input {...c} value={draftName ?? ""} maxLength={MAX_LAYOUT_NAME} onChange={(e) => setDraftName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && renameLayout()} className={cn(adminControl, "h-11")} />}
        </AdminField>
      </AdminModal>
    </div>
  )
}
