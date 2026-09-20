"use client";

import { useState, useSyncExternalStore } from "react";
import { getAnalyticsConsent, setAnalyticsConsent } from "@/lib/analytics-client";

const emptySubscribe = () => () => {};

export default function AnalyticsConsent() {
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [dismissed, setDismissed] = useState(false);

  const visible = isMounted && !dismissed && getAnalyticsConsent() === null;
  if (!visible) return null;

  const choose = (value: "accepted" | "declined") => {
    setAnalyticsConsent(value);
    setDismissed(true);
  };

  return (
    <div style={{ position: "fixed", left: "1rem", right: "1rem", bottom: "1rem", maxWidth: "760px", margin: "0 auto", zIndex: 100, background: "#111a2d", border: "1px solid rgba(201,168,76,.35)", borderRadius: "12px", padding: "1rem 1.25rem", boxShadow: "0 18px 50px rgba(0,0,0,.45)" }}>
      <p style={{ color: "#f1f5f9", fontSize: ".875rem", lineHeight: 1.55, margin: 0 }}>
        <strong>Help improve the pilot?</strong> With permission, NyayAI records anonymous actions such as “notice generated” and “Word downloaded.” It does not put names, addresses, case facts, notice text, IP addresses, or device fingerprints in analytics.
      </p>
      <div style={{ display: "flex", gap: ".6rem", marginTop: ".85rem", flexWrap: "wrap" }}>
        <button type="button" className="btn-gold" onClick={() => choose("accepted")} style={{ padding: ".5rem 1rem", fontSize: ".8rem" }}>Allow anonymous analytics</button>
        <button type="button" className="btn-outline-gold" onClick={() => choose("declined")} style={{ padding: ".5rem 1rem", fontSize: ".8rem" }}>No thanks</button>
      </div>
    </div>
  );
}
