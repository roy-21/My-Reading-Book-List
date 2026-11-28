"use client";
import { Lock } from "lucide-react";

// `onAdminClick` is only passed on the home page, where the admin modal lives.
export default function SiteFooter({ onAdminClick }) {
  return (
    <footer style={{ borderTop: "1px solid var(--border-color)", marginTop: "5rem" }}>
      <div className="container-page" style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "1.75rem 1.25rem", fontSize: "0.85rem", color: "var(--text-muted)", gap: "1rem",
      }}>
        <span>
          Curated by <span style={{ color: "var(--text-highlight)", fontWeight: 600 }}>Sojib Roy</span>
        </span>
        {onAdminClick && (
          <button onClick={onAdminClick} className="icon-btn" title="Admin login" aria-label="Admin login">
            <Lock size={14} />
          </button>
        )}
      </div>
    </footer>
  );
}
