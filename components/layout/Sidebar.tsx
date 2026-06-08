"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Scale,
  Home,
  FileText,
  BookOpen,
  Search,
  MessageSquare,
  Menu,
  X,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  enabled: boolean;
}

const navItems: NavItem[] = [
  { label: "Home", href: "/", icon: Home, enabled: true },
  {
    label: "Legal Draft Assistant",
    href: "/legal-draft",
    icon: FileText,
    enabled: true,
  },
  {
    label: "Document Summary",
    href: "/document-summary",
    icon: BookOpen,
    enabled: false,
  },
  {
    label: "Legal Q&A",
    href: "/legal-qa",
    icon: MessageSquare,
    enabled: false,
  },
  {
    label: "Case Research",
    href: "/case-research",
    icon: Search,
    enabled: false,
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const SidebarContent = () => (
    <aside
      style={{
        width: "var(--sidebar-width, 260px)",
        minHeight: "100vh",
        background:
          "linear-gradient(180deg, #0a0f1e 0%, #0d1426 60%, #060b18 100%)",
        borderRight: "1px solid rgba(201, 168, 76, 0.12)",
        display: "flex",
        flexDirection: "column",
        position: "fixed",
        top: 0,
        left: 0,
        bottom: 0,
        zIndex: 40,
      }}
    >
      {/* Logo */}
      {/* <div
        style={{
          padding: "1.5rem 1.25rem 1rem",
          borderBottom: "1px solid rgba(201, 168, 76, 0.1)",
        }}
      >
        <Link
          href="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.625rem",
            textDecoration: "none",
          }}
        >
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "10px",
              background:
                "linear-gradient(135deg, #c9a84c 0%, #e8c76a 50%, #a87e32 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 4px 15px rgba(201, 168, 76, 0.4)",
              flexShrink: 0,
            }}
          >
            <Scale size={20} color="#0a0f1e" strokeWidth={2.5} />
          </div>
          <div>
            <span
              style={{
                fontFamily: "var(--font-playfair)",
                fontSize: "1.25rem",
                fontWeight: 700,
                background:
                  "linear-gradient(135deg, #e8c76a 0%, #c9a84c 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                letterSpacing: "-0.01em",
              }}
            >
              NyayAI
            </span>
            <div
              style={{
                fontSize: "0.625rem",
                color: "rgba(148, 163, 184, 0.6)",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                marginTop: "-2px",
              }}
            >
              Legal Intelligence
            </div>
          </div>
        </Link>
      </div> */}

      {/* Nav Label */}
      <div
        style={{
          padding: "5.25rem 1.25rem 0.5rem",
        }}
      >
        <span
          style={{
            fontSize: "0.6875rem",
            fontWeight: 600,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "rgba(148, 163, 184, 0.4)",
          }}
        >
          Navigation
        </span>
      </div>

      {/* Nav Items */}
      <nav
        style={{
          flex: 1,
          padding: "0 0.75rem",
          display: "flex",
          flexDirection: "column",
          gap: "0.25rem",
        }}
      >
        {navItems.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;

          return (
            <div key={item.href}>
              {item.enabled ? (
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`sidebar-link ${active ? "active" : ""}`}
                  style={{
                    ...(active
                      ? {
                          background: "rgba(201, 168, 76, 0.12)",
                          color: "#e8c76a",
                          boxShadow: "inset 3px 0 0 #c9a84c",
                        }
                      : {}),
                  }}
                >
                  <span style={{ color: active ? "#c9a84c" : "inherit", flexShrink: 0, display: "flex" }}>
                    <Icon size={18} />
                  </span>
                  <span style={{ flex: 1 }}>{item.label}</span>
                  {active && (
                    <div
                      style={{
                        width: "6px",
                        height: "6px",
                        borderRadius: "50%",
                        background: "#c9a84c",
                        boxShadow: "0 0 6px #c9a84c",
                      }}
                    />
                  )}
                </Link>
              ) : (
                <div
                  className="sidebar-link disabled"
                  title="Coming soon"
                >
                  <span style={{ display: "flex", flexShrink: 0 }}>
                    <Icon size={18} />
                  </span>
                  <span style={{ flex: 1 }}>{item.label}</span>
                  <span className="badge-soon">Soon</span>
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Bottom brand */}
      <div
        style={{
          padding: "1rem 1.25rem",
          borderTop: "1px solid rgba(201, 168, 76, 0.08)",
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
        }}
      >
        <span style={{ color: "#c9a84c", display: "flex" }}><Sparkles size={14} /></span>
        <span
          style={{
            fontSize: "0.75rem",
            color: "rgba(148, 163, 184, 0.5)",
          }}
        >
          Powered by AI
        </span>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="no-print" style={{ display: "block" }}>
        <div
          style={{ width: "260px", flexShrink: 0 }}
          className="hidden md:block"
        />
        <div className="hidden md:block">
          <SidebarContent />
        </div>
      </div>

      {/* Mobile Header */}
      <div
        className="md:hidden no-print"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: "56px",
          background: "#0a0f1e",
          borderBottom: "1px solid rgba(201, 168, 76, 0.12)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 1rem",
          zIndex: 50,
        }}
      >
        <Link
          href="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            textDecoration: "none",
          }}
        >
          <div
            style={{
              width: "30px",
              height: "30px",
              borderRadius: "8px",
              background:
                "linear-gradient(135deg, #c9a84c 0%, #e8c76a 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Scale size={16} color="#0a0f1e" strokeWidth={2.5} />
          </div>
          <span
            style={{
              fontFamily: "var(--font-playfair)",
              fontSize: "1.125rem",
              fontWeight: 700,
              background: "linear-gradient(135deg, #e8c76a 0%, #c9a84c 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            NyayAI
          </span>
        </Link>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          style={{
            background: "rgba(201, 168, 76, 0.1)",
            border: "1px solid rgba(201, 168, 76, 0.2)",
            borderRadius: "8px",
            padding: "6px",
            cursor: "pointer",
            color: "#c9a84c",
            display: "flex",
            alignItems: "center",
          }}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="md:hidden"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 45,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(6, 11, 24, 0.8)",
              backdropFilter: "blur(4px)",
            }}
            onClick={() => setMobileOpen(false)}
          />
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              bottom: 0,
              width: "260px",
            }}
          >
            <SidebarContent />
          </div>
        </div>
      )}
    </>
  );
}
