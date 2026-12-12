"use client";

// Held payments (12 Dec 2026): Farmkeke holds each farm's share of a paid
// order until someone confirms it arrived in good condition: the shopper
// ("I've received it"), the code at the farm, or staff after calling the
// shopper. Then staff pay the farm here, one Paystack transfer per farm for
// all its confirmed orders. Paystack's transfer fee and anything the farm
// owes for earlier refunds come off the payout. Nothing is paid on its own.
//
// Tabs: ready to pay (by farm), delivered but not confirmed (call the
// shopper), problems reported, and payouts sent or failed (send again).
import { useMutation, usePaginatedQuery, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { Phone } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useStaff } from "@/components/admin/context";
import { CONFIRMED_VIA, ORDER_STATUS, PAYOUT_STATUS } from "@/components/admin/labels";
import { adminRoutes } from "@/components/admin/routes";
import {
  ConfirmDialog,
  DataTable,
  FilterTabs,
  LoadMore,
  Notice,
  PageHeader,
  Panel,
  ReasonDialog,
  StatusBadge,
  TableSkeleton,
  type Column,
} from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";
import { admin } from "@/convex/admin";
import { dateTime, naira, plural } from "@/lib/format";

type Queue = FunctionReturnType<typeof admin.payouts.queue>;
type ReadyFarm = Queue["ready"][number];
type HeldOrder = Queue["unconfirmed"][number];
type PayoutRow = FunctionReturnType<typeof admin.payouts.history>["page"][number];
type Show = "ready" | "unconfirmed" | "problems" | "sent";

const SHOWS: Show[] = ["ready", "unconfirmed", "problems", "sent"];

export function PayoutsView() {
  const me = useStaff();
  const params = useSearchParams();
  const initial = params.get("show") as Show | null;
  const [show, setShow] = useState<Show>(initial && SHOWS.includes(initial) ? initial : "ready");
  const queue = useQuery(admin.payouts.queue, {});
  const [message, setMessage] = useState<string | null>(null);
  const canPay = me.can("payouts.release");

  return (
    <>
      <PageHeader
        title="Payouts to farms"
        description="Farmkeke holds each farm's share until the order is confirmed: by the shopper, by the code at the farm, or by you after calling the shopper. Then pay the farm here. Paystack's transfer fee, and anything the farm owes for earlier refunds, come off the payout. Nothing is paid automatically."
        back={{ href: adminRoutes.money, label: "Money" }}
      />
      {queue && !queue.live ? (
        <div className="mb-4">
          <Notice tone="pend">Test mode: no Paystack secret key is set on the server. Payouts are marked sent without moving real money.</Notice>
        </div>
      ) : null}
      {message ? (
        <div className="mb-4">
          <Notice tone="ok">{message}</Notice>
        </div>
      ) : null}
      {queue === undefined ? (
        <TableSkeleton />
      ) : (
        <>
          <div className="mb-6 grid grid-cols-4 gap-4 m:grid-cols-2">
            <Stat label="Held for farms" value={naira(queue.heldKobo)} />
            <Stat label={`Ready to pay · ${plural(queue.ready.length, "farm")}`} value={naira(queue.readyKobo)} />
            <Stat label={`Delivered, not confirmed · ${queue.unconfirmed.length}`} value={naira(sum(queue.unconfirmed))} />
            <Stat label={`On the way to shoppers · ${queue.onTheWay}`} value={naira(queue.onTheWayKobo)} />
          </div>
          {queue.capped ? (
            <div className="mb-4">
              <Notice tone="pend">Showing the first 2,000 held orders. Pay the oldest farms first; the rest appear as these clear.</Notice>
            </div>
          ) : null}
          <FilterTabs
            label="Show"
            value={show}
            onChange={setShow}
            tabs={[
              { key: "ready", label: "Ready to pay", count: queue.ready.length },
              { key: "unconfirmed", label: "Delivered, not confirmed", count: queue.unconfirmed.length },
              { key: "problems", label: "Problem reported", count: queue.problems.length + queue.onHold.length },
              { key: "sent", label: "Sent and failed" },
            ]}
          />
          {show === "ready" ? <ReadyList farms={queue.ready} canPay={canPay} onDone={setMessage} /> : null}
          {show === "unconfirmed" ? <Unconfirmed orders={queue.unconfirmed} canPay={canPay} onDone={setMessage} /> : null}
          {show === "problems" ? <Problems orders={[...queue.problems, ...queue.onHold]} /> : null}
        </>
      )}
      {show === "sent" ? <History canPay={canPay} onDone={setMessage} /> : null}
    </>
  );
}

