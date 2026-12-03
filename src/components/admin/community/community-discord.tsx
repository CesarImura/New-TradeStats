"use client"

import { useState } from "react"
import { Check, LayoutGrid } from "@/components/icons"
import { toast } from "@/lib/toast"
import { useCoach } from "@/components/coach/coach-provider"
import { Switch } from "@/components/ui/switch"
import { AdminButton, AdminFilter, AdminModal, Callout, EmptyState, Panel } from "../ui"
import { DiscordSetup, SERVER_ROLES, BOT_POSTS } from "./community-parts"

/* ---------- 04 and 05 Discord ---------- */

export function DiscordTab({ d, setD }: { d: DiscordSetup; setD: (n: DiscordSetup | ((c: DiscordSetup) => DiscordSetup)) => void }) {
  const { coach } = useCoach()
  const [leaving, setLeaving] = useState(false)
  if (!d.connected) {
    return (
      <EmptyState
        icon={LayoutGrid}
        title="Connect your Discord server"
        description="Students get the right role for their tier, and our bot posts what's new. Takes about 2 minutes."
        className="py-12"
        actions={<AdminButton onClick={() => (setD((x) => ({ ...x, connected: true })), toast("Discord connected", { description: "Roles are checked now." }))}>Connect Discord</AdminButton>}
      />
    )
  }
  return (
    <>
      <Callout tone="success" icon={<Check className="size-4" />} action={<span className="flex gap-2"><AdminButton hierarchy="ghost" size="md" onClick={() => setLeaving(true)}>Disconnect</AdminButton><AdminButton hierarchy="secondary" size="md" onClick={() => toast("Roles checked", { description: "Every member has the role of their tier." })}>Review</AdminButton></span>}>
        Discord connected · {coach.org} Traders · Roles checked 2 min ago
      </Callout>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,572fr)_minmax(0,612fr)]">
        <Panel className="gap-0 overflow-hidden p-0">
          <div className="grid gap-0.5 px-5 py-4">
            <h2 className="t-heading-s text-a-text">Role for each tier</h2>
            <p className="t-caption text-a-text-2">Given when someone joins, removed when they cancel.</p>
          </div>
          {coach.tiers.map((t) => (
            <div key={t.id} className="flex h-[53px] items-center justify-between gap-3 border-t border-a-border-subtle px-5 t-body-m text-a-text">
              <span className="min-w-0 truncate">{t.name}</span>
              <AdminFilter className="w-[126px] justify-between" ariaLabel={`Role for ${t.name}`} value={d.roles[t.id] ?? "No role"} onValueChange={(v) => setD((x) => ({ ...x, roles: { ...x.roles, [t.id]: v } }))} options={[...new Set([d.roles[t.id] ?? "No role", ...SERVER_ROLES])].map((r) => ({ value: r, label: r }))} />
            </div>
          ))}
        </Panel>
        <Panel className="gap-3">
          <div className="grid gap-0.5">
            <h2 className="t-heading-s text-a-text">Our bot posts in Discord</h2>
            <p className="t-caption text-a-text-2">So your server knows what’s new on the platform.</p>
          </div>
          <div className="flex flex-col gap-3">
            {BOT_POSTS.map(([id, label, channel]) => (
              <label key={id} className="flex items-center gap-3 t-body-m text-a-text">
                {label}
                <span aria-hidden className="h-px min-w-px flex-1" />
                <span className="t-caption text-a-text-3">{channel}</span>
                <Switch checked={!!d.posts[id]} onCheckedChange={(v) => setD((x) => ({ ...x, posts: { ...x.posts, [id]: v } }))} />
              </label>
            ))}
          </div>
          <hr className="m-0 h-px border-0 bg-a-border-subtle" />
          <label className="flex items-center justify-between gap-6">
            <span className="grid gap-0.5">
              <span className="t-body-m text-a-text">Remove the role when someone cancels</span>
              <span className="t-caption text-a-text-2">At the end of their paid period</span>
            </span>
            <Switch checked={d.removeOnCancel} onCheckedChange={(v) => setD((x) => ({ ...x, removeOnCancel: v }))} />
          </label>
        </Panel>
      </div>
      <AdminModal open={leaving} onOpenChange={setLeaving} title="Disconnect Discord?" subtitle="Roles stay as they are, and our bot stops posting. You can connect again anytime." size="md"
        footer={
          <div className="flex w-full items-center gap-2">
            <span aria-hidden className="h-px min-w-px flex-1" />
            <AdminButton hierarchy="ghost" onClick={() => setLeaving(false)}>Cancel</AdminButton>
            <AdminButton onClick={() => (setD((x) => ({ ...x, connected: false })), setLeaving(false), toast("Discord disconnected"))}>Disconnect</AdminButton>
          </div>
        }>
        <p className="t-body-m text-a-text-2">Announcements ticked for Discord will fail until you connect it again.</p>
      </AdminModal>
    </>
  )
}


export function DiscordMark({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M19.3 5.3A16.6 16.6 0 0 0 15.2 4l-.5 1a15.4 15.4 0 0 0-5.4 0l-.5-1a16.5 16.5 0 0 0-4.1 1.3C2.1 9.2 1.4 13 1.7 16.7a16.7 16.7 0 0 0 5 2.6l1.1-1.7c-.6-.2-1.2-.5-1.7-.9l.4-.3a11.9 11.9 0 0 0 11 0l.4.3c-.5.4-1.1.7-1.7.9l1.1 1.7a16.6 16.6 0 0 0 5-2.6c.4-4.3-.7-8-3-11.4ZM8.7 14.4c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm6.6 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z" />
    </svg>
  )
}


// Figma (Screens · Admin, atualizado 01/12/2026): Community · 04b Not connected, 04c Disconnect
