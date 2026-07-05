"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Copy,
  CheckCircle,
  AlertTriangle,
  Users,
  Calendar,
  ClipboardList,
  ShieldAlert,
  BookMarked,
  FileText,
  Flag,
  FileMinus,
} from "lucide-react";
import type { SummaryResult } from "./types";

interface SummaryCardsProps {
  result: SummaryResult;
}

interface CardConfig {
  key: keyof SummaryResult;
  title: string;
  icon: React.ComponentType<{ size?: number }>;
  variant: "default" | "risk" | "acts" | "summary" | "danger";
  emptyMessage: string;
}

const CARDS: CardConfig[] = [
  {
    key: "summary",
    title: "Plain English Summary",
    icon: FileText,
    variant: "summary",
    emptyMessage: "No summary available.",
  },
  {
    key: "keyParties",
    title: "Key Parties Involved",
    icon: Users,
    variant: "default",
    emptyMessage: "No parties identified.",
  },
  {
    key: "importantDates",
    title: "Important Dates",
    icon: Calendar,
    variant: "default",
    emptyMessage: "No important dates found.",
  },
  {
    key: "mainObligations",
    title: "Main Obligations",
    icon: ClipboardList,
    variant: "default",
    emptyMessage: "No obligations identified.",
  },
  {
    key: "potentialRisks",
    title: "Potential Risks",
    icon: ShieldAlert,
    variant: "risk",
    emptyMessage: "No significant risks identified.",
  },
  {
    key: "redFlags",
    title: "Red Flags",
    icon: Flag,
    variant: "danger",
    emptyMessage: "No red flags found.",
  },
  {
    key: "missingClauses",
    title: "Missing Clauses",
    icon: FileMinus,
    variant: "risk",
    emptyMessage: "No missing clauses identified.",
  },
  {
    key: "relevantActs",
    title: "Relevant Indian Acts & Sections",
    icon: BookMarked,
    variant: "acts",
    emptyMessage: "No specific acts identified.",
  },
];

const VARIANT_STYLES = {
  default: {
    border: "rgba(201, 168, 76, 0.15)",
    iconBg: "rgba(201, 168, 76, 0.1)",
    iconColor: "#c9a84c",
    titleColor: "#f1f5f9",
    bulletColor: "#c9a84c",
    topBar: "rgba(201, 168, 76, 0.6)",
    textColor: "#cbd5e1",
  },
  summary: {
    border: "rgba(201, 168, 76, 0.2)",
    iconBg: "rgba(201, 168, 76, 0.15)",
    iconColor: "#e8c76a",
    titleColor: "#f1f5f9",
    bulletColor: "#c9a84c",
    topBar: "#c9a84c",
    textColor: "#cbd5e1",
  },
  risk: {
    border: "rgba(239, 68, 68, 0.2)",
    iconBg: "rgba(239, 68, 68, 0.1)",
    iconColor: "#f87171",
    titleColor: "#fca5a5",
    bulletColor: "#f87171",
    topBar: "#ef4444",
    textColor: "#fca5a5",
  },
  danger: {
    border: "rgba(251, 113, 33, 0.25)",
    iconBg: "rgba(251, 113, 33, 0.1)",
    iconColor: "#fb7121",
    titleColor: "#fdba74",
    bulletColor: "#fb7121",
    topBar: "#ea580c",
    textColor: "#fdba74",
  },
  acts: {
    border: "rgba(96, 165, 250, 0.2)",
    iconBg: "rgba(96, 165, 250, 0.1)",
    iconColor: "#60a5fa",
    titleColor: "#93c5fd",
    bulletColor: "#60a5fa",
    topBar: "#3b82f6",
    textColor: "#93c5fd",
  },
};

