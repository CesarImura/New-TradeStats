"use client"

import { useState } from "react"
import { CalendarClock, Check, MoreHorizontal, Pin } from "@/components/icons"
import { toast } from "@/lib/toast"
import { useCoach } from "@/components/coach/coach-provider"
import { Checkbox } from "@/components/ui/checkbox"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import { AdminButton, AdminDrawer, AdminField, AdminSegmented, AdminSelect, Callout, AdminTable, AdminTableFooter, AdminTableHead, AdminTd, AdminTh, AdminTr, EmptyState, Panel, adminControl } from "../ui"
import { type Space } from "@/lib/data/community"
import { NOW } from "@/lib/clock"
import { Announcement, CHANNELS, BOT_POSTS, BODY_MAX, TITLE_MAX, SwitchCard } from "./community-parts"

/* ---------- 01 Announcements ---------- */

export function AnnouncementsTab({ list, setList, auto, setAuto }: { list: Announcement[]; setList: (n: Announcement[] | ((c: Announcement[]) => Announcement[])) => void; auto: Record<string, boolean>; setAuto: (n: Record<string, boolean> | ((c: Record<string, boolean>) => Record<string, boolean>)) => void }) {
  return (
    <>
      {list.length === 0 ? (
        <EmptyState icon={CalendarClock} title="No announcements yet" description="Write the first one: students get it in the platform, by e-mail or in Discord." />
      ) : (
        <AdminTable
          minWidth={820}
          footer={<AdminTableFooter>Also shows as the Announcement widget on Home</AdminTableFooter>}>
          <AdminTableHead>
            <AdminTh>Announcement</AdminTh>
            <AdminTh width={200}>Sent to</AdminTh>
            <AdminTh width={230}>When</AdminTh>
            <AdminTh width={64} />
          </AdminTableHead>
          <tbody>
            {list.map((a) => (
              <AdminTr key={a.id}>
                <AdminTd>
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="grid min-w-0 gap-0.5">
                      <span className="flex min-w-0 items-center gap-1.5 t-body-m text-a-text">
                        <span className="truncate">{a.title}</span>
                        {a.pinned && <Pin className="size-4 shrink-0" aria-label="Pinned" />}
                      </span>
                      <span className="truncate t-caption text-a-text-2">{a.body.replace(/\.$/, "")}</span>
                    </div>
                  </div>
                </AdminTd>
                <AdminTd className="text-a-text-2">{a.channels.map((c) => CHANNELS.find((x) => x.id === c)?.label).join(", ")}</AdminTd>
                <AdminTd className={cn("whitespace-nowrap", a.scheduled ? "text-a-text-accent" : "text-a-text-3")}>{a.scheduled ? `Scheduled · ${a.scheduled}` : `Sent · ${a.when}`}</AdminTd>
                <AdminTd align="end">
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<AdminButton hierarchy="ghost" size="md" iconOnly aria-label={`Actions for ${a.title}`} />}><MoreHorizontal /></DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setList((l) => l.map((x) => (x.id === a.id ? { ...x, pinned: !x.pinned } : x)))}>{a.pinned ? "Unpin from the top" : "Pin to the top"}</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" onClick={() => (setList((l) => l.filter((x) => x.id !== a.id)), toast("Announcement deleted", { action: { label: "Undo", onClick: () => setList(list) } }))}>Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </AdminTd>
              </AdminTr>
            ))}
          </tbody>
        </AdminTable>
      )}
      <Panel className="gap-4">
        <h2 className="t-heading-s text-a-text">Automatic announcements</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {BOT_POSTS.map(([id, label, , text]) => (
            <SwitchCard key={id} label={label} text={text} checked={!!auto[id]} onChange={(v) => setAuto((x) => ({ ...x, [id]: v }))} />
          ))}
        </div>
      </Panel>
    </>
  )
}

/* ---------- 02 New announcement ---------- */

