"use client";

import { useState } from "react";
import { useConsentStatus } from "#hooks/useConsentStatus.ts";
import { saveConsent, type ConsentChoice } from "#lib/consent.ts";

const CONSENT_MESSAGE =
  "May we use Google Analytics cookies to count visits and button use? The text you paste is never sent.";
const ACCEPT_LABEL = "Accept";
const REJECT_LABEL = "Reject";
const SETTINGS_LABEL = "Cookie settings";

export function ConsentBanner() {
  const status = useConsentStatus();
  const [isReopened, setIsReopened] = useState(false);

  if (!process.env.NEXT_PUBLIC_GA_ID || status === "loading") return null;

  const handleChoice = (choice: ConsentChoice) => {
    saveConsent(choice);
    setIsReopened(false);
  };

  if (status !== "undecided" && !isReopened) {
    return (
      <div className="consent-settings">
        <button type="button" onClick={() => setIsReopened(true)}>
          {SETTINGS_LABEL}
        </button>
      </div>
    );
  }

  return (
    <section className="consent" aria-label="Cookie consent">
      <p>{CONSENT_MESSAGE}</p>
      <div className="consent-actions">
        <button type="button" onClick={() => handleChoice("accepted")}>
          {ACCEPT_LABEL}
        </button>
        <button type="button" onClick={() => handleChoice("rejected")}>
          {REJECT_LABEL}
        </button>
      </div>
    </section>
  );
}
