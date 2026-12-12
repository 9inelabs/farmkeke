// Report and block in an order chat (App Store guideline 1.2), for both the
// shopper's and the farm's side. The header's ⋯ opens a menu: report the
// other person, or block / unblock them. Pressing and holding one of their
// messages reports that message. Blocking closes the chat both ways; the
// order itself carries on.
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { useState } from "react";
import { Alert, Pressable, StyleSheet, View } from "react-native";
import { Ban, Close, Flag } from "@/components/icons";
import { BottomSheet, Text } from "@/components/ui";
import { errorMessage } from "@/lib/errors";
import { colors, radii, spacing } from "@/theme/tokens";
import { fonts } from "@/theme/typography";
import { ReportSheet, type ReportReason } from "./ReportSheet";

type Blocked = { byMe: boolean; byThem: boolean };

/** The note under a chat that a block has closed. */
export function blockedNote(blocked: Blocked | undefined, name: string) {
  if (blocked?.byMe) return `You blocked ${name}, so neither of you can send messages. Tap ⋯ to unblock.`;
  if (blocked?.byThem) return "You can't send messages in this chat. Contact support if you need help with this order.";
  return null;
}

export function useChatSafety({ orderId, name, blocked }: { orderId: Id<"orders"> | undefined; name: string; blocked: Blocked | undefined }) {
  const [menu, setMenu] = useState(false);
  const [report, setReport] = useState<{ kind: "person" } | { kind: "message"; messageId: string } | null>(null);
  const reportMessage = useMutation(api.moderation.reportMessage);
  const reportPerson = useMutation(api.moderation.reportPerson);
  const block = useMutation(api.moderation.block);
  const unblock = useMutation(api.moderation.unblock);

  const submit = async (reason: ReportReason, details: string | undefined) => {
    if (report === null || orderId === undefined) return;
    if (report.kind === "message") await reportMessage({ messageId: report.messageId as Id<"messages">, reason, details });
    else await reportPerson({ orderId, reason, details });
  };

  const confirmBlock = () => {
    setMenu(false);
    if (orderId === undefined) return;
    Alert.alert(
      `Block ${name}?`,
      "Neither of you will be able to send messages in your chats. Your order still goes ahead as normal. Farmkeke is told so we can check everything's OK.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Block",
          style: "destructive",
          onPress: () => void block({ orderId }).catch((e) => Alert.alert("That didn't work", errorMessage(e))),
        },
      ],
    );
  };

  const doUnblock = () => {
    setMenu(false);
    if (orderId === undefined) return;
    void unblock({ orderId }).catch((e) => Alert.alert("That didn't work", errorMessage(e)));
  };

  const sheets = (
    <>
      <BottomSheet visible={menu} onClose={() => setMenu(false)} handle={false}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={10} onPress={() => setMenu(false)} style={styles.close}>
          <Close size={20} color={colors.ink} strokeWidth={2} />
          <Text variant="bodyMedium">Close</Text>
        </Pressable>
        <View style={styles.rows}>
          <MenuRow
            icon={<Flag size={22} color={colors.ink} />}
            title={`Report ${name}`}
            subtitle="Tell Farmkeke about abuse, a scam or anything that feels wrong"
            onPress={() => {
              setMenu(false);
              setReport({ kind: "person" });
            }}
          />
          {blocked?.byMe ? (
            <MenuRow icon={<Ban size={22} color={colors.ink} />} title={`Unblock ${name}`} subtitle="You'll both be able to send messages again" onPress={doUnblock} />
          ) : (
            <MenuRow icon={<Ban size={22} color={colors.error} />} title={`Block ${name}`} subtitle="Stop messages both ways" danger onPress={confirmBlock} />
          )}
        </View>
        <Text variant="small" align="center" style={styles.hint}>
          To report one message, press and hold it.
        </Text>
      </BottomSheet>
      <ReportSheet
        visible={report !== null}
        onClose={() => setReport(null)}
        title={report?.kind === "message" ? "Report this message" : `Report ${name}`}
        onSubmit={submit}
      />
    </>
  );

  return {
    openMenu: () => setMenu(true),
    reportMessage: (messageId: string) => setReport({ kind: "message", messageId }),
    sheets,
  };
}

function MenuRow({ icon, title, subtitle, danger = false, onPress }: { icon: React.ReactNode; title: string; subtitle: string; danger?: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${title}. ${subtitle}`} onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {icon}
      <View style={styles.copy}>
        <Text style={[styles.title, danger && styles.danger]}>{title}</Text>
        <Text variant="small">{subtitle}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  close: { flexDirection: "row", alignItems: "center", alignSelf: "center", gap: spacing.xxs, minHeight: 44, marginTop: spacing.sm },
  rows: { borderRadius: radii.lg, borderWidth: 1, borderColor: colors.line, overflow: "hidden", marginTop: spacing.sm },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingHorizontal: spacing.md, paddingVertical: spacing.md, minHeight: 60 },
  pressed: { backgroundColor: colors.surfaceMuted },
  copy: { flex: 1, gap: 2 },
  title: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20, color: colors.ink },
  danger: { color: colors.error },
  hint: { marginTop: spacing.md, marginBottom: spacing.lg },
});