export default function SummaryCards({ result }: SummaryCardsProps) {
  const [isCopied, setIsCopied] = useState(false);

  const buildPlainText = (): string => {
    const lines: string[] = ["NyayAI — Document Analysis Summary", "=".repeat(40), ""];
    CARDS.forEach((card) => {
      lines.push(`## ${card.title}`);
      const val = result[card.key];
      if (typeof val === "string") {
        lines.push(val);
      } else if (Array.isArray(val) && val.length > 0) {
        val.forEach((item) => lines.push(`• ${item}`));
      } else {
        lines.push(card.emptyMessage);
      }
      lines.push("");
    });
    lines.push("—");
    lines.push("AI-generated analysis. Verify all legal citations with a qualified lawyer.");
    return lines.join("\n");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainText());
      setIsCopied(true);
      toast.success("Summary copied to clipboard!");
      setTimeout(() => setIsCopied(false), 3000);
    } catch {
      toast.error("Failed to copy. Please select and copy manually.");
    }
  };

  return (
    <div>
      {/* Results header bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "0.75rem",
          marginBottom: "1.25rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
          <div
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              background: "#22c55e",
              boxShadow: "0 0 6px #22c55e",
            }}
          />
          <span
            style={{
              fontFamily: "var(--font-playfair)",
              fontSize: "1.0625rem",
              fontWeight: 700,
              color: "#f1f5f9",
            }}
          >
            Analysis Complete
          </span>
          <span
            style={{
              fontSize: "0.75rem",
              color: "rgba(148, 163, 184, 0.5)",
              marginLeft: "0.25rem",
            }}
          >
            — {CARDS.length} sections
          </span>
        </div>

        <button
          id="copy-summary-btn"
          onClick={handleCopy}
          className="btn-outline-gold"
          style={{ fontSize: "0.875rem", padding: "0.5rem 1.125rem" }}
        >
          {isCopied ? (
            <>
              <CheckCircle size={15} />
              Copied!
            </>
          ) : (
            <>
              <Copy size={15} />
              Copy Summary
            </>
          )}
        </button>
      </div>

      {/* Legal disclaimer */}
      <div
        style={{
          background: "rgba(201, 168, 76, 0.05)",
          border: "1px solid rgba(201, 168, 76, 0.15)",
          borderLeft: "3px solid rgba(201, 168, 76, 0.5)",
          borderRadius: "8px",
          padding: "0.75rem 1rem",
          display: "flex",
          alignItems: "center",
          gap: "0.625rem",
          marginBottom: "1.25rem",
        }}
      >
        <span style={{ color: "#c9a84c", flexShrink: 0, display: "flex" }}>
          <AlertTriangle size={14} />
        </span>
        <p style={{ fontSize: "0.75rem", color: "rgba(201, 168, 76, 0.8)", margin: 0 }}>
          <strong>For informational purposes only.</strong> This AI analysis does not
          constitute legal advice. Verify all citations and obligations with a qualified
          Indian lawyer before acting.
        </p>
      </div>

      {/* Cards grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          gap: "1rem",
        }}
      >
        {CARDS.map((card) => {
          const styles = VARIANT_STYLES[card.variant];
          const Icon = card.icon;
          const value = result[card.key];
          const isEmpty =
            typeof value === "string" ? !value : !Array.isArray(value) || value.length === 0;
          const isFullWidth = card.key === "summary";

          return (
            <div
              key={card.key}
              style={{
                background: "rgba(10, 15, 30, 0.85)",
                border: `1px solid ${styles.border}`,
                borderRadius: "12px",
                overflow: "hidden",
                gridColumn: isFullWidth ? "1 / -1" : undefined,
                transition: "box-shadow 0.2s ease, transform 0.2s ease",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.boxShadow =
                  `0 8px 30px rgba(0,0,0,0.3), 0 0 0 1px ${styles.border}`;
                (e.currentTarget as HTMLDivElement).style.transform = "translateY(-1px)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
                (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
              }}
            >
              {/* Top colour bar */}
              <div style={{ height: "3px", background: styles.topBar, opacity: 0.7 }} />

              <div style={{ padding: "1.25rem" }}>
                {/* Card header */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.625rem",
                    marginBottom: "1rem",
                  }}
                >
                  <div
                    style={{
                      width: "34px",
                      height: "34px",
                      borderRadius: "8px",
                      background: styles.iconBg,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      color: styles.iconColor,
                    }}
                  >
                    <Icon size={17} />
                  </div>
                  <h3
                    style={{
                      fontFamily: "var(--font-playfair)",
                      fontSize: "0.9375rem",
                      fontWeight: 700,
                      color: styles.titleColor,
                      margin: 0,
                    }}
                  >
                    {card.title}
                  </h3>
                </div>

                {/* Card content */}
                {isEmpty ? (
                  <p
                    style={{
                      fontSize: "0.875rem",
                      color: "rgba(148, 163, 184, 0.4)",
                      fontStyle: "italic",
                      margin: 0,
                    }}
                  >
                    {card.emptyMessage}
                  </p>
                ) : typeof value === "string" ? (
                  <p style={{ fontSize: "0.9375rem", color: "#cbd5e1", lineHeight: 1.75, margin: 0 }}>
                    {value}
                  </p>
                ) : (
                  <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
                    {(value as string[]).map((item, idx) => (
                      <li
                        key={idx}
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: "0.625rem",
                          padding: "0.5rem 0",
                          borderBottom:
                            idx < (value as string[]).length - 1
                              ? "1px solid rgba(255,255,255,0.04)"
                              : "none",
                        }}
                      >
                        <span
                          style={{
                            width: "6px",
                            height: "6px",
                            borderRadius: "50%",
                            background: styles.bulletColor,
                            flexShrink: 0,
                            marginTop: "0.45rem",
                          }}
                        />
                        <span
                          style={{
                            fontSize: "0.875rem",
                            color: styles.textColor,
                            lineHeight: 1.6,
                          }}
                        >
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
