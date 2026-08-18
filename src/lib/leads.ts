import { track } from "../experience/engine";

/** The engagement payload, the single conversion path at the summit. */
export interface LeadPayload {
  name: string;
  domain: string;
  desire: string;
  channel: string;
  timestamp: number;
  altitude: number;
  lens: string;
}

const ENDPOINT: string | undefined =
  typeof import.meta !== "undefined" && import.meta.env
    ? import.meta.env["VITE_LEAD_ENDPOINT"]
    : undefined;

/**
 * Lead capture seam. The Golden Brief Terminal funnels every engagement here.
 * When VITE_LEAD_ENDPOINT is set the offering is POSTed to Apotheosis Labs;
 * otherwise this resolves silently as a development stub. The copy never claims
 * transmission and never claims nothing is stored.
 */
export async function submitLead(payload: LeadPayload): Promise<void> {
  if (ENDPOINT) {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`lead endpoint returned ${res.status}`);
    track("offering_submitted", { lens: payload.lens });
    return;
  }
  await new Promise((r) => window.setTimeout(r, 650));
  if (import.meta.env && import.meta.env.DEV) {
    console.info("[lead] offering captured (dev stub)", payload);
  }
  track("offering_submitted", { lens: payload.lens });
}
