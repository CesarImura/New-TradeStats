import { useMemo } from "react"
import { cn } from "@/lib/utils"
import type { ArtFormat } from "@/lib/data/art"
import { GRAIN } from "./grain"

/**
 * The cover a course, a lesson or a file gets when it has no picture of its own (Figma Admin / Cover and Admin / Lesson
 * thumb): dark smoke in the series colour, a fine grain, a hairline grid and a trade drawn in thin line (candles, or
 * contour lines). It fills its parent, so the parent gives the size. Dark or light, drawn from the cover tokens
 * (admin-tokens.css, component/course-cover/*), and the same drawing on every screen.
 */

export type Tone = "dark" | "light" | "auto"

/** The five series, in the order of a course's `color`: Orange, Sky, Violet, Green, Rose. */
export const SERIES_NAMES = ["Orange", "Sky", "Violet", "Green", "Rose"] as const
/** Which trade is drawn for each series: candles for three of them, contour lines for Sky and Green. */
const KIND = ["candles", "contour", "candles", "contour", "candles"] as const

const DIMS: Record<ArtFormat, [number, number]> = { card: [387, 170], wide: [640, 360], poster: [320, 480], square: [360, 360], mini: [56, 36], lesson: [276, 155] }
/** Where the drawing sits, as left, top, width, height in fractions of the cover. */
const REGION: Record<ArtFormat, [number, number, number, number]> = { card: [0.52, 0.2, 0.44, 0.66], wide: [0.5, 0.2, 0.46, 0.68], poster: [0.08, 0.56, 0.84, 0.36], square: [0.1, 0.52, 0.82, 0.38], mini: [0.45, 0.3, 0.45, 0.5], lesson: [0.4, 0.38, 0.55, 0.5] }
const COUNT: Record<ArtFormat, number> = { card: 11, wide: 13, poster: 11, square: 11, mini: 5, lesson: 9 }
/** Formats whose words sit at the top (the drawing is below them). */
export const TEXT_TOP = new Set<ArtFormat>(["poster", "square", "lesson"])

const rng = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
const hs = (ix: number, iy: number, sd: number) => {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(sd, 2147483647)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
const vn = (x: number, y: number, sd: number) => {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy)
  const a = hs(ix, iy, sd), b = hs(ix + 1, iy, sd), c = hs(ix, iy + 1, sd), d = hs(ix + 1, iy + 1, sd)
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy
}
const fbm = (x: number, y: number, sd: number) => {
  let s = 0, a = 0.5, f = 1
  for (let o = 0; o < 4; o++) { s += a * vn(x * f, y * f, sd); f *= 2; a *= 0.5 }
  return s
}

/** A seed from any string, so each course draws its own candles or contour lines. */
export const seedOf = (id: string) => [...id].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7)

type Bar = { x: number; top: number; hh: number; by: number; body: number }
function candlesOf(seed: number, format: ArtFormat) {
  const [W, H] = DIMS[format], [ax, ay, aw, ah] = REGION[format], n = COUNT[format]
  const RX = ax * W, RY = ay * H, RW = aw * W, RH = ah * H, pitch = RW / n, bw = pitch * 0.5
  const r = rng(seed * 7 + format.length)
  const bars: Bar[] = []
  for (let i = 0; i < n; i++) {
    const yc = RY + RH * (0.85 - (0.7 * i) / (n - 1)) + (r() - 0.5) * RH * 0.14
    const hh = RH * (0.2 + r() * 0.22)
    const top = yc - hh / 2
    const body = Math.max(2, hh * (0.35 + 0.3 * r()))
    bars.push({ x: RX + i * pitch + (pitch - bw) / 2, top, hh, by: top + (hh - body) * r(), body })
  }
  return { bars, bw, W, H, RX, RW }
}

