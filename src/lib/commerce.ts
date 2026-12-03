/** Provider-backed checkout links supplied at deployment time. */
const env: Record<string, string | undefined> =
  typeof import.meta !== "undefined" && import.meta.env
    ? (import.meta.env as Record<string, string | undefined>)
    : {};

export type CommercialPath = "license" | "commission" | "retainer";

export const CHECKOUT_URLS: Record<CommercialPath, string | undefined> = {
  license: env["VITE_CHECKOUT_LICENSE_URL"],
  commission: env["VITE_CHECKOUT_COMMISSION_URL"],
  retainer: env["VITE_CHECKOUT_RETAINER_URL"],
};

export const checkoutUrl = (path: CommercialPath) => CHECKOUT_URLS[path];
export const checkoutConfigured = (path: CommercialPath) => Boolean(checkoutUrl(path));
