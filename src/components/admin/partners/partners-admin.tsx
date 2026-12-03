"use client"

import { useState } from "react"
import Link from "next/link"
import { Handshake, LineChart, Plus } from "@/components/icons"
import { toast } from "@/lib/toast"
import { useCoach } from "@/components/coach/coach-provider"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { useTiers, isFreeTier } from "@/lib/data/access"
import { CATALOGUE, KIND_LABEL, PARTNER_KINDS, fromCatalogue, saveAffiliate, saveOffers, useAffiliate, useOffers, type AffiliateProgram, type PartnerKind, type PartnerOffer } from "@/lib/data/partners"
import { cn } from "@/lib/utils"
import { PageHeader } from "../kit"
import { AdminSelect, AdminButton, AdminField, AdminModal, AdminSearch, AdminSegmented, AdminTable, AdminTableHead, AdminTabs, AdminTd, AdminTh, AdminTr, Callout, EmptyState, Panel, StatPanel, Tag, adminControl } from "../ui"
import { useNewPlatform } from "../use-new-platform"
import { TabPanel } from "@/components/admin/ui"

const euro = (n: number) => `€${n.toLocaleString("en")}`

/** Logo tile: two letters on a colour by kind (a prop firm is blue, a tool green, a broker warm). */
const TILE: Record<PartnerKind, string> = { prop: "bg-a-info-soft text-a-info", tool: "bg-a-success-soft text-a-success", broker: "bg-a-warning-soft text-a-warning" }
function Logo({ name, kind }: { name: string; kind: PartnerKind }) {
  return <span aria-hidden className={cn("grid size-10 shrink-0 place-items-center rounded-a-md t-body-m", TILE[kind])}>{name.slice(0, 2)}</span>
}

type Tab = "offers" | "affiliate"

/** Partners (Figma 537:7152: 01 Offers, 02 Add from catalogue, 03 Affiliate program, 04 Off): offers from brokers, prop firms and tools, and the coach's own affiliate program. */
export function PartnersAdmin() {
  const { coach, base } = useCoach()
  const fresh = useNewPlatform()
  const offers = useOffers(coach)
  const program = useAffiliate(coach)
  const [tab, setTab] = useState<Tab>("offers")
  const [adding, setAdding] = useState<"catalogue" | "own" | null>(null)
  // The affiliate settings are a draft until "Save".
  const [draft, setDraft] = useState<Partial<AffiliateProgram>>({})
  const shown: AffiliateProgram = { ...program, ...draft }
  const dirty = Object.keys(draft).length > 0 && shown.commission >= 1
  const change = (p: Partial<AffiliateProgram>) => {
    if (p.on === false) {
      // Turning the program off is not a draft: it takes effect now, and Undo brings it back (also after a reload).
      saveAffiliate(coach, { on: false })
      setDraft({})
      toast("Affiliate programme is off", { action: { label: "Undo", onClick: () => saveAffiliate(coach, { on: true }) } })
      return
    }
    setDraft((d) => {
      const next = { ...d, ...p } as Partial<AffiliateProgram>
      for (const k of Object.keys(next) as (keyof AffiliateProgram)[]) if (next[k] === program[k]) delete next[k]
      return next
    })
  }
  const save = () => {
    if (!dirty) return
    saveAffiliate(coach, draft)
    setDraft({})
    toast.success("Affiliate programme saved")
  }

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4">
      <PageHeader
        title="Partners"
        text="Deals from our partners and students who bring students"
        actions={
          tab === "offers" ? (
            <>
              <AdminButton onClick={() => setAdding("own")} hierarchy="secondary">Add my own link</AdminButton>
              <AdminButton onClick={() => setAdding("catalogue")}>
                Add from catalogue <Plus />
              </AdminButton>
            </>
          ) : shown.on ? (
            <AdminButton disabled={!dirty} onClick={save}>Save</AdminButton>
          ) : undefined
        }
      />
      {!coach.modules.partners && (
        <Callout tone="warning" icon={<Handshake className="size-4" />} action={<AdminButton nativeButton={false} render={<Link href={`${base}/design`} />} hierarchy="secondary" size="md">Review</AdminButton>}>
          Partners is switched off, so students don&apos;t see it yet.
        </Callout>
      )}
      <div className="flex">
        <AdminTabs label="Partners sections" tabs={[{ id: "offers", label: "Deals", count: offers.length }, { id: "affiliate", label: "Affiliate programme" }]} value={tab} onChange={setTab} />
      </div>
      <TabPanel value={tab} order={["offers", "affiliate"]}>
      {tab === "offers" && <Offers onAdd={setAdding} />}
      {tab === "affiliate" && <Affiliates fresh={fresh} program={shown} set={change} turnOn={() => (saveAffiliate(coach, { on: true }), setDraft((d) => Object.fromEntries(Object.entries(d).filter(([k]) => k !== "on"))), toast("Affiliate programme is on"))} />}
      </TabPanel>
      <CatalogueDialog open={adding === "catalogue"} onClose={() => setAdding(null)} />
      {adding === "own" && <OwnDialog onClose={() => setAdding(null)} />}
    </div>
  )
}

