"use client";

import { useState } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { BookOpen, ChevronRight, Home } from "lucide-react";
import DocumentInput from "@/components/document-summary/DocumentInput";
import SummaryCards from "@/components/document-summary/SummaryCards";
import type { SummaryResult } from "@/components/document-summary/types";

export default function DocumentSummaryPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SummaryResult | null>(null);

  const handleAnalyze = async (documentText: string) => {
    setIsLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/document-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentText }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Failed to analyze document.");
      }

      setResult(data.result);
      toast.success("Document analyzed successfully!", {
        description: "Review all sections carefully before acting.",
      });

      setTimeout(() => {
        document
          .getElementById("summary-output")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "An unexpected error occurred.";
      toast.error("Analysis failed", { description: message });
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
          onMouseEnter={(e) => (e.currentTarget.style.color = "#c9a84c")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(148, 163, 184, 0.6)")}
        >
          <Home size={13} />
          Home
        </Link>
        <ChevronRight size={13} />
        <span style={{ color: "#c9a84c" }}>Document Summary</span>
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
              background: "linear-gradient(135deg, #c9a84c 0%, #e8c76a 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 4px 15px rgba(201, 168, 76, 0.3)",
            }}
          >
            <BookOpen size={20} color="#0a0f1e" strokeWidth={2.5} />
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
            Document Summary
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
          Paste any Indian legal document or contract and get an instant plain-language
          breakdown — parties, dates, obligations, risks, red flags, missing clauses,
          and relevant laws — in seconds.
        </p>
      </div>

      {/* Input form */}
      <div style={{ marginBottom: "2rem" }}>
        <DocumentInput onAnalyze={handleAnalyze} isLoading={isLoading} />
      </div>

      {/* Loading state */}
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
              color: "#c9a84c",
            }}
          >
            <BookOpen size={24} />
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
            Analyzing Your Document
          </h3>
          <p style={{ fontSize: "0.875rem", color: "rgba(148, 163, 184, 0.7)" }}>
            Reading through the document, identifying parties, obligations,
            risks, and relevant Indian laws...
          </p>

          {/* Shimmer bars */}
          <div style={{ marginTop: "1.5rem", maxWidth: "420px", margin: "1.5rem auto 0" }}>
            {[100, 80, 92, 65, 88, 55].map((width, i) => (
              <div
                key={i}
                className="shimmer"
                style={{
                  height: "11px",
                  borderRadius: "6px",
                  marginBottom: "8px",
                  width: `${width}%`,
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {result && !isLoading && (
        <div id="summary-output">
          <SummaryCards result={result} />
        </div>
      )}
    </div>
  );
}
