"use client";

import { GoogleAnalytics } from "@next/third-parties/google";
import { useEffect } from "react";
import { useConsentStatus } from "#hooks/useConsentStatus.ts";
import { setAnalyticsEnabled } from "#lib/analytics.ts";

export function GoogleAnalyticsTag() {
  const status = useConsentStatus();
  // Next.js inlines NEXT_PUBLIC_* values at build time: changing the ID requires a new build.
  const measurementId = process.env.NEXT_PUBLIC_GA_ID;

  useEffect(() => {
    if (!measurementId || status === "loading") return;

    setAnalyticsEnabled(measurementId, status === "accepted");
  }, [measurementId, status]);

  if (!measurementId || status !== "accepted") return null;

  return <GoogleAnalytics gaId={measurementId} />;
}
