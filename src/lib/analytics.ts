/**
 * Minimal analytics seam. When VITE_ANALYTICS_ENDPOINT is set, events are
 * POSTed there as JSON beacons; otherwise tracking is a silent no-op (with a
 * dev console line). No third party script is ever loaded, no client ID is
 * stored, and the payload carries only what the site already knows.
 */

type Props = Record<string, string | number | boolean>;

const ENDPOINT: string | undefined =
  typeof import.meta !== "undefined" && import.meta.env
    ? import.meta.env["VITE_ANALYTICS_ENDPOINT"]
    : undefined;

export function track(event: string, props: Props = {}) {
  if (typeof window === "undefined") return;
  if (!ENDPOINT) {
    if (import.meta.env && import.meta.env.DEV) {
      console.info(`[analytics] ${event}`, props);
    }
    return;
  }
  const payload = {
    event,
    props,
    page: window.location.pathname,
    at: new Date().toISOString(),
  };
  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon(
        ENDPOINT,
        new Blob([JSON.stringify(payload)], { type: "application/json" }),
      );
    } else {
      void fetch(ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch(() => undefined);
    }
  } catch {
    // analytics must never break the rite
  }
}
