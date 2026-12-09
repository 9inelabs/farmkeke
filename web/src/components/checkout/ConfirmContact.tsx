"use client";

// Audit SEC-06 (9 Dec 2026): a guest confirms their phone (code by text) or
// email (code by email) before their delivery order reaches the farm. Shown
// on the order-placed page while convex/guestVerify.status says it's needed.
import { useAction, useMutation } from "convex/react";
import { ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { api, type Id } from "@/convex/api";
import { errorCode } from "@/lib/auth";

export type ConfirmStatus = { needed: boolean; phone: string; email: string | null; textAvailable: boolean };

const MESSAGES: Record<string, string> = {
  INVALID_CODE: "That code isn't right. Check it and try again.",
  CODE_EXPIRED: "That code has expired. Ask for a new one.",
  TOO_MANY_ATTEMPTS: "Too many wrong tries. Ask for a new code.",
  RATE_LIMITED: "Too many codes have been sent. Wait an hour and try again.",
  SMS_UNAVAILABLE: "We can't send texts right now. Use your email instead.",
  SMS_FAILED: "The text didn't go through. Try again, or use your email.",
  EMAIL_NOT_CONFIGURED: "We can't send emails right now. Try a text instead.",
};
const message = (e: unknown) => MESSAGES[errorCode(e) ?? ""] ?? "Something went wrong. Please try again.";

// A random id for this browser, for the per-device code limit (not a tracker)
function browserId(): string | undefined {
  try {
    const saved = localStorage.getItem("farmkeke-device-id");
    if (saved) return saved;
    const made = Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => n.toString(16).padStart(8, "0")).join("");
    localStorage.setItem("farmkeke-device-id", made);
    return made;
  } catch {
    return undefined;
  }
}

export function ConfirmContact({ checkoutId, status }: { checkoutId: string; status: ConfirmStatus }) {
  const sendCode = useAction(api.guestVerify.sendCode);
  const confirm = useMutation(api.guestVerify.confirm);
  const [sentBy, setSentBy] = useState<"sms" | "email" | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState<"sms" | "email" | "confirm" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const send = async (by: "sms" | "email") => {
    setBusy(by);
    setError(null);
    try {
      const device = browserId();
      await sendCode({ checkoutId: checkoutId as Id<"checkouts">, by, ...(device ? { device } : {}) });
      setSentBy(by);
      setCode("");
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(null);
    }
  };

  const check = async (e: FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) {
      setError("Enter the 6-digit code.");
      return;
    }
    setBusy("confirm");
    setError(null);
    try {
      await confirm({ checkoutId: checkoutId as Id<"checkouts">, code });
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <section aria-labelledby="confirm-title" className="mt-6 rounded-[20px] bg-white px-6 py-5 shadow-[inset_0_0_0_1.5px_var(--color-lime)] m:px-4 m:py-4">
      <div className="flex items-center gap-2.5">
        <ShieldCheck aria-hidden className="size-5 text-forest" strokeWidth={1.9} />
        <h2 id="confirm-title" className="m-0 text-base font-bold">
          Confirm your order
        </h2>
      </div>
      <p className="p mt-2">
        To send it to the farm, confirm it&apos;s you with a 6-digit code.{sentBy === null ? " Where should we send it?" : ""}
      </p>
      {sentBy !== null ? (
        <form onSubmit={(e) => void check(e)} className="mt-3 flex flex-col gap-3">
          <p className="sm m-0">
            We sent a code to {sentBy === "sms" ? status.phone : status.email}. It works for 10 minutes.
          </p>
          <TextField
            label="Code"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
              setError(null);
            }}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            error={error ?? undefined}
          />
          <Button type="submit" loading={busy === "confirm"} fullWidth>
            Confirm and send to the farm
          </Button>
        </form>
      ) : error !== null ? (
        <p role="alert" className="field-error mt-3 mb-0">
          {error}
        </p>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2.5">
        {status.textAvailable ? (
          <Button variant={sentBy === null ? "lime" : "ghost"} size="sm" loading={busy === "sms"} onClick={() => void send("sms")}>
            {sentBy === "sms" ? "Text a new code" : `Text ${status.phone}`}
          </Button>
        ) : null}
        {status.email !== null ? (
          <Button
            variant={sentBy === null && !status.textAvailable ? "lime" : "ghost"}
            size="sm"
            loading={busy === "email"}
            onClick={() => void send("email")}
          >
            {sentBy === "email" ? "Email a new code" : `Email ${status.email}`}
          </Button>
        ) : null}
      </div>
    </section>
  );
}
