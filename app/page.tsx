import Link from "next/link";
import {
  FileText,
  BookOpen,
  MessageSquare,
  Search,
  ArrowRight,
  Scale,
  Shield,
  Zap,
  ChevronRight,
} from "lucide-react";

const features = [
  {
    icon: FileText,
    title: "Legal Draft Assistant",
    description:
      "Generate professionally formatted Indian legal notices — from cheque bounce to property disputes — in seconds with AI-powered drafting.",
    href: "/legal-draft",
    enabled: true,
    badge: null,
    color: "#c9a84c",
  },
  {
    icon: BookOpen,
    title: "Document Summary",
    description:
      "Paste any legal document or contract and get a plain-language breakdown — parties, obligations, risks, red flags, missing clauses, and relevant Indian laws.",
    href: "/document-summary",
    enabled: true,
    badge: null,
    color: "#c9a84c",
  },
  {
    icon: MessageSquare,
    title: "Legal Q&A",
    description:
      "Ask legal questions in plain language and receive clear, structured answers with citations to relevant Indian laws and sections.",
    href: "/legal-qa",
    enabled: false,
    badge: "Coming Soon",
    color: "#94a3b8",
  },
  {
    icon: Search,
    title: "Case Research",
    description:
      "Search through landmark Indian Supreme Court and High Court judgements to find precedents relevant to your case.",
    href: "/case-research",
    enabled: false,
    badge: "Coming Soon",
    color: "#94a3b8",
  },
];

const stats = [
  { value: "50M+", label: "Pending Court Cases" },
  { value: "3Cr+", label: "People Need Legal Help" },
  { value: "10x", label: "Faster Drafting" },
];

