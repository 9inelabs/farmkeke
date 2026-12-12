"use client";

// A-60 Farm debts: what farms owe for refunds Farmkeke paid after the farm
// was paid (mostly orders paid under the old Paystack split, before 12 Dec
// 2026). It comes off the farm's next payout, or staff forgive it here. A
// negative amount is a credit Farmkeke adds to the next payout. Refunds while
// the money is still held come out of the held share, so they never land here.
import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { useStaff } from "@/components/admin/context";
import { FormError } from "@/components/admin/errors";
import { koboFrom, NairaField } from "@/components/admin/inputs";
import { adminRoutes } from "@/components/admin/routes";
import { DataTable, Notice, PageHeader, Panel, ReasonDialog, TableSkeleton, type Column } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";
import { admin } from "@/convex/admin";
import type { MoneyFarmRow } from "@/convex/returns/adminMoney";
import { naira } from "@/lib/format";

export function FarmAccountsView() {
  const me = useStaff();
  const rows = useQuery(admin.money.farms, { show: "owing" });
  const forgive = useMutation(admin.money.forgiveDebt);
  const [forgiving, setForgiving] = useState<MoneyFarmRow | null>(null);
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const canManage = me.can("money.manage");

  const columns: Column<MoneyFarmRow>[] = [
    { key: "farm", label: "Farm", render: (r) => <strong>{r.name}</strong> },
    {
      key: "owed",
      label: "Owes",
      render: (r) => (r.owedKobo > 0 ? <strong>{naira(r.owedKobo)}</strong> : <span className="text-muted">Credit {naira(-r.owedKobo)}</span>),
    },
    {
      key: "how",
      label: "How it's settled",
      className: "min-w-[240px]",
      render: (r) => (r.owedKobo > 0 ? "Taken off the farm's next payout" : "Added to the farm's next payout"),
    },
    ...(canManage
      ? [
          {
            key: "act",
            label: "Action",
            render: (r: MoneyFarmRow) =>
              r.owedKobo > 0 ? (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setAmount("");
                    setForgiving(r);
                  }}
                >
                  Forgive
                </Button>
              ) : null,
          },
        ]
      : []),
  ];

  return (
    <>
      <PageHeader
        title="Farm debts"
        description="What farms owe for refunds Farmkeke paid after the farm had been paid. It comes off the farm's next payout. Refunds while Farmkeke still holds the money come out of the held share instead, so they don't appear here."
        back={{ href: adminRoutes.money, label: "Money" }}
      />
      {message ? (
        <div className="mb-4">
          <Notice tone="ok">{message}</Notice>
        </div>
      ) : null}
      <Panel padded={false}>
        {rows === undefined ? (
          <TableSkeleton />
        ) : (
          <DataTable
            caption="Farms that owe for refunds"
            columns={columns}
            rows={rows}
            rowKey={(r) => r.farmId}
            rowHref={(r) => adminRoutes.farm(r.farmId)}
            empty="No farm owes anything."
          />
        )}
      </Panel>
      <ReasonDialog
        open={forgiving !== null}
        onClose={() => setForgiving(null)}
        title={forgiving ? `Forgive what ${forgiving.name} owes` : ""}
        description={forgiving ? `The farm owes ${naira(forgiving.owedKobo)}. Farmkeke carries what you forgive; it won't be taken off the farm's payouts.` : undefined}
        confirmLabel="Forgive"
        variant="danger"
        onConfirm={async (reason) => {
          if (!forgiving) return;
          const kobo = koboFrom(amount);
          if (kobo === null || kobo <= 0 || kobo > forgiving.owedKobo) throw new FormError(`Enter an amount up to ${naira(forgiving.owedKobo)}.`);
          await forgive({ farmId: forgiving.farmId, amountKobo: kobo, reason });
          setMessage(`Forgave ${naira(kobo)} for ${forgiving.name}.`);
        }}
      >
        <NairaField label="Amount to forgive" value={amount} onChange={setAmount} hint={forgiving ? `Up to ${naira(forgiving.owedKobo)}` : undefined} />
      </ReasonDialog>
    </>
  );
}
