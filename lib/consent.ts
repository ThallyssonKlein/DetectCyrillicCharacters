export type ConsentChoice = "accepted" | "rejected";
export type StoredConsent = ConsentChoice | "undecided";

const STORAGE_KEY_CONSENT = "analytics.consent";
const STORAGE_EVENT = "storage";

const listeners = new Set<() => void>();
let unsavedChoice: ConsentChoice | undefined;

export function readConsent(): StoredConsent {
  if (unsavedChoice) return unsavedChoice;

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY_CONSENT);

    return stored === "accepted" || stored === "rejected" ? stored : "undecided";
  } catch {
    // Browsers that block storage throw on access: nothing was ever accepted there.
    return "undecided";
  }
}

export function saveConsent(choice: ConsentChoice): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_CONSENT, choice);
    unsavedChoice = undefined;
  } catch {
    // Storage is blocked or full: the choice still has to apply until the page is closed.
    unsavedChoice = choice;
  }

  listeners.forEach((listener) => listener());
}

export function subscribeToConsent(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener(STORAGE_EVENT, listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener(STORAGE_EVENT, listener);
  };
}