// ---------- Offers

/** Figma 'Partners · 01 Deals'. */
function Offers({ onAdd }: { onAdd: (k: "catalogue" | "own") => void }) {
  const { coach } = useCoach()
  const offers = useOffers(coach)
  const tiers = useTiers(coach)
  const [editing, setEditing] = useState<PartnerOffer | null>(null)
  const paid = tiers.filter((t) => !isFreeTier(t)).map((t) => t.id)
  const tierName = (o: PartnerOffer) => (o.tiers.length === 0 ? "Everyone" : paid.length > 1 && o.tiers.length === paid.length && paid.every((id) => o.tiers.includes(id)) ? "Paid tiers" : o.tiers.map((id) => tiers.find((t) => t.id === id)?.name ?? id).join(", "))

  if (offers.length === 0) {
    return (
      <EmptyState
        icon={Handshake}
        title="No deals yet"
        description="Add a deal from our catalogue or your own affiliate link. Students see them labelled as partner deals."
        actions={
          <>
            <AdminButton onClick={() => onAdd("catalogue")} hierarchy="secondary">Add from catalogue</AdminButton>
            <AdminButton onClick={() => onAdd("own")} hierarchy="secondary">Add my own link</AdminButton>
          </>
        }
      />
    )
  }
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 xl:grid-cols-3">
      {offers.map((o) => (
        <Panel key={o.id} className="gap-3 p-[19px]">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setEditing(o)} className="-m-1 flex min-w-0 flex-1 items-center gap-3 rounded-a-md p-1 text-left outline-none transition-colors duration-300 hover:bg-a-hover focus-visible:ring-2 focus-visible:ring-a-border-focus">
              <span className="sr-only">Edit </span>
              <Logo name={o.name} kind={o.kind} />
              <span className="grid min-w-0 flex-1">
                <span className="truncate t-body-m text-a-text">{o.name}</span>
                <span className="truncate t-caption text-a-text-2">{KIND_LABEL[o.kind]} · {o.source === "catalogue" ? "Our partner" : "Your own link"}</span>
              </span>
            </button>
            <Switch checked={o.on} onCheckedChange={(v) => saveOffers(coach, (l) => l.map((x) => (x.id === o.id ? { ...x, on: v } : x)))} aria-label={`${o.name} on`} />
          </div>
          <p className="t-body-m text-a-text">{o.offer}{o.code && !o.offer.includes(o.code) ? <span className="ml-1 text-a-text-2">{o.code}</span> : null}</p>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
            <Tag>{tierName(o)}</Tag>
            <span className="min-w-0 t-caption text-a-text-2 tabular-nums">{o.clicks} clicks{o.signups ? ` · ${o.signups} sign-ups` : ""}</span>
          </div>
        </Panel>
      ))}
      {editing && <OwnDialog key={editing.id} item={editing} onClose={() => setEditing(null)} />}
    </div>
  )
}

