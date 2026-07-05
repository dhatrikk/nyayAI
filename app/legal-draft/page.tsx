"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Scale, ChevronRight, Home } from "lucide-react";
import Link from "next/link";
import DraftForm, { LegalDraftFormData } from "@/components/legal-draft/DraftForm";
import DraftOutput from "@/components/legal-draft/DraftOutput";
import AnalyticsConsent from "@/components/legal-draft/AnalyticsConsent";
import type { LegalNotice } from "@/lib/legal-notice";
import { trackAnonymousEvent } from "@/lib/analytics-client";

export default function LegalDraftPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [generatedNotice, setGeneratedNotice] = useState<LegalNotice | null>(null);

  const handleGenerate = async (formData: LegalDraftFormData) => {
    setIsLoading(true);
    setGeneratedNotice(null);

    try {
      const response = await fetch("/api/legal-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Failed to generate notice.");
      }

      setGeneratedNotice(data.notice);
      void trackAnonymousEvent("notice_generated", {
        draftId: data.notice.id,
        caseType: formData.caseType,
      });
      toast.success("Legal notice generated successfully!", {
        description: "Review the notice and download or copy as needed.",
      });

      // Scroll to output
      setTimeout(() => {
        document
          .getElementById("draft-output")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "An unexpected error occurred.";
      toast.error("Generation failed", {
        description: message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      style={{
        padding: "2rem",
        maxWidth: "1000px",
        margin: "0 auto",
        width: "100%",
      }}
    >
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.375rem",
          marginBottom: "1.5rem",
          marginTop: "3.5rem",
          fontSize: "0.8125rem",
          color: "rgba(148, 163, 184, 0.6)",
        }}
      >
        <Link
          href="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.25rem",
            color: "rgba(148, 163, 184, 0.6)",
            textDecoration: "none",
            transition: "color 0.2s",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.color = "#c9a84c")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.color = "rgba(148, 163, 184, 0.6)")
          }
        >
          <Home size={13} />
          Home
        </Link>
        <ChevronRight size={13} />
        <span style={{ color: "#c9a84c" }}>Legal Draft Assistant</span>
      </nav>

      {/* Page Header */}
      <div style={{ marginBottom: "2rem" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            marginBottom: "0.75rem",
          }}
        >
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "10px",
              background:
                "linear-gradient(135deg, #c9a84c 0%, #e8c76a 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 4px 15px rgba(201, 168, 76, 0.3)",
            }}
          >
            <Scale size={20} color="#0a0f1e" strokeWidth={2.5} />
          </div>
          <h1
            style={{
              fontFamily: "var(--font-playfair)",
              fontSize: "clamp(1.5rem, 3vw, 2rem)",
              fontWeight: 700,
              color: "#f1f5f9",
              letterSpacing: "-0.01em",
            }}
          >
            Legal Draft Assistant
          </h1>
        </div>
        <p
          style={{
            fontSize: "0.9375rem",
            color: "rgba(148, 163, 184, 0.7)",
            maxWidth: "600px",
            lineHeight: 1.6,
          }}
        >
          Generate professionally formatted Indian legal notices in seconds.
          Our AI drafts your notice citing relevant sections of Indian law,
          ready for review and dispatch.
        </p>
      </div>

      {/* Form */}
      <div style={{ marginBottom: "2rem" }}>
        <DraftForm onGenerate={handleGenerate} isLoading={isLoading} />
      </div>

      {/* Loading State */}
      {isLoading && (
        <div
          style={{
            background: "rgba(13, 20, 38, 0.7)",
            border: "1px solid rgba(201, 168, 76, 0.15)",
            borderRadius: "16px",
            padding: "3rem 2rem",
            textAlign: "center",
            backdropFilter: "blur(12px)",
          }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "50%",
              background: "rgba(201, 168, 76, 0.1)",
              border: "2px solid rgba(201, 168, 76, 0.3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 1.25rem",
              animation: "pulse-gold 2s infinite",
            }}
          >
            <Scale size={24} style={{ color: "#c9a84c" }} />
          </div>
          <h3
            style={{
              fontFamily: "var(--font-playfair)",
              fontSize: "1.125rem",
              fontWeight: 700,
              color: "#f1f5f9",
              marginBottom: "0.5rem",
            }}
          >
            Drafting Your Legal Notice
          </h3>
          <p
            style={{ fontSize: "0.875rem", color: "rgba(148, 163, 184, 0.7)" }}
          >
            Analyzing case details, citing relevant Indian laws, and generating
            your professional legal notice...
          </p>
          {/* Shimmer bars */}
          <div
            style={{ marginTop: "1.5rem", maxWidth: "400px", margin: "1.5rem auto 0" }}
          >
            {[100, 85, 95, 70].map((width, i) => (
              <div
                key={i}
                className="shimmer"
                style={{
                  height: "12px",
                  borderRadius: "6px",
                  marginBottom: "8px",
                  width: `${width}%`,
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Output */}
      {generatedNotice && !isLoading && (
        <div id="draft-output">
          <DraftOutput notice={generatedNotice} />
        </div>
      )}
      <AnalyticsConsent />
    </div>
  );
}
