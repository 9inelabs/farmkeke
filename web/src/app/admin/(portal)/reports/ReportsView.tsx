"use client";

// Reports (convex/admin/reports.ts): shoppers and farms report a chat
// message, a review or the other person on an order, and every chat block
// lands here too. Aim to act within a day (App Store guideline 1.2):
// - a message: remove it (both sides then see "removed by Farmkeke"),
// - a review: hide it from the farm's page,
// - a person: read the chat, then suspend the account from their page if
//   needed and mark the report dealt with,
// - or close it with no action. The reporter is told either way.
import { useMutation, usePaginatedQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import Link from "next/link";
import { useState } from "react";
import { useStaff } from "@/components/admin/context";
import { REPORT_KIND, REPORT_REASON, REPORT_STATUS } from "@/components/admin/labels";
import { adminRoutes } from "@/components/admin/routes";
import { FilterTabs, LoadMore, Notice, PageHeader, Panel, ReasonDialog, StatusBadge, TableSkeleton } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";
import { admin } from "@/convex/admin";
import { dateTime } from "@/lib/format";

type Report = FunctionReturnType<typeof admin.reports.list>["page"][number];
type Status = "open" | "actioned" | "dismissed";
type Action = "remove_message" | "hide_review" | "resolve" | "dismiss";

const ACTION: Record<Action, { title: string; confirm: string; done: string; variant: "danger" | "dark" | "ghost" }> = {
  remove_message: { title: "Remove this message?", confirm: "Remove message", done: "Message removed. The reporter has been told.", variant: "danger" },
  hide_review: { title: "Hide this review?", confirm: "Hide review", done: "Review hidden. The reporter has been told.", variant: "danger" },
  resolve: { title: "Mark as dealt with?", confirm: "Mark dealt with", done: "Report closed. The reporter has been told.", variant: "dark" },
  dismiss: { title: "Close with no action?", confirm: "No action needed", done: "Report closed. The reporter has been told.", variant: "dark" },
};

export function ReportsView() {
  const me = useStaff();
  const [status, setStatus] = useState<Status>("open");
  const [message, setMessage] = useState<string | null>(null);
  const rows = usePaginatedQuery(admin.reports.list, { status }, { initialNumItems: 30 });
  const canAct = me.can("support.manage");

  return (
    <>
      <PageHeader
        title="Reports"
        description="Messages, reviews and people that shoppers and farms reported, and every chat block. Look at each within a day: remove a message, hide a review, or close it. The person who reported is told when you do."
      />
      {message ? (
        <div className="mb-4">
          <Notice tone="ok">{message}</Notice>
        </div>
      ) : null}
      <FilterTabs
        label="Show"
        value={status}
        onChange={(s) => {
          setStatus(s);
          setMessage(null);
        }}
        tabs={[
          { key: "open", label: "Open" },
          { key: "actioned", label: "Action taken" },
          { key: "dismissed", label: "No action" },
        ]}
      />
      {rows.status === "LoadingFirstPage" ? (
        <TableSkeleton />
      ) : rows.results.length === 0 ? (
        <Panel>
          <p className="p m-0 text-center text-muted">{status === "open" ? "Nothing waiting. New reports show here straight away." : "None yet."}</p>
        </Panel>
      ) : (
        <div className="flex flex-col gap-4">
          {rows.results.map((r) => (
            <ReportCard key={r._id} report={r} canAct={canAct && status === "open"} canRestore={canAct} canReadChat={me.can("chat.view")} onDone={setMessage} />
          ))}
        </div>
      )}
      <LoadMore status={rows.status} onMore={() => rows.loadMore(30)} />
    </>
  );
}

function ReportCard({
  report: r,
  canAct,
  canRestore,
  canReadChat,
  onDone,
}: {
  report: Report;
  canAct: boolean;
  canRestore: boolean;
  canReadChat: boolean;
  onDone: (m: string) => void;
}) {
  const act = useMutation(admin.reports.act);
  const restore = useMutation(admin.reports.restore);
  const [action, setAction] = useState<Action | null>(null);
  const [restoring, setRestoring] = useState(false);
  const removedOrHidden = r.messageRemoved === true || r.reviewHidden === true;
  const reportedHref = r.reported.userId ? (r.reported.isFarm && r.farm ? adminRoutes.farm(r.farm._id) : adminRoutes.customer(r.reported.userId)) : null;

  return (
    <Panel
      title={`${REPORT_KIND[r.kind] ?? r.kind}: ${REPORT_REASON[r.reason] ?? r.reason}`}
      description={`${dateTime(r.createdAt)} · reported by ${r.reporter.name} (${r.reporter.side === "farm" ? "farm" : "shopper"})`}
      actions={<StatusBadge map={REPORT_STATUS} status={r.status} />}
    >
      <div className="flex flex-col gap-3">
        {r.snapshot ? (
          <blockquote className="m-0 rounded-xl bg-canvas px-4 py-3 text-sm leading-[21px] whitespace-pre-line">
            {r.snapshot}
            {r.messageRemoved ? <span className="mt-1 block text-xs text-subtle">Removed from the chat</span> : null}
            {r.reviewHidden ? <span className="mt-1 block text-xs text-subtle">Hidden from the farm&apos;s page</span> : null}
          </blockquote>
        ) : null}
        {r.details ? (
          <p className="m-0 text-sm">
            <strong>What they said:</strong> {r.details}
          </p>
        ) : null}
        <dl className="m-0 grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1 text-sm">
          <dt className="text-muted">Reported</dt>
          <dd className="m-0">
            {reportedHref ? (
              <Link href={reportedHref} className="font-semibold text-forest underline-offset-2 hover:underline">
                {r.reported.name}
              </Link>
            ) : (
              r.reported.name
            )}
            {r.reported.isFarm ? " (farm)" : " (shopper)"}
            {r.reported.blocked ? <span className="badge b-err ml-2">Suspended</span> : null}
          </dd>
          {r.order ? (
            <>
              <dt className="text-muted">Order</dt>
              <dd className="m-0 flex flex-wrap gap-3">
                <Link href={adminRoutes.order(r.order._id)} className="font-semibold text-forest underline-offset-2 hover:underline">
                  {r.order.number}
                </Link>
                {canReadChat && r.kind !== "review" ? (
                  <Link href={adminRoutes.orderChat(r.order._id)} className="font-semibold text-forest underline-offset-2 hover:underline">
                    Read the chat
                  </Link>
                ) : null}
              </dd>
            </>
          ) : null}
          {r.outcome ? (
            <>
              <dt className="text-muted">Outcome</dt>
              <dd className="m-0">
                {r.outcome}
                {r.handledBy ? <span className="text-subtle"> · {r.handledBy}</span> : null}
                {r.handledAt ? <span className="text-subtle"> · {dateTime(r.handledAt)}</span> : null}
              </dd>
            </>
          ) : null}
        </dl>
        {canAct ? (
          <div className="flex flex-wrap gap-2">
            {r.kind === "message" && r.messageRemoved === false ? (
              <Button size="sm" variant="danger" onClick={() => setAction("remove_message")}>
                Remove message
              </Button>
            ) : null}
            {r.kind === "review" && r.reviewHidden === false ? (
              <Button size="sm" variant="danger" onClick={() => setAction("hide_review")}>
                Hide review
              </Button>
            ) : null}
            {r.kind === "user" || removedOrHidden ? (
              <Button size="sm" variant="dark" onClick={() => setAction("resolve")}>
                Mark dealt with
              </Button>
            ) : null}
            <Button size="sm" variant="ghost" onClick={() => setAction("dismiss")}>
              No action needed
            </Button>
          </div>
        ) : canRestore && removedOrHidden ? (
          <div>
            <Button size="sm" variant="ghost" onClick={() => setRestoring(true)}>
              {r.messageRemoved ? "Put the message back" : "Show the review again"}
            </Button>
          </div>
        ) : null}
        {r.kind === "user" && canAct ? (
          <p className="m-0 text-xs text-muted">
            To stop someone using Farmkeke, open their page from the name above and suspend the account, then mark this dealt with.
          </p>
        ) : null}
      </div>
      {action ? (
        <ReasonDialog
          open
          onClose={() => setAction(null)}
          title={ACTION[action].title}
          label="Note"
          hint="Saved in the audit log. The person who reported isn't shown it."
          confirmLabel={ACTION[action].confirm}
          variant={ACTION[action].variant}
          onConfirm={async (note) => {
            await act({ reportId: r._id, action, note });
            onDone(ACTION[action].done);
          }}
        />
      ) : null}
      {restoring ? (
        <ReasonDialog
          open
          onClose={() => setRestoring(false)}
          title={r.messageRemoved ? "Put the message back?" : "Show the review again?"}
          label="Note"
          confirmLabel="Put back"
          onConfirm={async (note) => {
            await restore({ reportId: r._id, note });
            onDone("Put back.");
          }}
        />
      ) : null}
    </Panel>
  );
}