/** Figma 'Partners · 02 Add from catalogue'. */
function CatalogueDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { coach } = useCoach()
  const offers = useOffers(coach)
  const [q, setQ] = useState("")
  const rows = CATALOGUE.filter((c) => `${c.name} ${c.offer} ${KIND_LABEL[c.kind]}`.toLowerCase().includes(q.trim().toLowerCase()))
  const close = () => {
    onClose()
    setTimeout(() => setQ(""), 200)
  }
  return (
    <AdminModal
      open={open}
      onOpenChange={(o) => !o && close()}
      title="Add from catalogue"
      className="sm:max-w-[560px]"
      bodyClassName="gap-3"
      footer={
        <div className="flex w-full items-center gap-3">
          <span className="t-caption text-a-text-2">Students see it as a partner deal.</span>
          <span aria-hidden className="h-px min-w-px flex-1" />
          <AdminButton onClick={close}>Done</AdminButton>
        </div>
      }>
      <AdminSearch value={q} onChange={setQ} placeholder="Search partners" label="Search partners" className="h-11 w-full" />
      {rows.length === 0 && <p className="py-6 text-center t-body-m text-a-text-2">No partner matches “{q}”.</p>}
      <ul className="flex flex-col gap-2">
        {rows.map((c) => {
          const added = offers.some((o) => o.id === c.id)
          return (
            <li key={c.id} className="flex items-center gap-3 rounded-a-md border border-a-border px-3.5 py-3">
              <Logo name={c.name} kind={c.kind} />
              <span className="grid min-w-0 flex-1">
                <span className="truncate t-body-m text-a-text">{c.name}</span>
                <span className="truncate t-caption text-a-text-2">{c.offer} · {c.commission}</span>
              </span>
              {added ? (
                <Tag tone="success">Added</Tag>
              ) : (
                <AdminButton hierarchy="secondary" size="md" aria-label={`Add ${c.name}`} onClick={() => (saveOffers(coach, (l) => [...l, fromCatalogue(coach, c)]), toast(`${c.name} added`, { description: "Students see it as a partner deal." }))}>
                  Add
                </AdminButton>
              )}
            </li>
          )
        })}
      </ul>
    </AdminModal>
  )
}

