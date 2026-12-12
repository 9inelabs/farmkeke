"use client";

// Report a chat message, a review or a person (convex/moderation.ts). Pick a
// reason, add details if you like, send. Staff handle it on Admin, Reports.
import { Flag } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Dialog";
import { TextArea } from "@/components/ui/Field";
import { errorCode } from "@/lib/auth";

export type ReportReason = "abuse" | "spam" | "scam" | "inappropriate" | "other";

const REASONS: { key: ReportReason; title: string; note?: string }[] = [
  { key: "abuse", title: "Abusive or threatening" },
  { key: "inappropriate", title: "Offensive or inappropriate" },
  { key: "scam", title: "Scam", note: "Asking to pay outside Farmkeke, or fake details" },
  { key: "spam", title: "Spam" },
  { key: "other", title: "Something else" },
];

function message(e: unknown) {
  const code = errorCode(e);
  if (code === "RATE_LIMITED") return "You've sent a lot of reports. Wait a little, then try again.";
  if (code === "NOT_SIGNED_IN") return "Sign in to report this.";
  if (code === "CANNOT_REPORT") return "You can't report this.";
  if (code === "NOT_FOUND") return "This has already been taken down.";
  return "We couldn't send that. Check your connection and try again.";
}

export function ReportDialog({
  open,
  onClose,
  title,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  /** "Report this message", "Report this review", "Report Ada Greens" */
  title: string;
  onSubmit: (reason: ReportReason, details: string | undefined) => Promise<unknown>;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} width={480}>
      {/* Remount on each open so it starts fresh */}
      {open ? <ReportForm onClose={onClose} onSubmit={onSubmit} /> : null}
    </Modal>
  );
}

function ReportForm({ onClose, onSubmit }: { onClose: () => void; onSubmit: (reason: ReportReason, details: string | undefined) => Promise<unknown> }) {
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <span aria-hidden className="flex size-14 items-center justify-center rounded-full bg-tint text-forest">
          <Flag className="size-6" strokeWidth={1.75} />
        </span>
        <p className="m-0 font-display text-lg font-bold">Thanks for telling us</p>
        <p className="sm m-0">
          Farmkeke will look at this within a day and take action if it breaks our rules. We&apos;ll let you know when we have. The other person isn&apos;t told who
          reported them.
        </p>
        <Button variant="dark" fullWidth onClick={onClose}>
          Done
        </Button>
      </div>
    );
  }

  const submit = async () => {
    if (reason === null || busy) return;
    setBusy(true);
    setError(null);
    try {
      await onSubmit(reason, details.trim() || undefined);
      setSent(true);
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <p className="sm m-0">What&apos;s wrong? Only Farmkeke sees your report.</p>
      <fieldset className="m-0 flex flex-col gap-1 border-0 p-0">
        <legend className="sr-only">Reason</legend>
        {REASONS.map((r) => (
          <label key={r.key} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 hover:bg-canvas">
            <input type="radio" name="report-reason" className="size-5 accent-forest" checked={reason === r.key} onChange={() => setReason(r.key)} />
            <span className="flex flex-col">
              <span className="text-[15px] font-semibold">{r.title}</span>
              {r.note ? <span className="cap">{r.note}</span> : null}
            </span>
          </label>
        ))}
      </fieldset>
      <TextArea label="Details" labelNote="(optional)" rows={3} maxLength={500} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Tell us what happened" />
      {error ? (
        <p role="alert" className="field-error m-0">
          {error}
        </p>
      ) : null}
      <Button type="submit" variant="dark" fullWidth loading={busy} disabled={reason === null}>
        Send report
      </Button>
    </form>
  );
}
