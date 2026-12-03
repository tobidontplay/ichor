import { track } from "../experience/engine";
import { STRINGS } from "../experience/core/strings";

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

/** Why a brief did not go out. Never reported as success. */
export type LeadFailure = "not-configured" | "rejected" | "network";

export type LeadResult =
  { ok: true } | { ok: false; reason: LeadFailure; detail?: string | undefined };

const env: Record<string, string | undefined> =
  typeof import.meta !== "undefined" && import.meta.env
    ? (import.meta.env as Record<string, string | undefined>)
    : {};

/** Web3Forms submit endpoint unless the deployment overrides it. */
export const LEAD_ENDPOINT: string =
  env["VITE_LEAD_ENDPOINT"] || "https://api.web3forms.com/submit";

/** The Web3Forms access key. It is a public, form-scoped key, safe in the client. */
const ACCESS_KEY: string | undefined = env["VITE_WEB3FORMS_KEY"] || undefined;

/** True only when this build can actually deliver a brief. */
export const leadConfigured = Boolean(ACCESS_KEY);

/**
 * Lead capture seam. The Golden Brief Terminal funnels every engagement here.
 * The brief is POSTed as JSON from the browser to Web3Forms with the access
 * key, every field the terminal collects and a subject line. Without a key
 * nothing is sent and the caller is told so; this function never pretends a
 * brief was delivered.
 */
export async function submitLead(payload: LeadPayload): Promise<LeadResult> {
  if (!ACCESS_KEY) {
    if (env["DEV"]) console.info("[lead] VITE_WEB3FORMS_KEY is unset: brief not sent", payload);
    return { ok: false, reason: "not-configured" };
  }
  const body = {
    access_key: ACCESS_KEY,
    subject: STRINGS.brief.subject(payload.name, payload.domain),
    from_name: STRINGS.brief.fromName,
    name: payload.name,
    email: payload.channel,
    replyto: payload.channel,
    domain: payload.domain,
    message: payload.desire,
    lens: payload.lens,
    altitude: payload.altitude.toFixed(3),
    submitted_at: new Date(payload.timestamp).toISOString(),
    page: typeof window !== "undefined" ? window.location.href : "",
    // Web3Forms spam honeypot: real visitors never fill it
    botcheck: "",
  };
  let res: Response;
  try {
    res = await fetch(LEAD_ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    return { ok: false, reason: "network" };
  }
  const data = (await res.json().catch(() => null)) as {
    success?: boolean;
    message?: string;
  } | null;
  if (!res.ok || !data || data.success !== true) {
    return { ok: false, reason: "rejected", detail: data?.message };
  }
  track("offering_submitted", { lens: payload.lens });
  return { ok: true };
}
