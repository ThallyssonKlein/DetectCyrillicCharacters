import { sendGAEvent } from "@next/third-parties/google";
import { readConsent } from "#lib/consent.ts";

// Never add the analyzed text, or anything derived from it, to an event.
export type AnalyticsEvent =
  | { name: "example_selected"; params: { example: string } }
  | { name: "text_pasted"; params?: undefined };

const COOKIE_PREFIX_ANALYTICS = "_ga";
const EXPIRED_COOKIE = "=; Max-Age=0; path=/";

export function trackEvent(event: AnalyticsEvent): void {
  if (!process.env.NEXT_PUBLIC_GA_ID) return;
  if (readConsent() !== "accepted") return;

  sendGAEvent("event", event.name, event.params ?? {});
}

export function setAnalyticsEnabled(measurementId: string, isEnabled: boolean): void {
  // Google's opt-out switch: it also silences a tag that is already loaded.
  Object.assign(window, { [`ga-disable-${measurementId}`]: !isEnabled });

  if (!isEnabled) removeAnalyticsCookies();
}

function removeAnalyticsCookies(): void {
  const names = document.cookie.split(";").map((cookie) => cookie.split("=")[0].trim());
  const analyticsNames = names.filter((name) => name.startsWith(COOKIE_PREFIX_ANALYTICS));
  const hostLabels = window.location.hostname.split(".");
  // GA sets its cookies on a parent domain, and a cookie is only removed with the domain it was set on.
  const domains = hostLabels.map((_, index) => `; domain=.${hostLabels.slice(index).join(".")}`);

  analyticsNames.forEach((name) => {
    ["", ...domains].forEach((domain) => {
      document.cookie = `${name}${EXPIRED_COOKIE}${domain}`;
    });
  });
}
