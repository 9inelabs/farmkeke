// The phone's "reduce motion" setting, kept live (audit APP-04, 9 Dec 2026).
// Reanimated's useReducedMotion reads it once when the app starts, so turning
// the setting on or off needed a restart; this follows every change.
import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";
import { useReducedMotion as useReducedMotionAtStart } from "react-native-reanimated";

export function useReduceMotion(): boolean {
  const atStart = useReducedMotionAtStart();
  const [reduce, setReduce] = useState(atStart);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((on) => live && setReduce(on))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduce);
    return () => {
      live = false;
      sub.remove();
    };
  }, []);
  return reduce;
}