const sum = (orders: { shareKobo: number }[]) => orders.reduce((s, o) => s + o.shareKobo, 0);

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card flex flex-col gap-1 p-5">
      <span className="font-display text-[24px] leading-8 font-extrabold text-ink">{value}</span>
      <span className="text-sm font-medium text-muted">{label}</span>
    </div>
  );
}

/** Ready to pay: one card per farm, one button per farm. */
function ReadyList({ farms, canPay, onDone }: { farms: ReadyFarm[]; canPay: boolean; onDone: (m: string) => void }) {
  const release = useMutation(admin.payouts.release);
  const [paying, setPaying] = useState<ReadyFarm | null>(null);
  if (farms.length === 0) {
    return (
      <Panel>
        <p className="p m-0 text-center text-muted">No confirmed orders waiting. Farms appear here once their orders are confirmed.</p>
      </Panel>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      {farms.map((f) => (
        <Panel
          key={f.farmId}
          title={f.farmName}
          description={`${f.bankName} ••${f.accountLast4} · ${f.accountName}`}
          actions={
            canPay ? (
              <Button size="sm" variant="lime" disabled={!f.canRelease} onClick={() => setPaying(f)}>
                Pay {naira(f.amountKobo)}
              </Button>
            ) : null
          }
          padded={false}
        >
          <div className="flex flex-wrap gap-x-6 gap-y-1 px-6 pt-1 pb-3 text-sm text-muted m:px-4">
            <span>
              {plural(f.orders.length, "order")}: <strong className="text-ink">{naira(f.grossKobo)}</strong>
            </span>
            {f.debtKobo > 0 ? <span>Owes for earlier refunds: −{naira(f.debtKobo)}</span> : null}
            {f.debtKobo < 0 ? <span>Credit: +{naira(-f.debtKobo)}</span> : null}
            <span>Paystack fee: −{naira(f.feeKobo)}</span>
            <span>
              Farm receives: <strong className="text-ink">{naira(f.amountKobo)}</strong>
            </span>
          </div>
          {!f.canRelease ? (
            <div className="px-6 pb-3 m:px-4">
              <Notice tone="pend">
                Nothing to send yet: what the farm owes, plus the fee, is more than these orders. It stays held until the farm has more confirmed orders.
              </Notice>
            </div>
          ) : null}
          {f.payoutInFlight ? (
            <div className="px-6 pb-3 m:px-4">
              <Notice tone="info">An earlier payout to this farm is still on its way. You can still pay these orders.</Notice>
            </div>
          ) : null}
          <DataTable
            caption={`${f.farmName}'s confirmed orders`}
            columns={orderColumns("ready")}
            rows={f.orders}
            rowKey={(o) => o.orderId}
            rowHref={(o) => adminRoutes.order(o.orderId)}
          />
        </Panel>
      ))}
      <ConfirmDialog
        open={paying !== null}
        onClose={() => setPaying(null)}
        title={paying ? `Pay ${paying.farmName} ${naira(paying.amountKobo)}` : ""}
        description={
          paying
            ? `One Paystack transfer to ${paying.bankName} ••${paying.accountLast4} (${paying.accountName}) for ${plural(paying.orders.length, "confirmed order")}. This can't be undone.`
            : undefined
        }
        confirmLabel="Pay the farm"
        variant="lime"
        onConfirm={async () => {
          if (!paying) return;
          const r = await release({ farmId: paying.farmId, orderIds: paying.orders.map((o) => o.orderId) });
          onDone(`${r.reference}: ${naira(r.amountKobo)} is on its way to ${paying.farmName}. The status updates when Paystack confirms it.`);
        }}
      >
        {paying ? (
          <dl className="m-0 grid grid-cols-[1fr_auto] gap-x-6 gap-y-2 text-sm">
            <dt className="text-muted">Farm&apos;s share of {plural(paying.orders.length, "order")}</dt>
            <dd className="m-0 text-right">{naira(paying.grossKobo)}</dd>
            {paying.debtKobo > 0 ? (
              <>
                <dt className="text-muted">Owed for earlier refunds</dt>
                <dd className="m-0 text-right">−{naira(paying.debtKobo)}</dd>
              </>
            ) : null}
            {paying.debtKobo < 0 ? (
              <>
                <dt className="text-muted">Credit owed to the farm</dt>
                <dd className="m-0 text-right">+{naira(-paying.debtKobo)}</dd>
              </>
            ) : null}
            <dt className="text-muted">Paystack transfer fee</dt>
            <dd className="m-0 text-right">−{naira(paying.feeKobo)}</dd>
            <dt className="font-semibold">The farm receives</dt>
            <dd className="m-0 text-right font-semibold">{naira(paying.amountKobo)}</dd>
          </dl>
        ) : null}
      </ConfirmDialog>
    </div>
  );
}

function orderColumns(kind: "ready" | "unconfirmed" | "problems"): Column<HeldOrder | ReadyFarm["orders"][number]>[] {
  return [
    { key: "n", label: "Order", render: (o) => o.number },
    ...(kind !== "ready" ? [{ key: "farm", label: "Farm", render: (o: HeldOrder | ReadyFarm["orders"][number]) => ("farmName" in o ? o.farmName : "") }] : []),
    { key: "share", label: "Farm's share", render: (o) => <strong>{naira(o.shareKobo)}</strong> },
    {
      key: "shopper",
      label: "Shopper",
      render: (o) => (
        <span>
          {o.shopperName}
          {o.shopperPhone ? (
            <a href={`tel:${o.shopperPhone}`} className="flex items-center gap-1 text-xs text-muted underline-offset-2 hover:underline">
              <Phone aria-hidden className="size-3" />
              {o.shopperPhone}
            </a>
          ) : null}
        </span>
      ),
    },
    kind === "ready"
      ? {
          key: "how",
          label: "Confirmed",
          className: "min-w-[180px]",
          render: (o) => (
            <span>
              {CONFIRMED_VIA[o.confirmedVia ?? ""] ?? "Confirmed"}
              {o.confirmedAt ? <span className="block text-xs text-subtle">{dateTime(o.confirmedAt)}</span> : null}
              {o.confirmNote ? <span className="block text-xs text-subtle">{o.confirmNote}</span> : null}
            </span>
          ),
        }
      : {
          key: "status",
          label: "Status",
          render: (o) => <StatusBadge map={ORDER_STATUS} status={o.status} />,
        },
    {
      key: "delivered",
      label: kind === "ready" ? "Delivered" : "Delivered or collected",
      render: (o) => (o.deliveredAt ? dateTime(o.deliveredAt) : "–"),
    },
  ];
}

/** Delivered, not confirmed: call the shopper, then confirm by phone (or remind them). */
function Unconfirmed({ orders, canPay, onDone }: { orders: HeldOrder[]; canPay: boolean; onDone: (m: string) => void }) {
  const confirm = useMutation(admin.payouts.confirmByPhone);
  const remind = useMutation(admin.payouts.remindShopper);
  const [confirming, setConfirming] = useState<HeldOrder | null>(null);
  const columns: Column<HeldOrder>[] = [
    ...(orderColumns("unconfirmed") as Column<HeldOrder>[]),
    ...(canPay
      ? [
          {
            key: "act",
            label: "Action",
            className: "min-w-[220px]",
            render: (o: HeldOrder) => (
              <span className="flex flex-wrap gap-2">
                <Button size="sm" variant="ghost" onClick={() => setConfirming(o)}>
                  Confirmed by phone
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={async () => {
                    await remind({ orderId: o.orderId });
                    onDone(`Asked ${o.shopperName} to confirm order ${o.number}.`);
                  }}
                >
                  Remind shopper
                </Button>
              </span>
            ),
          },
        ]
      : []),
  ];
  return (
    <>
      <div className="mb-4">
        <Notice tone="info">
          These were delivered or collected, but the shopper hasn&apos;t confirmed. Call them to check everything arrived in good condition. If they report a problem
          instead, it moves to Problem reported.
        </Notice>
      </div>
      <Panel padded={false}>
        <DataTable
          caption="Delivered, not confirmed"
          columns={columns}
          rows={orders}
          rowKey={(o) => o.orderId}
          rowHref={(o) => adminRoutes.order(o.orderId)}
          empty="Every delivered order is confirmed."
        />
      </Panel>
      <ReasonDialog
        open={confirming !== null}
        onClose={() => setConfirming(null)}
        title={confirming ? `Confirm order ${confirming.number} by phone` : ""}
        description={
          confirming
            ? `Only after ${confirming.shopperName} told you on the phone that everything arrived in good condition. ${confirming.farmName}'s ${naira(confirming.shareKobo)} then becomes ready to pay.`
            : undefined
        }
        label="Note about the call"
        hint="Who you spoke to and what they said. Saved on the order and in the audit log."
        confirmLabel="Confirm"
        variant="lime"
        onConfirm={async (note) => {
          if (!confirming) return;
          await confirm({ orderId: confirming.orderId, note });
          onDone(`Order ${confirming.number} confirmed. It's now ready to pay.`);
        }}
      />
    </>
  );
}

function Problems({ orders }: { orders: HeldOrder[] }) {
  return (
    <>
      <div className="mb-4">
        <Notice tone="info">
          Money stays held while a problem is open. Decide it from Disputes: a refund comes out of the farm&apos;s held share, and whatever is left becomes ready to pay.
        </Notice>
      </div>
      <Panel padded={false}>
        <DataTable
          caption="Problem reported"
          columns={orderColumns("problems") as Column<HeldOrder>[]}
          rows={orders}
          rowKey={(o) => o.orderId}
          rowHref={(o) => adminRoutes.order(o.orderId)}
          empty="No problems reported on held orders."
        />
      </Panel>
    </>
  );
}

function History({ canPay, onDone }: { canPay: boolean; onDone: (m: string) => void }) {
  const rows = usePaginatedQuery(admin.payouts.history, {}, { initialNumItems: 30 });
  const retry = useMutation(admin.payouts.retry);
  const [retrying, setRetrying] = useState<PayoutRow | null>(null);
  const columns: Column<PayoutRow>[] = [
    {
      key: "ref",
      label: "Payout",
      render: (p) => (
        <span>
          <strong>{p.reference}</strong>
          <span className="block text-xs text-subtle">{p.farmName}</span>
        </span>
      ),
    },
    { key: "amt", label: "Sent", render: (p) => <strong>{naira(p.amountKobo)}</strong> },
    {
      key: "sum",
      label: "Made up of",
      className: "min-w-[200px]",
      render: (p) => (
        <span className="text-xs text-muted">
          {naira(p.grossKobo)} for {p.orderNumbers.join(", ") || "–"}
          {p.debtKobo > 0 ? `, −${naira(p.debtKobo)} owed` : p.debtKobo < 0 ? `, +${naira(-p.debtKobo)} credit` : ""}
          {p.feeKobo > 0 ? `, −${naira(p.feeKobo)} fee` : ""}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (p) => (
        <span className="flex flex-col gap-1">
          <span className="flex flex-wrap gap-1.5">
            <StatusBadge map={PAYOUT_STATUS} status={p.status} />
            {p.simulated ? <span className="badge b-grey">Test</span> : null}
          </span>
          {p.failureReason ? <span className="text-xs text-err">{p.failureReason}</span> : null}
        </span>
      ),
    },
    { key: "bank", label: "Bank", render: (p) => `${p.bankName} ••${p.accountLast4}` },
    {
      key: "at",
      label: "Paid",
      render: (p) => (
        <span>
          {dateTime(p.sentAt ?? p.createdAt)}
          {p.releasedByName ? <span className="block text-xs text-subtle">by {p.releasedByName}</span> : null}
        </span>
      ),
    },
    ...(canPay
      ? [
          {
            key: "act",
            label: "Action",
            render: (p: PayoutRow) =>
              p.status === "failed" ? (
                <Button size="sm" variant="ghost" onClick={() => setRetrying(p)}>
                  Send again
                </Button>
              ) : null,
          },
        ]
      : []),
  ];
  return (
    <>
      <Panel padded={false}>
        {rows.status === "LoadingFirstPage" ? (
          <TableSkeleton />
        ) : (
          <DataTable caption="Payouts" columns={columns} rows={rows.results as PayoutRow[]} rowKey={(p) => p._id} empty="No payouts yet." />
        )}
      </Panel>
      <LoadMore status={rows.status} onMore={() => rows.loadMore(30)} />
      <ReasonDialog
        open={retrying !== null}
        onClose={() => setRetrying(null)}
        title={retrying ? `Send ${retrying.reference} to ${retrying.farmName} again` : ""}
        description={
          retrying
            ? `First check Paystack's Transfers page for ${retrying.reference}. If it already went through there, don't send it again. It goes to the farm's current bank account.`
            : undefined
        }
        confirmLabel="Send again"
        variant="lime"
        onConfirm={async (reason) => {
          if (!retrying) return;
          await retry({ payoutId: retrying._id, reason });
          onDone("Sending again. The status updates when Paystack replies.");
        }}
      />
    </>
  );
}
