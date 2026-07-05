"use client";

import { useState } from "react";
import { toast } from "sonner";
import { getAnonymousSessionId, trackAnonymousEvent } from "@/lib/analytics-client";

export default function FeedbackCard({ draftId }: { draftId: string }) {
  const [rating, setRating] = useState(0);
  const [accuracy, setAccuracy] = useState("");
  const [easeOfUse, setEaseOfUse] = useState("");
  const [comments, setComments] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const submit = async () => {
    if (!rating) return toast.error("Please choose a rating from 1 to 5.");
    setSubmitting(true);
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draftId, sessionId: getAnonymousSessionId(), rating, accuracy, easeOfUse, comments }),
      });
      if (!response.ok) throw new Error("Feedback could not be saved.");
      setSubmitted(true);
      void trackAnonymousEvent("feedback_submitted", { draftId });
      toast.success("Thank you—your feedback was recorded.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Feedback could not be saved.");
    } finally { setSubmitting(false); }
  };

  if (submitted) return <div style={{ marginTop: "1.25rem", padding: "1rem", borderRadius: "12px", background: "rgba(34,197,94,.08)", border: "1px solid rgba(34,197,94,.2)", color: "#bbf7d0" }}>Feedback received. It contains your rating and comments—not the notice text or party details.</div>;

  const selectStyle = { width: "100%", marginTop: ".35rem" };
  return (
    <section style={{ marginTop: "1.25rem", padding: "1.35rem", borderRadius: "14px", background: "rgba(13,20,38,.8)", border: "1px solid rgba(201,168,76,.18)" }}>
      <h3 style={{ color: "#f1f5f9", fontSize: "1rem", fontWeight: 700 }}>How useful was this draft?</h3>
      <p style={{ color: "rgba(148,163,184,.7)", fontSize: ".78rem", marginTop: ".3rem" }}>Voluntary feedback is stored with a timestamp and anonymous draft ID. Do not include client names or confidential case facts.</p>
      <div style={{ display: "flex", gap: ".45rem", marginTop: ".9rem" }}>
        {[1,2,3,4,5].map((value) => <button key={value} type="button" onClick={() => setRating(value)} aria-label={`${value} out of 5`} style={{ width: "38px", height: "38px", borderRadius: "8px", border: `1px solid ${rating === value ? "#c9a84c" : "rgba(148,163,184,.25)"}`, background: rating === value ? "rgba(201,168,76,.18)" : "transparent", color: rating === value ? "#e8c76a" : "#94a3b8", cursor: "pointer" }}>{value}</button>)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: ".8rem", marginTop: ".9rem" }}>
        <label className="label-gold">Factual accuracy
          <select className="select-dark" value={accuracy} onChange={(e) => setAccuracy(e.target.value)} style={selectStyle}><option value="">Choose</option><option>Accurate</option><option>Minor corrections</option><option>Major corrections</option><option>Not reviewed yet</option></select>
        </label>
        <label className="label-gold">Ease of use
          <select className="select-dark" value={easeOfUse} onChange={(e) => setEaseOfUse(e.target.value)} style={selectStyle}><option value="">Choose</option><option>Very easy</option><option>Easy</option><option>Difficult</option><option>Very difficult</option></select>
        </label>
      </div>
      <label className="label-gold" style={{ display: "block", marginTop: ".9rem" }}>Comments (no confidential information)
        <textarea className="textarea-dark" value={comments} maxLength={2000} onChange={(e) => setComments(e.target.value)} rows={3} style={{ marginTop: ".35rem", minHeight: "88px" }} placeholder="What should be improved?" />
      </label>
      <button type="button" className="btn-gold" onClick={submit} disabled={submitting} style={{ marginTop: ".8rem", padding: ".55rem 1rem" }}>{submitting ? "Saving…" : "Submit feedback"}</button>
    </section>
  );
}
