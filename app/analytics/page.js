import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import AnalyticsDashboard from "@/components/AnalyticsDashboard";
import { getLibrary } from "@/lib/store";
import { isAdminRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Reading Analytics — Sojib's Library",
};

export default async function AnalyticsPage() {
  const [{ books }, isAdmin] = await Promise.all([getLibrary(), isAdminRequest()]);
  return (
    <>
      <SiteHeader isAdmin={isAdmin} />
      <main className="container-page animate-fade-in" style={{ paddingTop: "3.5rem" }}>
        <p style={{ fontSize: "0.8rem", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--accent-text)", marginBottom: "0.75rem" }}>
          Analytics
        </p>
        <h1 className="font-display" style={{ fontSize: "clamp(2rem, 4.5vw, 2.75rem)", fontWeight: 600, lineHeight: 1.1, color: "var(--text-highlight)", marginBottom: "2.5rem" }}>
          My Reading in Numbers
        </h1>
        <AnalyticsDashboard books={books} />
      </main>
      <SiteFooter />
    </>
  );
}