/** Add the coach's own affiliate link, or edit any offer (a catalogue offer keeps its tracking link). Figma 'Partners · 01d Add my own link'. */
function OwnDialog({ item, onClose }: { item?: PartnerOffer; onClose: () => void }) {
  const { coach } = useCoach()
  const tiers = useTiers(coach).filter((t) => !isFreeTier(t))
  const [name, setName] = useState(item?.name ?? "")
  const [kind, setKind] = useState<PartnerKind>(item?.kind ?? "broker")
  const [offer, setOffer] = useState(item?.offer ?? "")
  const [code, setCode] = useState(item?.code ?? "")
  const [url, setUrl] = useState(item?.url ?? "")
  const [chosen, setChosen] = useState<string[]>(item?.tiers ?? [])
  const fixed = item?.source === "catalogue"
  const [saveError, setSaveError] = useState("")
  const existing = useOffers(coach)
  const twin = existing.some((x) => x.id !== item?.id && x.name.trim().toLowerCase() === name.trim().toLowerCase())
  const errors = { name: !name.trim() ? "Give it a name" : twin ? "You already have a deal with this name" : "", offer: offer.trim() ? "" : "Say what the student gets", url: /^https?:\/\/\S+\.\S+/.test(url.trim()) ? "" : "Use a full link, starting with https://" }
  // Rule (19/11): Add/Save stays disabled until the form is valid, and (editing) until something changed; an empty field never shows an error.
  const bad = Object.values(errors).some(Boolean)
  const changed = !item || name.trim() !== item.name || kind !== item.kind || offer.trim() !== item.offer || (code.trim() || undefined) !== item.code || url.trim() !== item.url || [...chosen].sort().join() !== [...item.tiers].sort().join()

  const save = () => {
    if (bad || !changed) return
    // Simulated failure: a link with "fail" in it can't be saved, so the error and "Try again" can be seen.
    if (/fail/i.test(url)) return setSaveError("Couldn't save. Check your connection and try again.")
    setSaveError("")
    const next: PartnerOffer = { id: item?.id ?? `own-${Date.now()}`, name: name.trim(), kind, offer: offer.trim(), code: code.trim() || undefined, url: url.trim(), tiers: chosen, source: item?.source ?? "own", clicks: item?.clicks ?? 0, signups: item?.signups ?? 0, earnings: item?.earnings ?? 0, on: item?.on ?? true }
    saveOffers(coach, (l) => (item ? l.map((x) => (x.id === item.id ? next : x)) : [...l, next]))
    toast(item ? `${next.name} updated` : `${next.name} added`)
    onClose()
  }
  const remove = () => {
    if (!item) return
    const at = existing.findIndex((x) => x.id === item.id)
    saveOffers(coach, (l) => l.filter((x) => x.id !== item.id))
    toast(`${item.name} removed`, { action: { label: "Undo", onClick: () => saveOffers(coach, (l) => (l.some((x) => x.id === item.id) ? l : [...l.slice(0, at), item, ...l.slice(at)])) } })
    onClose()
  }

  return (
    <AdminModal
      open
      onOpenChange={(o) => !o && onClose()}
      title={item ? `Edit ${item.name}` : "Add my own link"}
      subtitle={fixed ? "Only who gets it can change. The rest stays as we set it, so your earnings are counted." : "Your own affiliate link, shown to students as a partner offer."}
      className="sm:max-w-[560px]"
      bodyClassName="gap-4"
      footer={
        <div className="flex w-full items-center gap-2">
          {item && <AdminButton hierarchy="danger" onClick={remove}>Remove</AdminButton>}
          <span aria-hidden className="h-px min-w-px flex-1" />
          <AdminButton hierarchy="ghost" onClick={onClose}>Cancel</AdminButton>
          <AdminButton disabled={bad || !changed} onClick={save}>{item ? "Save" : "Add"}</AdminButton>
        </div>
      }>
      <div className="grid grid-cols-2 items-start gap-3 max-sm:grid-cols-1">
        <AdminField label="Name" error={name.trim() ? errors.name || undefined : undefined}>
          <input value={name} maxLength={40} onChange={(e) => (setName(e.target.value), setSaveError(""))} placeholder="Tradeify" disabled={fixed} className={cn(adminControl, "h-11")} />
        </AdminField>
        <AdminField label="Kind">
          {() => <div inert={fixed} className={fixed ? "opacity-50" : undefined}><AdminSelect ariaLabel="Kind" value={kind} onValueChange={(v) => setKind(v as PartnerKind)} options={PARTNER_KINDS.map((k) => ({ value: k, label: KIND_LABEL[k] }))} /></div>}
        </AdminField>
      </div>
      <AdminField label="Deal" hint="What the student gets" >
        <input value={offer} maxLength={80} disabled={fixed} onChange={(e) => setOffer(e.target.value)} placeholder="20% off the first month" className={cn(adminControl, "h-11")} />
      </AdminField>
      <div className="grid grid-cols-2 items-start gap-3 max-sm:grid-cols-1">
        <AdminField label="Code" optional>
          <input value={code} maxLength={16} disabled={fixed} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ""))} placeholder="MARCO20" className={cn(adminControl, "h-11")} />
        </AdminField>
        <AdminField label="Link" error={url.trim() ? errors.url || undefined : undefined}>
          <input value={url} onChange={(e) => (setUrl(e.target.value), setSaveError(""))} placeholder="https://" disabled={fixed} className={cn(adminControl, "h-11")} />
        </AdminField>
      </div>
      <div className="grid gap-2">
        <span className="t-caption text-a-text">Who gets it <span className="text-a-text-3">{chosen.length === 0 ? "Everyone" : ""}</span></span>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {tiers.map((t) => (
            <label key={t.id} className="flex cursor-pointer items-center gap-2.5 t-body-m text-a-text">
              <Checkbox checked={chosen.includes(t.id)} onCheckedChange={(v) => setChosen((c) => (v ? [...c, t.id] : c.filter((x) => x !== t.id)))} />
              {t.name}
            </label>
          ))}
        </div>
        <span className="t-caption text-a-text-3">Leave all unchecked for everyone. Other tiers see it locked.</span>
      </div>
      {saveError && <Callout tone="danger">{saveError}</Callout>}
    </AdminModal>
  )
}

// ---------- Affiliate program (students bring students)

const TOP = [
  { name: "Sara Kowalski", signups: 9, earned: 412 },
  { name: "Jonas Pereira", signups: 6, earned: 288 },
  { name: "Tariq Bello", signups: 4, earned: 196 },
]
const DAYS = [7, 30, 60, 90].map((d) => ({ value: String(d), label: `${d} days` }))

