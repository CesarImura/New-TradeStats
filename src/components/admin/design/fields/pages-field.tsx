"use client"

import { useState } from "react"
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "@/components/icons"
import { AdminButton, AdminModal } from "@/components/admin/ui"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Switch } from "@/components/ui/switch"
import { PAGE_ICONS, pageIdOf, type CustomPage, type MenuId, type PageIcon } from "@/lib/data/coaches"
import { uid } from "@/lib/widgets/layout"
import { cn } from "@/lib/utils"
import { toast } from "@/lib/toast"
import { move, useDesign } from "./design-fields"
import { HIDDEN_INPUT, menuRow, SortHandle, SWITCH_OFF, useSort } from "./menu-sort"

/** A page the coach added: name, icon, order, on/off and remove. */
export function PageRow({ id }: { id: `page:${string}` }) {
  const { coach, change, openPage } = useDesign()
  const sort = useSort()
  const [menuOpen, setMenuOpen] = useState(false)
  const [asking, setAsking] = useState(false)
  const pageId = pageIdOf(id)
  const pages = coach.customPages ?? []
  const page = pages.find((p) => p.id === pageId)
  const i = coach.menu.indexOf(id)
  if (!page || i < 0) return null
  const on = page.on !== false
  const edit = (patch: Partial<CustomPage>, key: string) =>
    change({ content: { customPages: pages.map((p) => (p.id === pageId ? { ...p, ...patch } : p)) } }, key)
  // Figma 'Menu · 01c Main · Page options': the icon's menu holds Remove page. A cleared name (below) comes back as "New page" (Figma 'Menu · 01d Main · Name cleared').
  // A page with widgets asks first, in the product's own dialog; an empty page goes at once.
  const doRemove = () => {
    change({ content: { customPages: pages.filter((p) => p.id !== pageId), menu: coach.menu.filter((m) => m !== id) } }, `menu-${Date.now()}`)
    setAsking(false)
    toast(`${page.name} removed`, { description: "⌘Z brings it back." })
  }
  const remove = () => {
    const hasLayout = Object.keys(coach.pages?.[id] ?? {}).length > 0
    setMenuOpen(false)
    if (hasLayout) setAsking(true)
    else doRemove()
  }
  const Icon = PAGE_ICONS[page.icon]
  return (
    <div data-field={`menu-${id}`} className={cn(menuRow(!on), "gap-2.5 py-1.5 pr-1.5")}>
      <SortHandle />
      {/* The icon sits inside the name's field, and its menu holds the page's icon and Remove: the row stays as roomy as the others. */}
      <div className="relative min-w-0 flex-1">
        <Popover open={menuOpen} onOpenChange={setMenuOpen}>
          <PopoverTrigger render={<Button variant="ghost" size="icon-xs" className="absolute top-1/2 left-1 z-10 -translate-y-1/2" aria-label={`Icon and options for ${page.name}`} />}>
            <Icon />
          </PopoverTrigger>
          <PopoverContent align="start" className="w-56 gap-2 p-2">
            <div className="grid grid-cols-5 gap-1">
              {(Object.keys(PAGE_ICONS) as PageIcon[]).map((k) => {
                const I = PAGE_ICONS[k]
                return (
                  <Button key={k} variant={k === page.icon ? "secondary" : "ghost"} size="icon-sm" aria-label={k} onClick={() => edit({ icon: k }, `cp-icon-${pageId}`)}>
                    <I />
                  </Button>
                )
              })}
            </div>
            <div className="border-t pt-2">
              <Button variant="ghost" size="sm" className="w-full justify-start text-destructive hover:text-destructive" onClick={remove}>
                Remove page <Trash2 />
              </Button>
            </div>
          </PopoverContent>
        </Popover>
        <Input className={cn("h-9 min-w-0 pl-9", HIDDEN_INPUT)} value={page.name} maxLength={24} disabled={!on} onChange={(e) => edit({ name: e.target.value }, `cp-name-${pageId}`)} onBlur={() => !page.name.trim() && edit({ name: "New page" }, `cp-name-${pageId}`)} aria-label="Page name" />
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {on && openPage && (
          <Button
            variant="ghost"
            size="icon"
            style={{ width: 36, height: 36 }}
            className="size-9 shrink-0 bg-a-muted hover:bg-a-selected"
            aria-label={`Edit the ${page.name} page`}
            title={`Edit the ${page.name} page`}
            onClick={() => openPage(id)}
          >
            <Pencil className="size-[1.125rem]" />
          </Button>
        )}
        {/* In Design's sortable list the handle moves it; the setup's list keeps the arrows. */}
        {!sort && (
          <>
            <Button variant="ghost" size="icon-xs" disabled={i === 0} aria-label={`Move ${page.name} up`} onClick={() => change({ content: { menu: move(coach.menu, i, -1) } }, `menu-${Date.now()}`)}>
              <ArrowUp />
            </Button>
            <Button variant="ghost" size="icon-xs" disabled={i === coach.menu.length - 1} aria-label={`Move ${page.name} down`} onClick={() => change({ content: { menu: move(coach.menu, i, 1) } }, `menu-${Date.now()}`)}>
              <ArrowDown />
            </Button>
          </>
        )}
        <AdminModal
          overlay="plain"
          size="sm"
          open={asking}
          onOpenChange={setAsking}
          title={`Remove ${page.name}?`}
          subtitle="Its widgets are kept only if you add the page again."
          footer={
            <>
              <AdminButton hierarchy="secondary" onClick={() => setAsking(false)}>Cancel</AdminButton>
              <AdminButton hierarchy="danger" onClick={doRemove}>Remove page</AdminButton>
            </>
          }
        >
          <p className="t-body-m text-a-text-2">The page leaves the student menu right away. ⌘Z brings it back.</p>
        </AdminModal>
        <Switch size="sm" className={SWITCH_OFF} checked={on} aria-label={`Show ${page.name}`} onCheckedChange={(v) => edit({ on: v }, `cp-on-${pageId}`)} />
      </div>
    </div>
  )
}

/** The "Add a page" button: a new page at the end of the menu, its name selected (Figma 'Menu · 01b Main · New page'). */
export function AddPageButton() {
  const { coach, change } = useDesign()
  const addPage = () => {
    const pages = coach.customPages ?? []
    const id = `new-page-${uid().slice(0, 4)}`
    const menuId: MenuId = `page:${id}`
    // Each new page gets its own name ("New page", "New page 2"…), so the rows are never alike.
    const taken = new Set(pages.map((p) => p.name))
    const name = ["New page", ...Array.from({ length: 30 }, (_, n) => `New page ${n + 2}`)].find((n) => !taken.has(n)) ?? "New page"
    change({ content: { customPages: [...pages, { id, name, icon: "file", on: true }], menu: [...coach.menu, menuId] } }, `menu-${Date.now()}`)
    // The row exists after the next render: put the cursor in its name.
    setTimeout(() => document.querySelector<HTMLInputElement>(`[data-field="menu-${menuId}"] input`)?.select(), 80)
  }
  return (
    <Button variant="outline" size="sm" className="justify-self-start" onClick={addPage}>
      Add a page <Plus />
    </Button>
  )
}

