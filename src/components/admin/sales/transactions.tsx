"use client"

import { useState } from "react"
import { Download, MoreHorizontal, RotateCcw } from "@/components/icons"
import { toast } from "@/lib/toast"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { usePaymentResult } from "@/components/prototype/demo-store"
import { TRANSACTIONS, TXN_COUNTS, type Txn } from "@/lib/data/people"
import { cn } from "@/lib/utils"
import { useNewPlatform } from "../use-new-platform"
import { AdminButton, AdminFilter, AdminModal, AdminSearch, AdminTable, AdminTableFooter, AdminTableHead, AdminTabs, AdminTd, AdminTh, AdminTr, AdminToolbar, Tag } from "../ui"

const TXN_TONE = { paid: "success", failed: "danger", retrying: "warning", refunded: "neutral", disputed: "danger" } as const
const LABEL: Record<Txn["status"], string> = { paid: "Paid", failed: "Failed", retrying: "Retrying", refunded: "Refunded", disputed: "Disputed" }
const money = (n: number) => `€${Number.isInteger(n) ? n.toLocaleString("en") : n.toFixed(2)}`
const MONTHS = [{ value: "nov", label: "November" }, { value: "oct", label: "October" }, { value: "sep", label: "September" }]

/** Sales · 13 Transactions (Figma 536:7904), with 13c Instalments: every payment, the ones that need you first. */
export function Transactions() {
  const [filter, setFilter] = useState<"all" | "instalments" | "failed" | "disputed" | "refunded">("all")
  const [month, setMonth] = useState("nov")
  const [q, setQ] = useState("")
  const fresh = useNewPlatform()
  const [rows, setRows] = useState(TRANSACTIONS)
  // The list is the newest few; the counts are the whole month, moved by what you do here.
  const count = (st: "failed" | "disputed" | "refunded") => fresh ? 0 : TXN_COUNTS[st] + rows.filter((t) => t.status === st).length - TRANSACTIONS.filter((t) => t.status === st).length
  const inMonth = month === "nov" && !fresh ? rows : []
  const shown = inMonth.filter((t) => (filter === "instalments" ? !!t.instalment : filter === "all" ? !t.instalment : t.status === filter) && (!q.trim() || `${t.who} ${t.what}`.toLowerCase().includes(q.trim().toLowerCase())))
  // What the payment partner answers a retry is chosen in the demo panel, outside the product (same as the checkout).
  const result = usePaymentResult()
  const [refund, setRefund] = useState<Txn | null>(null)
  const retry = (t: Txn) => {
    if (result === "declined") return toast.error(`${t.who}'s card was declined again`, { description: "Nothing was charged. Send a payment link so they can use another card." })
    if (result === "bank") return toast(`${t.who}'s bank asks for a confirmation`, { description: "The payment stays open until they confirm it." })
    setRows((r) => r.map((x) => (x.id === t.id ? { ...x, status: "paid" } : x)))
    toast(`Charged ${t.who} again`, { description: "The payment went through." })
  }
  const dispute = () => toast("Send proof", { description: "We add the login history and course progress for you." })

  return (
    <div className="flex flex-col gap-4">
      <AdminToolbar>
        <AdminTabs
          label="Payment status"
          value={filter}
          onChange={setFilter}
          tabs={[
            { id: "all", label: "All payments", count: fresh ? 0 : TXN_COUNTS.all.toLocaleString("en") },
            { id: "instalments", label: "Instalments", count: fresh ? 0 : rows.filter((t) => t.instalment).length },
            { id: "failed", label: "Failed", count: count("failed") },
            { id: "disputed", label: "Disputed", count: count("disputed") },
            { id: "refunded", label: "Refunded", count: count("refunded") },
          ]}
        />
        <div className="flex-1" />
        <AdminSearch value={q} onChange={setQ} placeholder="Search name or e-mail" label="Search payments" hint="⌘K" className="w-full sm:w-[220px]" />
        <AdminFilter ariaLabel="Month" value={month} onValueChange={setMonth} options={MONTHS} />
      </AdminToolbar>
      <AdminTable minWidth={700} footer={<AdminTableFooter>{filter === "instalments" ? "Instalments are charged on their date. A failed one is retried for 2 weeks, then you decide about access." : "Card and payment fees are taken before payout · Our share · 5%"}</AdminTableFooter>}>
        <AdminTableHead>
          {/* Under xl "When" moves under the name and the row actions go compact, so "What" keeps its room and nothing is cut at 768 px. */}
          <AdminTh className="w-[150px] xl:w-[190px]">Student</AdminTh>
          <AdminTh>What</AdminTh>
          <AdminTh className="w-[84px] xl:w-[110px]">Amount</AdminTh>
          <AdminTh className="w-[96px] xl:w-[140px]">Status</AdminTh>
          <AdminTh className="w-[130px] max-xl:hidden">When</AdminTh>
          <AdminTh className="w-[150px] xl:w-[210px]" />
        </AdminTableHead>
        <tbody>
          {shown.length === 0 && (
            <tr className="border-t border-a-border">
              {/* One cell for each column count. Sticky and screen wide on a phone, so the message stays in view in the sideways scroll. */}
              {[{ span: 5, show: "xl:hidden" }, { span: 6, show: "max-xl:hidden" }].map((c) => (
                <td key={c.span} colSpan={c.span} className={cn("py-10 text-center t-body-m text-a-text-2", c.show)}>
                  <div className="sticky left-0 px-5 max-md:w-[calc(100vw-34px)]">{fresh ? "No payments yet. They show up here after your first sale." : month === "nov" ? "No payments match." : "Older months aren't available here yet."}</div>
                </td>
              ))}
            </tr>
          )}
          {shown.map((t) => (
            <AdminTr key={t.id}>
              <AdminTd className="text-a-text">
                {t.who}
                <span className="block t-caption text-a-text-3 xl:hidden">{t.when}</span>
              </AdminTd>
              <AdminTd>{t.what}</AdminTd>
              <AdminTd className="text-a-text">{money(t.amount)}</AdminTd>
              <AdminTd><Tag tone={TXN_TONE[t.status]}>{LABEL[t.status]}</Tag></AdminTd>
              <AdminTd className="max-xl:hidden">{t.when}</AdminTd>
              <AdminTd align="end">
                <div className="flex items-center justify-end gap-1">
                  {t.status === "disputed" ? (
                    <AdminButton hierarchy="secondary" size="lg" onClick={dispute}>
                      Answer<span className="max-xl:sr-only"> the dispute</span>
                    </AdminButton>
                  ) : (
                    <AdminButton hierarchy="ghost" size="lg" onClick={() => toast("Invoice downloaded")}>
                      <span className="max-xl:sr-only">Invoice</span> <Download />
                    </AdminButton>
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<AdminButton aria-label={`Actions for ${t.who}`} hierarchy="ghost" size="md" iconOnly />}>
                      <MoreHorizontal />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {(t.status === "failed" || t.status === "retrying") && (
                        <>
                          <DropdownMenuItem onClick={() => retry(t)}>
                            <RotateCcw /> Try again now
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => toast(`Payment link sent to ${t.who}`)}>Send payment link</DropdownMenuItem>
                        </>
                      )}
                      {t.status === "disputed" && <DropdownMenuItem onClick={dispute}>Answer the dispute</DropdownMenuItem>}
                      {t.status === "paid" && (
                        <DropdownMenuItem variant="destructive" onClick={() => setRefund(t)}>
                          Refund
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem onClick={() => toast("Invoice downloaded")}>Download invoice</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </AdminTd>
            </AdminTr>
          ))}
        </tbody>
      </AdminTable>
      <AdminModal
        open={!!refund}
        onOpenChange={(o) => !o && setRefund(null)}
        title={refund ? `Refund ${money(refund.amount)} to ${refund.who}?` : "Refund"}
        subtitle="The money goes back to the card they paid with. This can't be undone."
        footer={
          <>
            <AdminButton hierarchy="ghost" onClick={() => setRefund(null)}>Cancel</AdminButton>
            <AdminButton
              onClick={() => {
                if (!refund) return
                setRows((r) => r.map((x) => (x.id === refund.id ? { ...x, status: "refunded" } : x)))
                toast(`${money(refund.amount)} refunded to ${refund.who}`, { description: "It reaches their card in 5 to 10 days." })
                setRefund(null)
              }}
            >
              Refund {refund ? money(refund.amount) : ""}
            </AdminButton>
          </>
        }
      >
        <p className="t-body-m text-a-text-2">{refund?.what}. Their access stays as it is until you change it in Students.</p>
      </AdminModal>
    </div>
  )
}

// Figma (Screens · Admin, atualizado 01/12/2026): Sales · 13 Transactions, 13d Refund, 13e Narrow screen
