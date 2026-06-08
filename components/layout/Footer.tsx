import { AlertTriangle } from "lucide-react";

export default function Footer() {
  return (
    <footer
      className="no-print"
      style={{
        borderTop: "1px solid rgba(201, 168, 76, 0.1)",
        padding: "1rem 1.5rem",
        background: "rgba(6, 11, 24, 0.8)",
        backdropFilter: "blur(8px)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: "0.75rem",
          maxWidth: "900px",
        }}
      >
        <div
          style={{
            flexShrink: 0,
            marginTop: "1px",
            padding: "4px",
            borderRadius: "6px",
            background: "rgba(201, 168, 76, 0.12)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#c9a84c",
          }}
        >
          <AlertTriangle size={14} />
        </div>
        <p
          style={{
            fontSize: "0.75rem",
            color: "rgba(148, 163, 184, 0.6)",
            lineHeight: 1.6,
            margin: 0,
          }}
        >
          <strong style={{ color: "rgba(201, 168, 76, 0.7)", fontWeight: 600 }}>
            Legal Disclaimer:
          </strong>{" "}
          AI-generated responses are for informational purposes only and should
          be verified by a qualified lawyer. NyayAI is not a law firm and does
          not provide legal advice.
        </p>
      </div>
    </footer>
  );
}
