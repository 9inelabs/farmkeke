// Audit SEC-06 (9 Dec 2026): a guest confirms their phone (code by text) or
// email (code by email) before their delivery order reaches the farm. Shown
// on the order-placed screen while convex/guestVerify.status says it's needed.
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useAction, useMutation } from "convex/react";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { ShieldCheck } from "@/components/icons";
import { Button, Notice, Text, TextField } from "@/components/ui";
import { deviceId } from "@/lib/deviceId";
import { errorCode, errorData, errorMessage } from "@/lib/errors";
import { successFeedback } from "@/lib/haptics";
import { colors, radii, spacing } from "@/theme/tokens";

export type ConfirmStatus = { needed: boolean; phone: string; email: string | null; textAvailable: boolean };

const MESSAGES: Record<string, string> = {
  CODE_EXPIRED: "That code has expired. Ask for a new one.",
  TOO_MANY_ATTEMPTS: "Too many wrong tries. Ask for a new code.",
  RATE_LIMITED: "Too many codes have been sent. Wait an hour and try again.",
  SMS_UNAVAILABLE: "We can't send texts right now. Use your email instead.",
  SMS_FAILED: "The text didn't go through. Try again, or use your email.",
  EMAIL_NOT_CONFIGURED: "We can't send emails right now. Try a text instead.",
};

function message(e: unknown) {
  const code = errorCode(e);
  if (code === "INVALID_CODE") {
    const left = errorData<{ attemptsLeft?: number }>(e).attemptsLeft;
    return left !== undefined ? `That code isn't right. ${left} ${left === 1 ? "try" : "tries"} left.` : "That code isn't right.";
  }
  return (code && MESSAGES[code]) || errorMessage(e);
}

export function ConfirmContact({ checkoutId, status }: { checkoutId: Id<"checkouts">; status: ConfirmStatus }) {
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
      await sendCode({ checkoutId, by, device: await deviceId() });
      setSentBy(by);
      setCode("");
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(null);
    }
  };

  const check = async () => {
    if (code.length !== 6) {
      setError("Enter the 6-digit code.");
      return;
    }
    setBusy("confirm");
    setError(null);
    try {
      await confirm({ checkoutId, code });
      successFeedback();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <View style={styles.card} accessibilityRole="summary">
      <View style={styles.head}>
        <ShieldCheck size={22} color={colors.forest} />
        <Text variant="heading" style={styles.flex}>
          Confirm your order
        </Text>
      </View>
      <Text variant="body" color={colors.inkSoft}>
        To send it to the farm, confirm it's you with a 6-digit code.
        {sentBy === null ? " Where should we send it?" : ""}
      </Text>
      {sentBy !== null ? (
        <>
          <Text variant="small" color={colors.inkSoft}>
            We sent a code to {sentBy === "sms" ? status.phone : status.email}. It works for 10 minutes.
          </Text>
          <TextField
            label="Code"
            value={code}
            onChangeText={(t) => {
              setCode(t.replace(/\D/g, "").slice(0, 6));
              setError(null);
            }}
            keyboardType="number-pad"
            maxLength={6}
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            error={error}
          />
          <Button label="Confirm and send to the farm" fullWidth loading={busy === "confirm"} onPress={() => void check()} />
        </>
      ) : error !== null ? (
        <Notice tone="error">{error}</Notice>
      ) : null}
      <View style={styles.choices}>
        {status.textAvailable ? (
          <Button
            label={sentBy === "sms" ? "Text a new code" : `Text ${status.phone}`}
            variant={sentBy === null ? "primary" : "ghost"}
            size="small"
            loading={busy === "sms"}
            onPress={() => void send("sms")}
          />
        ) : null}
        {status.email !== null ? (
          <Button
            label={sentBy === "email" ? "Email a new code" : `Email ${status.email}`}
            variant={sentBy === null && !status.textAvailable ? "primary" : "ghost"}
            size="small"
            loading={busy === "email"}
            onPress={() => void send("email")}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radii.lg,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.lime,
  },
  head: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  flex: { flex: 1 },
  choices: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
});
