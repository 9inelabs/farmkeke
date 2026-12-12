// Report a chat message, a review or a person (App Store guideline 1.2).
// Pick a reason, add details if you like, send. Farmkeke staff see it on
// Admin, Reports and act within a day; the reporter gets a notification when
// it's been looked at.
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Close, Flag } from "@/components/icons";
import { BottomSheet, Button, Notice, RadioRow, Text, TextField } from "@/components/ui";
import { errorMessage } from "@/lib/errors";
import { colors, radii, spacing } from "@/theme/tokens";
import { fonts } from "@/theme/typography";

export type ReportReason = "abuse" | "spam" | "scam" | "inappropriate" | "other";

const REASONS: { key: ReportReason; title: string; subtitle?: string }[] = [
  { key: "abuse", title: "Abusive or threatening" },
  { key: "inappropriate", title: "Offensive or inappropriate" },
  { key: "scam", title: "Scam", subtitle: "Asking to pay outside Farmkeke, or fake details" },
  { key: "spam", title: "Spam" },
  { key: "other", title: "Something else" },
];

type Props = {
  visible: boolean;
  onClose: () => void;
  /** "Report this message", "Report this review", "Report Ada Greens" */
  title: string;
  /** Throws to show the error */
  onSubmit: (reason: ReportReason, details: string | undefined) => Promise<void>;
};

export function ReportSheet({ visible, onClose, title, onSubmit }: Props) {
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  // Start fresh each time it opens
  useEffect(() => {
    if (!visible) return;
    setReason(null);
    setDetails("");
    setError(null);
    setSent(false);
  }, [visible]);

  const submit = async () => {
    if (reason === null || busy) return;
    setBusy(true);
    setError(null);
    try {
      await onSubmit(reason, details.trim() || undefined);
      setSent(true);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} handle={false}>
      <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={10} onPress={onClose} style={styles.close}>
        <Close size={20} color={colors.ink} strokeWidth={2} />
        <Text variant="bodyMedium">Close</Text>
      </Pressable>
      {sent ? (
        <View style={styles.done}>
          <View style={styles.icon}>
            <Flag size={26} color={colors.forest} />
          </View>
          <Text align="center" accessibilityRole="header" style={styles.title}>
            Thanks for telling us
          </Text>
          <Text variant="caption" align="center">
            Farmkeke will look at this within a day and take action if it breaks our rules. We&apos;ll let you know when we have. The other person isn&apos;t told who reported them.
          </Text>
          <Button label="Done" variant="black" size="large" fullWidth onPress={onClose} style={styles.button} />
        </View>
      ) : (
        <>
          <View style={styles.heading}>
            <Text align="center" accessibilityRole="header" style={styles.title}>
              {title}
            </Text>
            <Text variant="caption" align="center">
              What&apos;s wrong? Only Farmkeke sees your report.
            </Text>
          </View>
          {error !== null && <Notice tone="error">{error}</Notice>}
          <View style={styles.reasons} accessibilityRole="radiogroup">
            {REASONS.map((r) => (
              <RadioRow key={r.key} title={r.title} subtitle={r.subtitle} selected={reason === r.key} onPress={() => setReason(r.key)} />
            ))}
          </View>
          <TextField label="Details (optional)" placeholder="Tell us what happened" value={details} onChangeText={setDetails} multiline maxLength={500} />
          <Button
            label="Send report"
            variant="black"
            size="large"
            fullWidth
            disabled={reason === null}
            loading={busy}
            onPress={() => void submit()}
            style={styles.button}
          />
        </>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  close: { flexDirection: "row", alignItems: "center", alignSelf: "center", gap: spacing.xxs, minHeight: 44, marginTop: spacing.sm },
  heading: { gap: spacing.xs, marginBottom: spacing.sm },
  title: { fontFamily: fonts.displayBold, fontSize: 22, lineHeight: 27, color: colors.ink },
  reasons: { borderRadius: radii.lg, borderWidth: 1, borderColor: colors.line, overflow: "hidden", marginBottom: spacing.md },
  button: { marginTop: spacing.sm, marginBottom: spacing.md },
  done: { alignItems: "center", gap: spacing.sm, paddingTop: spacing.md },
  icon: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.tint, alignItems: "center", justifyContent: "center" },
});
