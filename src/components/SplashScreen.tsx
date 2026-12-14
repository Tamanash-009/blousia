import { useLayoutEffect } from "react";

// The branded HTML loader is visible from first paint until React mounts.
export function SplashScreen({ onComplete }: { onComplete: () => void }) {
  useLayoutEffect(() => { onComplete(); }, [onComplete]);
  return null;
}
