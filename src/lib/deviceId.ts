// A random id for this app install, made on first use and kept on the phone.
// Only used to limit how many sign-up codes one phone can ask for (audit
// SEC-05). It isn't a hardware id and identifies nothing outside Farmkeke.
import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "farmkeke-device-id";
let cached: string | null = null;

const random = () =>
  Array.from({ length: 4 }, () => Math.floor(Math.random() * 0x100000000).toString(16).padStart(8, "0")).join("");

export async function deviceId(): Promise<string> {
  if (cached !== null) return cached;
  try {
    const saved = await AsyncStorage.getItem(KEY);
    if (saved) return (cached = saved);
    const made = random();
    await AsyncStorage.setItem(KEY, made);
    return (cached = made);
  } catch {
    // Storage unavailable: one id for this run of the app
    return (cached = random());
  }
}
