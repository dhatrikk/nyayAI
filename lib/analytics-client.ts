const CONSENT_KEY = "nyayai-analytics-consent";
const SESSION_KEY = "nyayai-anonymous-session";

export type ConsentValue = "accepted" | "declined";

export function getAnalyticsConsent(): ConsentValue | null {
  if (typeof window === "undefined") return null;
  const value = localStorage.getItem(CONSENT_KEY);
  return value === "accepted" || value === "declined" ? value : null;
}

export function setAnalyticsConsent(value: ConsentValue): void {
  localStorage.setItem(CONSENT_KEY, value);
}

export function getAnonymousSessionId(): string {
  let value = localStorage.getItem(SESSION_KEY);
  if (!value) {
    value = crypto.randomUUID();
    localStorage.setItem(SESSION_KEY, value);
  }
  return value;
}

export async function trackAnonymousEvent(event: string, details: { draftId?: string; caseType?: string } = {}): Promise<void> {
  if (getAnalyticsConsent() !== "accepted") return;
  try {
    await fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event, sessionId: getAnonymousSessionId(), ...details }),
      keepalive: true,
    });
  } catch {
    // Analytics must never interrupt drafting.
  }
}