/** Contour lines by marching squares over smooth noise, in three strengths by distance from the focus, plus a few index lines. */
function contourOf(seed: number, format: ArtFormat) {
  const [W, H] = DIMS[format]
  const cell = Math.max(8, Math.round(Math.max(W, H) / 34)), gw = Math.ceil(W / cell) + 1, gh = Math.ceil(H / cell) + 1, sc = Math.max(W, H) / 3.2
  const field: number[][] = []
  for (let j = 0; j < gh; j++) { field[j] = []; for (let i = 0; i < gw; i++) field[j][i] = fbm((i * cell) / sc + 3.1, (j * cell) / sc + 1.7, seed) }
  const out = { weak: [] as string[], mid: [] as string[], strong: [] as string[], idx: [] as string[] }
  type P = [number, number]
  for (let li = 0; li < 11; li++) {
    const lv = 0.24 + li * 0.04
    for (let j = 0; j < gh - 1; j++) for (let i = 0; i < gw - 1; i++) {
      const v00 = field[j][i], v10 = field[j][i + 1], v11 = field[j + 1][i + 1], v01 = field[j + 1][i]
      const code = (v00 > lv ? 8 : 0) | (v10 > lv ? 4 : 0) | (v11 > lv ? 2 : 0) | (v01 > lv ? 1 : 0)
      if (code === 0 || code === 15) continue
      const X = i * cell, Y = j * cell, lp = (a: number, b: number) => (lv - a) / (b - a)
      const tp: P = [X + cell * lp(v00, v10), Y], rt: P = [X + cell, Y + cell * lp(v10, v11)], bt: P = [X + cell * lp(v01, v11), Y + cell], lf: P = [X, Y + cell * lp(v00, v01)]
      const segs: Record<number, P[][]> = { 1: [[lf, bt]], 2: [[bt, rt]], 3: [[lf, rt]], 4: [[tp, rt]], 5: [[tp, lf], [bt, rt]], 6: [[tp, bt]], 7: [[tp, lf]], 8: [[tp, lf]], 9: [[tp, bt]], 10: [[tp, rt], [lf, bt]], 11: [[tp, rt]], 12: [[lf, rt]], 13: [[bt, rt]], 14: [[lf, bt]] }
      for (const [p, q] of segs[code]) {
        const d = Math.hypot(((p[0] + q[0]) / 2 / W - 0.8) / 0.5, ((p[1] + q[1]) / 2 / H - 0.45) / 0.6)
        const key = li % 4 === 2 ? "idx" : d < 0.7 ? "strong" : d < 1.15 ? "mid" : "weak"
        if (key === "idx" && d > 1.3) continue
        out[key].push(`M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`)
      }
    }
  }
  return { W, H, paths: { weak: out.weak.join(""), mid: out.mid.join(""), strong: out.strong.join(""), idx: out.idx.join("") } }
}

const cache = new Map<string, unknown>()
const memo = <T,>(key: string, make: () => T): T => {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key) as T
}


function Drawing({ kind, seed, format }: { kind: "candles" | "contour"; seed: number; format: ArtFormat }) {
  const mini = format === "mini"
  const c = useMemo(() => (kind === "candles" ? memo(`c:${seed}:${format}`, () => candlesOf(seed, format)) : null), [kind, seed, format])
  const k = useMemo(() => (kind === "contour" && !mini ? memo(`k:${seed}:${format}`, () => contourOf(seed, format)) : null), [kind, seed, format, mini])
  const [W, H] = DIMS[format]
  const line = { vectorEffect: "non-scaling-stroke" as const, strokeWidth: 1 }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMaxYMax meet" className="absolute inset-0 size-full" style={{ color: "var(--art-ink)" }} aria-hidden>
      {c && (
        <>
          {c.bars.map((b, i) => {
            const last = i === c.bars.length - 1
            const x = b.x + c.bw / 2
            return (
              <g key={i}>
                <line x1={x} x2={x} y1={b.top} y2={b.top + b.hh} stroke={last ? "var(--art-accent)" : "currentColor"} style={{ opacity: last ? 0.9 : "var(--art-wick)" }} {...line} />
                <rect x={b.x} y={b.by} width={c.bw} height={b.body} rx={Math.min(2, c.bw / 4)} fill={last ? "var(--art-accent)" : i % 3 === 0 ? "currentColor" : "none"} stroke={last ? "var(--art-accent)" : "currentColor"} style={{ opacity: last ? 0.75 : "var(--art-body)" }} {...line} />
              </g>
            )
          })}
          {!mini && (
            <>
              <line x1={c.RX - c.RW * 0.08} x2={W} y1={c.bars[c.bars.length - 1].by} y2={c.bars[c.bars.length - 1].by} stroke="currentColor" strokeDasharray="6 6" style={{ opacity: "var(--art-level)" }} {...line} />
              <circle cx={c.bars[c.bars.length - 1].x + c.bw / 2} cy={c.bars[c.bars.length - 1].by} r={Math.max(4.5, W * 0.007)} fill="none" stroke="currentColor" style={{ opacity: "var(--art-ring)" }} {...line} />
            </>
          )}
        </>
      )}
      {k && (
        <>
          <path d={k.paths.weak} fill="none" stroke="var(--art-line)" strokeLinecap="round" style={{ opacity: "var(--art-weak)" }} {...line} />
          <path d={k.paths.mid} fill="none" stroke="var(--art-line)" strokeLinecap="round" style={{ opacity: "var(--art-mid)" }} {...line} />
          <path d={k.paths.strong} fill="none" stroke="var(--art-line)" strokeLinecap="round" style={{ opacity: "var(--art-strong)" }} {...line} />
          <path d={k.paths.idx} fill="none" stroke="currentColor" strokeLinecap="round" style={{ opacity: "var(--art-idx)" }} {...line} />
          <line x1={W * 0.8} x2={W * 0.8} y1={H * 0.12} y2={H * 0.9} stroke="currentColor" strokeDasharray="6 6" style={{ opacity: "var(--art-cross)" }} {...line} />
          <line x1={W * 0.42} x2={W} y1={H * 0.45} y2={H * 0.45} stroke="currentColor" strokeDasharray="6 6" style={{ opacity: "var(--art-cross)" }} {...line} />
          <circle cx={W * 0.8} cy={H * 0.45} r={Math.max(4.5, W * 0.007)} fill="none" stroke="currentColor" style={{ opacity: "var(--art-ring)" }} {...line} />
        </>
      )}
    </svg>
  )
}