export function AnnouncementDrawer({ open, onOpenChange, onPost, spaces, discordConnected, onOpenDiscord }: { open: boolean; onOpenChange: (o: boolean) => void; onPost: (a: Announcement) => void; spaces: Space[]; discordConnected: boolean; onOpenDiscord: () => void }) {
  const { coach } = useCoach()
  const firstSpace = (spaces.find((s) => s.name === "general") ?? spaces[0])?.id ?? ""
  const [space, setSpace] = useState("")
  const [fail, setFail] = useState(false)
  const [title, setTitle] = useState("")
  const [body, setBody] = useState("")
  const [who, setWho] = useState<"all" | "tiers">("all")
  const [tiers, setTiers] = useState<string[]>([])
  const [later, setLater] = useState<"now" | "later">("now")
  const [at, setAt] = useState("")
  const [channels, setChannels] = useState<string[]>(["platform", "email", "discord"])
  const [pin, setPin] = useState(true)

  const reset = () => {
    setTitle("")
    setBody("")
    setWho("all")
    setTiers([])
    setLater("now")
    setAt("")
    setChannels(["platform", "email", "discord"])
    setPin(true)
    setSpace("")
    setFail(false)
  }
  const spaceId = spaces.some((s) => s.id === space) ? space : firstSpace
  const when = at ? new Date(at).toLocaleString("en", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false }).replace(",", "") : ""
  const past = later === "later" && !!at && new Date(at) <= NOW
  const tooLong = title.length > TITLE_MAX || body.length > BODY_MAX
  const missing = past || tooLong || !title.trim() || !body.trim() || channels.length === 0 || (who === "tiers" && tiers.length === 0) || (later === "later" && !at)
  const close = () => {
    onOpenChange(false)
    setTimeout(reset, 250)
  }
  const send = () => {
    if (missing) return
    // AN-E1: Discord ticked while the server is not connected fails; the draft stays.
    if (channels.includes("discord") && !discordConnected) return setFail(true)
    onPost({ id: `n${Date.now()}`, space: spaceId, title: title.trim(), body: body.trim(), when: "just now", pinned: pin, channels, reads: 0, tiers: who === "tiers" ? tiers : [], scheduled: later === "later" ? when : undefined })
    toast(later === "later" ? `Scheduled for ${when}` : "Announcement sent", { icon: later === "later" ? <CalendarClock className="size-4" /> : <Check className="size-4" /> })
    close()
  }

  return (
    <AdminDrawer
      open={open}
      onOpenChange={(o) => (o ? onOpenChange(true) : close())}
      title="New announcement"
      subtitle="What should everyone know?"
      className="sm:data-[side=right]:w-[480px]"
      bodyClassName="gap-5"
      footer={
        <div className="flex w-full items-center gap-2">
          <AdminButton hierarchy="ghost" onClick={close}>Cancel</AdminButton>
          <span aria-hidden className="h-px min-w-px flex-1" />
          <AdminButton disabled={missing} onClick={send}>{later === "later" ? "Schedule" : "Send now"}</AdminButton>
        </div>
      }>
      <div className="flex flex-col gap-4">
        <AdminField label="Title" error={title.length > TITLE_MAX ? `Keep it under ${TITLE_MAX} characters (${title.length}).` : undefined}>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New module is live" className={cn(adminControl, "h-11")} />
        </AdminField>
        <AdminField label="Message" error={body.length > BODY_MAX ? `Keep it under ${BODY_MAX} characters (${body.length}).` : undefined}>
          <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Module 3 covers daily loss limits and the end-of-day review…" className={cn(adminControl, "block h-[100px] resize-none py-2.5")} />
        </AdminField>
      </div>
      <div className="grid gap-1.5">
        <span className="t-caption text-a-text">Space</span>
        <AdminSelect ariaLabel="Space" value={spaceId} onValueChange={setSpace} options={spaces.map((s) => ({ value: s.id, label: `# ${s.name}` }))} />
      </div>
      <hr className="m-0 h-px shrink-0 border-0 bg-a-border-subtle" />
      <div className="flex flex-col gap-4">
        <div className="grid gap-1.5">
          <span className="t-caption text-a-text">Who gets it</span>
          <AdminSegmented label="Who gets it" value={who} onChange={setWho} options={[{ value: "all", label: "Everyone" }, { value: "tiers", label: "Pick tiers" }]} />
          {who === "tiers" && (
            <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1">
              {coach.tiers.map((t) => (
                <label key={t.id} className="flex items-center gap-2 t-body-m text-a-text">
                  <Checkbox checked={tiers.includes(t.id)} onCheckedChange={(v) => setTiers((x) => (v ? [...x, t.id] : x.filter((y) => y !== t.id)))} />
                  {t.name}
                </label>
              ))}
            </div>
          )}
        </div>
        <div className="grid gap-1.5">
          <span className="t-caption text-a-text">When</span>
          <AdminSegmented label="When" value={later} onChange={setLater} options={[{ value: "now", label: "Send now" }, { value: "later", label: "Send later" }]} />
          {later === "later" && <input type="datetime-local" aria-label="Send at" value={at} onChange={(e) => setAt(e.target.value)} className={cn(adminControl, "mt-1 h-11 scheme-dark")} />}
          {past && <span className="t-caption text-a-danger">Pick a time after now.</span>}
        </div>
      </div>
      <hr className="m-0 h-px shrink-0 border-0 bg-a-border-subtle" />
      <div className="flex flex-col gap-4">
        <fieldset className="grid gap-2">
          <legend className="mb-2 t-caption text-a-text">Post in</legend>
          {CHANNELS.map((c) => (
            <label key={c.id} className="flex items-center gap-2.5 t-body-m text-a-text">
              <Checkbox checked={channels.includes(c.id)} onCheckedChange={(v) => (setFail(false), setChannels((x) => (v ? [...x, c.id] : x.filter((y) => y !== c.id))))} />
              {c.post}
              {c.id === "discord" && <span className="t-caption text-a-text-3">#announcements</span>}
            </label>
          ))}
        </fieldset>
        {fail && (
          <Callout tone="danger" action={<AdminButton hierarchy="secondary" size="md" onClick={onOpenDiscord}>Open Discord</AdminButton>}>
            Discord isn’t connected, so this didn’t send. Connect it, or untick Discord and try again.
          </Callout>
        )}
        <label className="flex items-center justify-between gap-6">
          <span className="grid gap-0.5">
            <span className="t-body-m text-a-text">Pin to the top</span>
            <span className="t-caption text-a-text-2">Students see these at the top of the community</span>
          </span>
          <Switch checked={pin} onCheckedChange={setPin} />
        </label>
      </div>
    </AdminDrawer>
  )
}


// Figma (Screens · Admin, atualizado 01/12/2026): Community · 02b Errors, 02c Discord not connected, 02d Send later in the past
