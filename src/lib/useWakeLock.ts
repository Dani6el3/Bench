import { useEffect, useState } from "react";
export function useWakeLock(active: boolean) {
  const [status, setStatus] = useState("Screen awake unavailable");
  useEffect(() => {
    if (!active) return;
    let lock: WakeLockSentinel | null = null;
    let alive = true;
    async function request() {
      if (!("wakeLock" in navigator)) {
        setStatus("Screen awake unsupported");
        return;
      }
      if (document.visibilityState !== "visible" || (lock && !lock.released))
        return;
      try {
        const obtained = await navigator.wakeLock.request("screen");
        if (!alive) {
          await obtained.release();
          return;
        }
        lock = obtained;
        setStatus("Screen awake");
        obtained.addEventListener("release", () => {
          if (alive) setStatus("Screen awake released");
        });
      } catch {
        if (alive) setStatus("Screen awake not granted");
      }
    }
    void request();
    document.addEventListener("visibilitychange", request);
    return () => {
      alive = false;
      document.removeEventListener("visibilitychange", request);
      void lock?.release();
    };
  }, [active]);
  return status;
}
