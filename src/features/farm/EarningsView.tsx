// F-60 Earnings. Held payments (12 Dec 2026): Farmkeke holds the farm's share
// of each paid order until it's confirmed (by the shopper, the pickup code, or
// Farmkeke staff by phone), then pays the farm's confirmed orders to its bank
// in one transfer. This shows what the farm can expect (a reference, not a
// wallet), what's been paid, recent payouts, refunds it owes (taken off its
// next payout), and recent activity.
import { api } from "@convex/_generated/api";
import type { FunctionReturnType } from "convex/server";
import { router } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Bank, CashIn, Clock, Receipt, Undo } from "@/components/icons";
import { Stagger } from "@/components/motion/reveal";
import { Notice, Skeleton, Text } from "@/components/ui";
import { dayMonth } from "@/features/orders/format";
import { formatNaira } from "@/lib/money";
import { colors, radii, spacing } from "@/theme/tokens";
import { TxRow, type Tx } from "./money";
import { Card, EmptyCard, FarmHeader, Hero, LinkRow, Section } from "./ui";

type Summary = NonNullable<FunctionReturnType<typeof api.earnings.summary>>;

export type EarningsProps = { summary: Summary | null | undefined; recent: Tx[] | undefined };

export function EarningsView({ summary: s, recent }: EarningsProps) {
  return (
    <SafeAreaView edges={["top"]} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <FarmHeader title="Earnings" />
        <View style={styles.content}>
          <Stagger>
            {s === undefined ? (
              <Skeleton height={200} radius={radii.lg + 10} />
            ) : (
              <Hero
                label="Expected from Farmkeke"
                value={formatNaira(s?.expected.totalKobo ?? 0)}
                sub={
                  s && s.expected.orders > 0
                    ? `For ${s.expected.orders} paid ${s.expected.orders === 1 ? "order" : "orders"}. Paid to your bank once each is confirmed`
                    : "Shoppers' payments for your orders show here until Farmkeke pays you"
                }
                stats={[
                  { label: "Ready to pay", value: formatNaira(s?.expected.readyKobo ?? 0) },
                  { label: "Waiting", value: formatNaira((s?.expected.waitingKobo ?? 0) + (s?.expected.problemKobo ?? 0)) },
                  { label: "Paid to you", value: formatNaira(s?.earnedKobo ?? 0) },
                ]}
              />
            )}

            {s ? (
              <Notice tone="brand" icon={Clock}>
                {
                  "This is what Farmkeke holds for your orders, not a balance to withdraw. Each order is ready once the shopper confirms it arrived well (or scans their code at your farm). Farmkeke then sends your ready orders to your bank together."
                }
              </Notice>
            ) : null}

            {s && s.expected.problemKobo > 0 ? (
              <Notice tone="pending">{`${formatNaira(s.expected.problemKobo)} waits while a shopper's problem is looked into.`}</Notice>
            ) : null}

            {s && s.payouts.length > 0 ? (
              <Section title="Payouts">
                <Card style={styles.flush}>
                  {s.payouts.map((p, i) => (
                    <View key={p._id} style={[styles.payout, i < s.payouts.length - 1 && styles.divider]}>
                      <View style={styles.payoutIcon}>
                        <CashIn size={18} color={colors.forest} />
                      </View>
                      <View style={styles.flex}>
                        <Text variant="label" numberOfLines={1}>
                          {p.status === "sent" ? "Paid to your bank" : p.status === "failed" ? "Payout failed" : "On its way to your bank"}
                        </Text>
                        <Text variant="small" numberOfLines={2}>
                          {`${p.orders} ${p.orders === 1 ? "order" : "orders"} · ${dayMonth(p.sentAt ?? p.createdAt)}${p.feeKobo > 0 ? ` · ${formatNaira(p.feeKobo)} transfer fee` : ""}${p.debtKobo > 0 ? ` · ${formatNaira(p.debtKobo)} for refunds` : ""}`}
                        </Text>
                        {p.status === "failed" ? <Text variant="small" color={colors.error}>Check your bank account. Farmkeke will send it again.</Text> : null}
                      </View>
                      <Text variant="label" color={p.status === "failed" ? colors.error : colors.success}>
                        {formatNaira(p.amountKobo)}
                      </Text>
                    </View>
                  ))}
                </Card>
              </Section>
            ) : null}

            {s && s.owedKobo > 0 ? (
              <Card style={styles.owed}>
                <View style={styles.row}>
                  <Undo size={20} color={colors.pendingInk} />
                  <View style={styles.flex}>
                    <Text variant="label">You owe {formatNaira(s.owedKobo)} for refunds</Text>
                    <Text variant="small">
                      Farmkeke refunded shoppers for problems with orders you'd already been paid for. It comes off your next payout. Nothing else to do.
                    </Text>
                  </View>
                </View>
              </Card>
            ) : s && s.creditKobo > 0 ? (
              <Notice tone="brand">{`Farmkeke owes you ${formatNaira(s.creditKobo)}. It's added to your next payout.`}</Notice>
            ) : null}

            {s ? (
              <Card style={styles.flush}>
                <LinkRow icon={Bank} label="Bank account" value={`${s.payoutAccount.bankName} ••${s.payoutAccount.accountLast4}`} onPress={() => router.push("/farm/payout-account")} />
                <LinkRow icon={Receipt} label="All activity" onPress={() => router.push("/farm/transactions")} last />
              </Card>
            ) : null}

            <Section title="Activity" action={recent && recent.length > 0 ? "See all" : undefined} onAction={() => router.push("/farm/transactions")}>
              {recent === undefined ? (
                <Skeleton height={180} radius={radii.lg + 4} />
              ) : recent.length === 0 ? (
                <EmptyCard icon={Receipt} title="No payments yet" note="When Farmkeke pays you for your confirmed orders, it shows here." />
              ) : (
                <Card style={styles.flush}>
                  {recent.map((t, i) => (
                    <TxRow key={t._id} t={t} last={i === recent.length - 1} />
                  ))}
                </Card>
              )}
            </Section>

            {s ? (
              <Text variant="small" align="center">
                Farmkeke's fee is {s.commissionBps / 100}% of products. Delivery isn't counted. Each payout to your bank has Paystack's transfer fee taken off (₦10 to ₦50). Your bank usually gets it within minutes.
              </Text>
            ) : null}
          </Stagger>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  flex: { flex: 1, gap: 2 },
  scroll: { paddingBottom: spacing.xxxl },
  content: { paddingHorizontal: spacing.screen, paddingTop: spacing.sm, gap: spacing.xl },
  row: { flexDirection: "row", alignItems: "flex-start", gap: spacing.md },
  payout: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: spacing.md, paddingHorizontal: spacing.lg },
  payoutIcon: { width: 38, height: 38, borderRadius: radii.md, alignItems: "center", justifyContent: "center", backgroundColor: colors.tint },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.surfaceSoft },
  owed: { borderWidth: 1, borderColor: colors.pendingSoft },
  flush: { padding: 0, gap: 0, overflow: "hidden" },
});