/** Figma 'Partners · 03 Affiliate program'. */
function Affiliates({ fresh, program: p, set, turnOn }: { fresh: boolean; program: AffiliateProgram; set: (p: Partial<AffiliateProgram>) => void; turnOn: () => void }) {
  const [commissionText, setCommissionText] = useState(String(p.commission))
  if (!p.on)
    return <EmptyState icon={LineChart} title="The programme is off" description="Switch it on and every student gets a link to share. You choose the commission." actions={<AdminButton onClick={turnOn}>Turn on the programme</AdminButton>} />
  return (
    <div className="flex flex-col gap-4">
      <StatPanel
        stats={[
          fresh ? { label: "Students sharing", value: 0, delta: "of 0 members" } : { label: "Students sharing", value: 46, delta: "of 199 members" },
          fresh ? { label: "Clicks · this month", value: 0 } : { label: "Clicks · this month", value: "1,204" },
          fresh ? { label: "Sign-ups", value: 0 } : { label: "Sign-ups", value: 31, delta: "2.6% of clicks" },
          { label: "Earned by students", value: euro(fresh ? 0 : 1612), delta: "Paid with your platform payout" },
        ]}
      />
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_440px]">
        <Panel className="gap-4">
          <label className="flex items-center justify-between gap-4">
            <span className="grid">
              <span className="t-heading-s text-a-text">Students bring students</span>
              <span className="t-caption text-a-text-2">Switch it on and every student gets a link to share.</span>
            </span>
            <Switch checked={p.on} onCheckedChange={(v) => set({ on: v })} aria-label="Students bring students" />
          </label>
          <span className="h-px bg-a-border" aria-hidden />
          <div className="grid grid-cols-2 items-start gap-3 max-sm:grid-cols-1">
            <AdminField label="Commission percent" hint="Of what the new student pays" error={p.commission < 1 ? "Use 1 to 100" : undefined}>
              {(f) => (
                <span className="flex h-11 items-center rounded-a-md border border-a-border-subtle bg-a-field pr-3 transition-colors duration-300 focus-within:border-a-border-focus hover:border-a-border-strong">
                  <input {...f} type="number" min={1} max={100} inputMode="numeric" value={commissionText} onChange={(e) => { const v = Math.min(100, Math.floor(Number(e.target.value)) || 0); setCommissionText(Number(e.target.value) > 100 ? "100" : e.target.value); set({ commission: v }) }} onBlur={() => setCommissionText(String(p.commission || ""))} className="min-w-0 flex-1 bg-transparent px-3 t-body-l text-a-text tabular-nums outline-none" />
                  <span aria-hidden className="t-caption text-a-text-3">%</span>
                </span>
              )}
            </AdminField>
            <AdminField label="Link stays valid" hint="If the friend joins within this time of clicking">
              {() => <AdminSelect ariaLabel="Link stays valid" value={String(p.cookieDays)} onValueChange={(v) => set({ cookieDays: Number(v) })} options={DAYS} />}
            </AdminField>
          </div>
          <div className="grid gap-1.5">
            <span className="t-caption text-a-text">Payout</span>
            <AdminSegmented label="Payout" value={p.payout} onChange={(v) => set({ payout: v })} options={[{ value: "monthly", label: "Once a month" }, { value: "with-platform", label: "With your platform payout" }]} />
          </div>
          <div className="grid gap-1.5">
            <span className="t-caption text-a-text">Who can share</span>
            <AdminSegmented label="Who can share" value={p.share ?? "everyone"} onChange={(v) => set({ share: v })} options={[{ value: "everyone", label: "Everyone" }, { value: "paid", label: "Paid tiers" }]} />
          </div>
        </Panel>
        <AdminTable minWidth={380} scrollLabel="Top affiliates">
          <AdminTableHead>
            <AdminTh>Student</AdminTh>
            <AdminTh width={106} align="end">Sign-ups</AdminTh>
            <AdminTh width={116} align="end">Earned</AdminTh>
          </AdminTableHead>
          <tbody>
            {fresh && (
              <tr className="border-t border-a-border">
                <td colSpan={3} className="px-5 py-8 text-center t-body-m text-a-text-2">No sign-ups yet.</td>
              </tr>
            )}
            {(fresh ? [] : TOP).map((t) => (
              <AdminTr key={t.name}>
                <AdminTd className="text-a-text">{t.name}</AdminTd>
                <AdminTd align="end">{t.signups}</AdminTd>
                <AdminTd align="end">{euro(t.earned)}</AdminTd>
              </AdminTr>
            ))}
          </tbody>
        </AdminTable>
      </div>
    </div>
  )
}