export type ArtText = { eyebrow?: string; title?: string; subtitle?: string; chip?: string }

/**
 * The generated cover. Fills its parent. `series` is the course's colour index (0 to 4), `seed` varies the drawing from one
 * course to the next. Words are off unless given (the admin lists and student cards put the title next to the cover, not on it).
 */
export function GeneratedArt({ series, seed, format, tone = "auto", text, play, overlay, className }: { series: number; seed: number; format: ArtFormat; tone?: Tone; text?: ArtText; play?: boolean; /** Only the veil, the play button and the words, over a picture of the coach (no drawing). */ overlay?: boolean; className?: string }) {
  const s = ((Math.floor(series) % 5) + 5) % 5
  const mini = format === "mini"
  const top = TEXT_TOP.has(format)
  return (
    <div className={cn("course-art absolute inset-0 overflow-hidden", className)} data-tone={tone} data-series={s} data-format={format} data-over={overlay || undefined} aria-hidden={text?.title ? undefined : true} style={overlay ? { background: "transparent" } : undefined}>
      {!overlay && <span className="course-art-smoke" data-spot="a" />}
      {!overlay && <span className="course-art-smoke" data-spot="b" />}
      {!overlay && !mini && <span className="course-art-smoke" data-spot="c" />}
      {!overlay && !mini && (
        <svg className="absolute inset-0 size-full" style={{ color: "var(--art-ink)", opacity: "var(--art-grid)" }} aria-hidden>
          {[1, 2, 3, 4, 5].map((i) => <line key={`r${i}`} x1="0" x2="100%" y1={`${(100 / 6) * i}%`} y2={`${(100 / 6) * i}%`} stroke="currentColor" strokeWidth="1" />)}
          {[1, 2, 3, 4, 5, 6, 7].map((i) => <line key={`c${i}`} y1="0" y2="100%" x1={`${(100 / 8) * i}%`} x2={`${(100 / 8) * i}%`} stroke="currentColor" strokeWidth="1" />)}
        </svg>
      )}
      {!overlay && <Drawing kind={KIND[s]} seed={seed} format={format} />}
      {!overlay && <span className="course-art-grain" style={{ backgroundImage: GRAIN }} />}
      {!mini && <span className="course-art-veil" data-top={top || undefined} />}
      {play && (
        <span className="course-art-play" aria-hidden>
          <svg viewBox="0 0 11 13" className="ml-0.5 h-[13px] w-[11px]"><path d="M0 0L11 6.5L0 13Z" fill="currentColor" /></svg>
        </span>
      )}
      {text && (text.eyebrow || text.title || text.subtitle) && (
        <div className="course-art-text" data-top={top || undefined}>
          {text.eyebrow && <span className="course-art-eyebrow">{text.eyebrow}</span>}
          {text.title && <span className="course-art-title">{text.title}</span>}
          {text.subtitle && <span className="course-art-subtitle">{text.subtitle}</span>}
        </div>
      )}
      {text?.chip && <span className="course-art-chip" data-at={format === "poster" || format === "lesson" ? "br" : "tr"}>{text.chip}</span>}
    </div>
  )
}
