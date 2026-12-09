// M-95 Delete account (required by both app stores).
import { api } from "@convex/_generated/api";
import { useAction, useQuery } from "convex/react";
import { router, useLocalSearchParams } from "expo-router";
import { CloseCircle, Document, Lock, Shop, Trash, type IconComponent } from "@/components/icons";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Button, Notice, Screen, ScreenHeader, Text, TextField } from "@/components/ui";
import { errorCode, errorMessage } from "@/lib/errors";
import { useSignOut } from "@/lib/session";
import { usePrefs } from "@/store/prefs";
import { borders, colors, radii, spacing } from "@/theme/tokens";

const CONSEQUENCES: { icon: IconComponent; text: string }[] = [
  { icon: CloseCircle, text: "Your name, addresses and saved items are deleted." },
  { icon: Document, text: "Order records are kept only as long as the law requires, and no longer linked to you." },
  { icon: Lock, text: "Orders still on their way are finished first; we'll delete the account once they're complete." },
];

// Farmers (audit STORE-01): their farm closes too
const FARM_CONSEQUENCE = {
  icon: Shop,
  text: "Your farm stops taking orders now, finishes the ones it has, then closes. Its order and payment records are kept as the law requires.",
};

// No useAccount() guard here: it would redirect away mid-deletion. The
// server action checks the session and password (or a farmer's PIN) itself.
export default function DeleteAccount() {
  const deleteAccount = useAction(api.account.deleteAccount);
  const viewer = useQuery(api.users.viewer);
  const { farm } = useLocalSearchParams<{ farm?: string }>();
  // Farmers sign in with phone and PIN; an account without an email confirms with its PIN
  const pinOnly = viewer != null && viewer.email === null;
  const isFarmer = farm === "1" || pinOnly;
  const consequences = isFarmer ? [FARM_CONSEQUENCE, ...CONSEQUENCES] : CONSEQUENCES;
  const secretName = pinOnly ? "PIN" : farm === "1" ? "PIN or password" : "password";
  const signOut = useSignOut();
  const setAccountSignedIn = usePrefs((s) => s.setAccountSignedIn);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    if (password.length === 0) {
      setError(`Enter your ${secretName} to confirm.`);
      return;
    }
    setBusy(true);
    setBanner(null);
    // The server ends this session as part of deleting; don't treat that as
    // an unexpected sign-out (M-S6).
    setAccountSignedIn(false);
    try {
      await deleteAccount({ password });
      await signOut();
      router.replace("/settings/account-deleted");
    } catch (e) {
      setAccountSignedIn(true);
      const code = errorCode(e);
      if (code === "WRONG_PASSWORD") setError("That password isn't right.");
      else if (code === "WRONG_PIN") setError("That PIN isn't right.");
      else if (code === "PIN_LOCKED") setError("Your PIN is locked after too many tries. Reset it with Forgot PIN, then try again.");
      else setBanner(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      header={<ScreenHeader title="Delete account" />}
      footer={
        <>
          <Button label="Delete my account" variant="danger" fullWidth loading={busy} onPress={() => void confirm()} />
          <Button label="Keep my account" variant="ghost" fullWidth onPress={() => router.back()} />
        </>
      }
    >
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <View style={styles.icon}>
          <Trash size={26} color={colors.error} />
        </View>
        <Text variant="displaySmall" accessibilityRole="header">
          Delete your account?
        </Text>
        <Text variant="caption">This can't be undone. Here's what happens:</Text>
        <View style={styles.list}>
          {consequences.map(({ icon: Icon, text }, i) => (
            <View key={text} style={[styles.item, i > 0 && styles.itemDivider]}>
              <Icon size={18} color={i === 0 ? colors.error : colors.inkSoft} />
              <Text variant="caption" color={colors.ink} style={styles.flex}>
                {text}
              </Text>
            </View>
          ))}
        </View>
        {banner !== null && <Notice tone="error">{banner}</Notice>}
        <TextField
          label={`Enter your ${secretName} to confirm`}
          password
          value={password}
          onChangeText={(t) => {
            setPassword(pinOnly ? t.replace(/\D/g, "").slice(0, 4) : t);
            setError(null);
          }}
          error={error}
          keyboardType={pinOnly ? "number-pad" : "default"}
          maxLength={pinOnly ? 4 : undefined}
          autoComplete={pinOnly ? "off" : "current-password"}
          textContentType={pinOnly ? "none" : "password"}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { gap: spacing.lg, paddingBottom: spacing.xxl },
  icon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.errorSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  list: { borderRadius: radii.lg, borderWidth: borders.hairline, borderColor: colors.line },
  item: { flexDirection: "row", gap: spacing.md, padding: spacing.md, alignItems: "flex-start" },
  itemDivider: { borderTopWidth: borders.hairline, borderTopColor: colors.line },
  flex: { flex: 1 },
});
