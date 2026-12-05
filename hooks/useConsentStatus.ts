import { useSyncExternalStore } from "react";
import { readConsent, subscribeToConsent, type StoredConsent } from "#lib/consent.ts";

export type ConsentStatus = StoredConsent | "loading";

// The server cannot know the choice, so nothing consent-related is rendered until the browser reads it.
const readServerConsent = (): ConsentStatus => "loading";

export function useConsentStatus(): ConsentStatus {
  return useSyncExternalStore<ConsentStatus>(subscribeToConsent, readConsent, readServerConsent);
}
