"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Sun, Moon, ShieldCheck } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

const LINKS = [
  { href: "/", label: "Library" },
  { href: "/analytics", label: "Analytics" },
];

export default function SiteHeader({ isAdmin = false }) {
  const pathname = usePathname();
  const { theme, toggleTheme, mounted } = useTheme();

  const isActive = (href) =>
    href === "/" ? pathname === "/" || pathname.startsWith("/books") : pathname.startsWith(href);

  return (
    <header className="site-header">
      <div className="container-page" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 64, gap: "1rem" }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          <span style={{
            width: 32, height: 32, borderRadius: 9, background: "var(--accent)",
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          }}>
            <BookOpen size={16} style={{ color: "var(--on-accent)" }} />
          </span>
          <span className="font-display brand-name" style={{ fontWeight: 600, color: "var(--text-highlight)", whiteSpace: "nowrap" }}>
            Sojib&apos;s Library
          </span>
        </Link>

        <nav style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="nav-link" aria-current={isActive(l.href) ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
          {isAdmin && (
            <span title="Admin mode is on" style={{
              display: "inline-flex", alignItems: "center", gap: 4, marginLeft: 4,
              fontSize: "0.72rem", fontWeight: 600, color: "#10b981",
              padding: "0.2rem 0.55rem", borderRadius: 9999, background: "rgba(16,185,129,0.12)",
            }}>
              <ShieldCheck size={12} /> Admin
            </span>
          )}
          <button
            onClick={toggleTheme}
            className="icon-btn"
            style={{ marginLeft: 4 }}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            aria-label="Toggle color theme"
          >
            {mounted && theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </nav>
      </div>
    </header>
  );
}
