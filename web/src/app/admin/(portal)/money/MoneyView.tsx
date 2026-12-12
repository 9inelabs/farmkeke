"use client";

// A-60 Money overview. Held payments (12 Dec 2026): every payment lands in
// Farmkeke's Paystack balance. Each farm's share is held until the order is
// confirmed, then staff pay the farm from Payouts. This shows the last 30
// days of payments, what's held now, and what needs a person: farms to pay,
// failed payouts, refunds in progress or failed, farms that owe for refunds.
import { usePaginatedQuery, useQuery } from "convex/react";
import Link from "next/link";
import { adminRoutes } from "@/components/admin/routes";
import { Notice, PageHeader, Panel, TableSkeleton } from "@/components/admin/ui";
import { admin } from "@/convex/admin";
import type { PaymentRow } from "@/convex/returns/adminMoney";
import { naira } from "@/lib/format";
import { PaymentsTable } from "./payments/PaymentsView";

export function MoneyView() {
  const o = useQuery(admin.money.overview, {});
  const recent = usePaginatedQuery(admin.money.payments, {}, { initialNumItems: 10 });

  return (
    <>
      <PageHeader
        title="Money"
        description="Every payment lands in Farmkeke's Paystack balance. Each farm's share is held until the shopper (or staff, by phone) confirms the order arrived in good condition, then staff pay the farm from Payouts. Farmkeke keeps its commission and the delivery fee."
      />
      {o && !o.live ? (
        <div className="mb-4">
          <Notice tone="pend">Payments are in test mode: no Paystack secret key is set on the server, so no real money moves and payouts to farms are simulated.</Notice>
        </div>
      ) : null}
      {o === undefined ? (
        <TableSkeleton />
      ) : (
        <>
          <h2 className="mb-3 text-sm font-semibold text-muted">Last 30 days{o.capped ? " (first 2,000 payments)" : ""}</h2>
          <div className="mb-6 grid grid-cols-4 gap-4 m:grid-cols-2">
            <Tile label={`Paid by shoppers · ${o.payments} ${o.payments === 1 ? "payment" : "payments"}`} value={naira(o.collectedKobo)} href={adminRoutes.payments} />
            <Tile label="Farms' shares" value={naira(o.farmSharesKobo)} />
            <Tile label="Farmkeke commission" value={naira(o.commissionKobo)} />
            <Tile label="Delivery fees" value={naira(o.deliveryKobo)} />
          </div>
          <h2 className="mb-3 text-sm font-semibold text-muted">Held for farms now</h2>
          <div className="mb-6 grid grid-cols-4 gap-4 m:grid-cols-2">
            <Tile label={`Held · ${o.heldOrders} ${o.heldOrders === 1 ? "order" : "orders"}`} value={naira(o.heldKobo)} href={adminRoutes.payouts} />
            <Tile label="Farms ready to pay" value={String(o.readyFarms)} href={adminRoutes.payouts} tone={o.readyFarms > 0 ? "pend" : undefined} />
            <Tile label="Failed payouts" value={String(o.payoutsFailed)} href={`${adminRoutes.payouts}?show=sent`} tone={o.payoutsFailed > 0 ? "err" : undefined} />
          </div>
          <h2 className="mb-3 text-sm font-semibold text-muted">Refunds</h2>
          <div className="mb-6 grid grid-cols-4 gap-4 m:grid-cols-2">
            <Tile label={`Refunds in progress · ${naira(o.refundsOpenKobo)}`} value={String(o.refundsOpen)} href={adminRoutes.refunds} />
            <Tile label="Failed refunds" value={String(o.refundsFailed)} href={adminRoutes.reconciliation} tone={o.refundsFailed > 0 ? "err" : undefined} />
            <Tile label={`Farms that owe for refunds · ${o.farmsOwing}`} value={naira(o.owedKobo)} href={adminRoutes.moneyFarms} />
          </div>
        </>
      )}
      <Panel
        title="Latest payments"
        padded={false}
        actions={
          <Link href={adminRoutes.payments} className="text-sm font-semibold">
            See all
          </Link>
        }
      >
        {recent.status === "LoadingFirstPage" ? <TableSkeleton /> : <PaymentsTable rows={recent.results as PaymentRow[]} />}
      </Panel>
    </>
  );
}

function Tile({ label, value, href, tone }: { label: string; value: string; href?: string; tone?: "err" | "pend" }) {
  const body = (
    <>
      <span className={`font-display text-[24px] leading-8 font-extrabold ${tone === "err" ? "text-err" : tone === "pend" ? "text-forest" : "text-ink"}`}>{value}</span>
      <span className="text-sm font-medium text-muted">{label}</span>
    </>
  );
  return href ? (
    <Link href={href} className="card flex flex-col gap-1 p-5 hover:shadow-[inset_0_0_0_1px_var(--color-forest)]">
      {body}
    </Link>
  ) : (
    <div className="card flex flex-col gap-1 p-5">{body}</div>
  );
}
