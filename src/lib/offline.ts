import { useEffect, useState } from "react";
export function useOffline() {
  const [online, setOnline] = useState(navigator.onLine);
  const [ready, setReady] = useState(false);
  const [lastSynced, setLastSynced] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  const [activatedElsewhere, setActivatedElsewhere] = useState(false);
  useEffect(() => {
    let registration: ServiceWorkerRegistration | undefined;
    let checking = false;
    let live = true;
    const check = async () => {
      if (!registration || checking || !navigator.onLine || document.hidden)
        return;
      checking = true;
      try {
        await registration.update();
        if (live) setWaiting(registration.waiting);
      } catch {
        /* Keep the downloaded library usable when the server is unavailable. */
      } finally {
        checking = false;
      }
    };
    const net = () => setOnline(navigator.onLine);
    window.addEventListener("online", net);
    window.addEventListener("offline", net);
    window.addEventListener("online", check);
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
    const interval = window.setInterval(check, 60000);
    const wasControlled = Boolean(navigator.serviceWorker?.controller);
    const controllerChanged = () => {
      if (live && wasControlled) setActivatedElsewhere(true);
    };
    navigator.serviceWorker?.addEventListener(
      "controllerchange",
      controllerChanged,
    );
    if (import.meta.env.PROD && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { updateViaCache: "none" })
        .then(async (reg) => {
          registration = reg;
          const track = () => {
            if (live && reg.waiting) setWaiting(reg.waiting);
            const worker = reg.installing;
            worker?.addEventListener("statechange", () => {
              if (
                worker.state === "installed" &&
                navigator.serviceWorker.controller &&
                live
              )
                setWaiting(reg.waiting || worker);
            });
          };
          reg.addEventListener("updatefound", track);
          track();
          void check();
          const r = await navigator.serviceWorker.ready;
          if (live) setReady(Boolean(r.active));
          if (r.active) {
            const channel = new MessageChannel();
            const timeout = setTimeout(() => channel.port1.close(), 3000);
            channel.port1.onmessage = ({ data }) => {
              clearTimeout(timeout);
              if (live && typeof data?.syncedAt === "number")
                setLastSynced(data.syncedAt);
              channel.port1.close();
            };
            r.active.postMessage({ type: "GET_SYNC" }, [channel.port2]);
          }
        })
        .catch(() => {
          if (live)
            setError("Offline download failed. Reconnect and reload to retry.");
        });
    } else if (!import.meta.env.PROD)
      setError(
        "Development preview: offline cache is available in the production build.",
      );
    else setError("Offline installation is unavailable in this browser.");
    return () => {
      live = false;
      clearInterval(interval);
      window.removeEventListener("online", check);
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", check);
      navigator.serviceWorker?.removeEventListener(
        "controllerchange",
        controllerChanged,
      );
      window.removeEventListener("online", net);
      window.removeEventListener("offline", net);
    };
  }, []);
  return {
    online,
    ready,
    lastSynced,
    error,
    waiting,
    updateReady: Boolean(waiting) || activatedElsewhere,
    applyUpdate: () => {
      if (activatedElsewhere) location.reload();
      else if (waiting) {
        navigator.serviceWorker.addEventListener(
          "controllerchange",
          () => location.reload(),
          { once: true },
        );
        waiting.postMessage({ type: "ACTIVATE" });
      }
    },
  };
}