export default function HomePage() {
  return (
    <div
      style={{
        padding: "0",
        minHeight: "100%",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background decoration */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "-200px",
          right: "-200px",
          width: "600px",
          height: "600px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(201, 168, 76, 0.06) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: "-100px",
          left: "-100px",
          width: "400px",
          height: "400px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(14, 30, 70, 0.8) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      {/* Hero Section */}
      <section
        style={{
          padding: "4rem 2rem 3rem",
          position: "relative",
        }}
      >
        {/* Eyebrow label */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            background: "rgba(201, 168, 76, 0.1)",
            border: "1px solid rgba(201, 168, 76, 0.25)",
            borderRadius: "99px",
            padding: "0.25rem 0.875rem",
            marginBottom: "1.75rem",
          }}
        >
          <Scale size={14} style={{ color: "#c9a84c" }} />
          <span
            style={{
              fontSize: "0.75rem",
              fontWeight: 600,
              color: "#c9a84c",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            AI-Powered Indian Legal Intelligence
          </span>
        </div>

        {/* Main headline */}
        <h1
          style={{
            fontFamily: "var(--font-playfair)",
            fontSize: "clamp(2rem, 5vw, 3.25rem)",
            fontWeight: 700,
            lineHeight: 1.15,
            color: "#f1f5f9",
            maxWidth: "750px",
            marginBottom: "1.25rem",
            letterSpacing: "-0.02em",
          }}
        >
          India has{" "}
          <span
            style={{
              background:
                "linear-gradient(135deg, #e8c76a 0%, #c9a84c 50%, #f8cc2a 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            50M+ pending
          </span>{" "}
          court cases.
        </h1>

        {/* Subheadline */}
        <p
          style={{
            fontSize: "clamp(1rem, 2vw, 1.1875rem)",
            color: "rgba(148, 163, 184, 0.9)",
            maxWidth: "620px",
            lineHeight: 1.7,
            marginBottom: "2.5rem",
          }}
        >
          NyayAI helps citizens understand legal documents and helps lawyers
          draft legal notices faster. Professional legal assistance powered by
          advanced AI — available to everyone.
        </p>

        {/* CTA Buttons */}
        <div
          style={{
            display: "flex",
            gap: "1rem",
            flexWrap: "wrap",
            marginBottom: "3.5rem",
          }}
        >
          <Link
            href="/legal-draft"
            id="cta-legal-draft"
            className="btn-gold"
            style={{ fontSize: "1rem", padding: "0.75rem 1.75rem" }}
          >
            <FileText size={18} />
            Generate Legal Notice
            <ArrowRight size={16} />
          </Link>
          <Link
            href="/document-summary"
            id="cta-document-summary"
            className="btn-outline-gold"
            style={{ fontSize: "1rem", padding: "0.75rem 1.75rem" }}
          >
            <BookOpen size={18} />
            Try Document Summary
          </Link>
        </div>

        {/* Stats row */}
        <div
          style={{
            display: "flex",
            gap: "2rem",
            flexWrap: "wrap",
          }}
        >
          {stats.map((stat) => (
            <div key={stat.label}>
              <div
                style={{
                  fontSize: "clamp(1.5rem, 3vw, 2rem)",
                  fontWeight: 800,
                  fontFamily: "var(--font-playfair)",
                  background:
                    "linear-gradient(135deg, #e8c76a 0%, #c9a84c 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  lineHeight: 1.1,
                }}
              >
                {stat.value}
              </div>
              <div
                style={{
                  fontSize: "0.8125rem",
                  color: "rgba(148, 163, 184, 0.6)",
                  marginTop: "0.125rem",
                }}
              >
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Divider */}
      <div
        style={{
          margin: "0 2rem",
          height: "1px",
          background:
            "linear-gradient(90deg, transparent, rgba(201, 168, 76, 0.2), transparent)",
        }}
      />

      {/* Features Section */}
      <section
        id="features"
        style={{
          padding: "3rem 2rem",
          position: "relative",
        }}
      >
        <div style={{ marginBottom: "2rem" }}>
          <h2
            style={{
              fontFamily: "var(--font-playfair)",
              fontSize: "clamp(1.5rem, 3vw, 2rem)",
              fontWeight: 700,
              color: "#f1f5f9",
              marginBottom: "0.5rem",
            }}
          >
            Everything you need for{" "}
            <span
              style={{
                background:
                  "linear-gradient(135deg, #e8c76a 0%, #c9a84c 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              legal work
            </span>
          </h2>
          <p
            style={{
              fontSize: "0.9375rem",
              color: "rgba(148, 163, 184, 0.7)",
              maxWidth: "500px",
            }}
          >
            A complete suite of AI-powered legal tools designed for the Indian
            legal system.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gap: "1rem",
          }}
        >
          {features.map((feature) => {
            const Icon = feature.icon;
            const Card = (
              <div
                key={feature.title}
                className="feature-card"
                style={{
                  opacity: feature.enabled ? 1 : 0.7,
                }}
              >
                <div
                  style={{
                    width: "44px",
                    height: "44px",
                    borderRadius: "10px",
                    background: feature.enabled
                      ? "rgba(201, 168, 76, 0.12)"
                      : "rgba(148, 163, 184, 0.08)",
                    border: feature.enabled
                      ? "1px solid rgba(201, 168, 76, 0.2)"
                      : "1px solid rgba(148, 163, 184, 0.1)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: "1rem",
                  }}
                >
                  <Icon size={22} style={{ color: feature.color }} />
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    marginBottom: "0.625rem",
                  }}
                >
                  <h3
                    style={{
                      fontFamily: "var(--font-playfair)",
                      fontSize: "1.0625rem",
                      fontWeight: 700,
                      color: feature.enabled ? "#f1f5f9" : "#94a3b8",
                    }}
                  >
                    {feature.title}
                  </h3>
                  {feature.badge && (
                    <span className="badge-soon">{feature.badge}</span>
                  )}
                </div>

                <p
                  style={{
                    fontSize: "0.875rem",
                    color: "rgba(148, 163, 184, 0.7)",
                    lineHeight: 1.65,
                    marginBottom: feature.enabled ? "1.25rem" : "0",
                  }}
                >
                  {feature.description}
                </p>

                {feature.enabled && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.375rem",
                      color: "#c9a84c",
                      fontSize: "0.875rem",
                      fontWeight: 600,
                    }}
                  >
                    Get started
                    <ChevronRight size={16} />
                  </div>
                )}
              </div>
            );

            return feature.enabled ? (
              <Link
                key={feature.title}
                href={feature.href}
                style={{ textDecoration: "none" }}
              >
                {Card}
              </Link>
            ) : (
              <div key={feature.title}>{Card}</div>
            );
          })}
        </div>
      </section>

      {/* Trust Section */}
      <section
        style={{
          padding: "2rem",
          borderTop: "1px solid rgba(201, 168, 76, 0.08)",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: "1.5rem",
            flexWrap: "wrap",
          }}
        >
          {[
            {
              icon: Shield,
              title: "Legally Informed",
              desc: "Cites actual Indian laws & sections",
            },
            {
              icon: Zap,
              title: "Instant Generation",
              desc: "Professional notices in seconds",
            },
            {
              icon: Scale,
              title: "Indian Legal System",
              desc: "Built specifically for Indian law",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  padding: "0.75rem 1rem",
                  background: "rgba(13, 20, 38, 0.5)",
                  border: "1px solid rgba(201, 168, 76, 0.1)",
                  borderRadius: "10px",
                  flex: "1 1 200px",
                }}
              >
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "8px",
                    background: "rgba(201, 168, 76, 0.1)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon size={18} style={{ color: "#c9a84c" }} />
                </div>
                <div>
                  <div
                    style={{
                      fontSize: "0.875rem",
                      fontWeight: 600,
                      color: "#e2e8f0",
                    }}
                  >
                    {item.title}
                  </div>
                  <div
                    style={{
                      fontSize: "0.75rem",
                      color: "rgba(148, 163, 184, 0.6)",
                    }}
                  >
                    {item.desc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
