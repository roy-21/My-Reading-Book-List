import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Star } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { getLibrary } from "@/lib/store";
import { isAdminRequest } from "@/lib/auth";
import { VERDICTS, STATUS_LABELS, getVerdict, notesToList } from "@/lib/books";

export const dynamic = "force-dynamic";

async function findBook(id) {
  const { books } = await getLibrary();
  const index = books.findIndex((b) => b.id === id);
  return index === -1 ? null : { book: books[index], books };
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const found = await findBook(id);
  if (!found) return { title: "Book not found — Sojib's Library" };
  const { book } = found;
  return {
    title: `${book.title} by ${book.author} — Sojib's Library`,
    description: book.takeaway || book.review || `My notes on ${book.title} by ${book.author}.`,
  };
}

function Section({ title, children }) {
  return (
    <section style={{ marginTop: "2.75rem" }}>
      <h2 style={{ fontSize: "0.78rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: "0.9rem" }}>
        {title}
      </h2>
      {children}
    </section>
  );
}

export default async function BookPage({ params }) {
  const { id } = await params;
  const [found, isAdmin] = await Promise.all([findBook(id), isAdminRequest()]);
  if (!found) notFound();
  const { book, books } = found;

  const finished = book.status === "completed";
  const verdict = getVerdict(book);
  const notes = notesToList(book.notes);
  const hasContent = book.review || book.takeaway || notes.length > 0 || book.quote;

  // Next finished book, for "keep reading" at the bottom
  const finishedBooks = books.filter((b) => b.status === "completed");
  const pos = finishedBooks.findIndex((b) => b.id === book.id);
  const nextBook = finishedBooks.length > 1 ? finishedBooks[(pos + 1) % finishedBooks.length] : null;

  return (
    <>
      <SiteHeader isAdmin={isAdmin} />
      <main className="container-page animate-fade-in" style={{ maxWidth: 760, paddingTop: "2.5rem" }}>
        <Link href="/" className="nav-link" style={{ display: "inline-flex", alignItems: "center", gap: 6, marginLeft: "-0.75rem" }}>
          <ArrowLeft size={15} /> All books
        </Link>

        {/* Title block */}
        <header style={{ marginTop: "1.75rem", paddingBottom: "2rem", borderBottom: "1px solid var(--border-color)" }}>
          <p style={{ fontSize: "0.8rem", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--accent-text)" }}>
            {book.genre}
          </p>
          <h1 className="font-display" style={{ fontSize: "clamp(2rem, 5vw, 3rem)", fontWeight: 600, lineHeight: 1.1, color: "var(--text-highlight)", marginTop: "0.6rem" }}>
            {book.title}
          </h1>
          <p style={{ fontSize: "1.1rem", color: "var(--text-muted)", marginTop: "0.6rem" }}>by {book.author}</p>

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.75rem 1.25rem", marginTop: "1.5rem", fontSize: "0.9rem", color: "var(--text-muted)" }}>
            {finished ? (
              <span className={`badge badge-${verdict}`}>{VERDICTS[verdict].label}</span>
            ) : (
              <span className={`badge ${book.status === "reading" ? "badge-reading" : "badge-up-next"}`}>{STATUS_LABELS[book.status]}</span>
            )}
            {finished && (
              <span style={{ display: "inline-flex", gap: 2 }} aria-label={`${book.rating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} size={15} fill="currentColor" className={s <= book.rating ? "star-filled" : "star-empty"} />
                ))}
              </span>
            )}
            <span>{finished ? "Read" : book.status === "reading" ? "Started" : "Added"} {book.startMonth} {book.startYear}</span>
          </div>
        </header>

        {/* Verdict */}
        {finished && (
          <Section title="Should you read it?">
            <p className="font-display" style={{ fontSize: "1.4rem", fontWeight: 600, color: "var(--text-highlight)", lineHeight: 1.35 }}>
              {VERDICTS[verdict].blurb}
            </p>
            {book.review && <div className="prose-block" style={{ marginTop: "0.9rem" }}><p>{book.review}</p></div>}
          </Section>
        )}

        {!finished && book.review && (
          <Section title="Why it's on my list">
            <div className="prose-block"><p>{book.review}</p></div>
          </Section>
        )}

        {book.takeaway && (
          <Section title="Key takeaway">
            <div className="callout"><p style={{ lineHeight: 1.75, color: "var(--text-main)" }}>{book.takeaway}</p></div>
          </Section>
        )}

        {notes.length > 0 && (
          <Section title="Key notes">
            <ul className="notes-list">
              {notes.map((n, i) => <li key={i}>{n}</li>)}
            </ul>
          </Section>
        )}

        {book.quote && (
          <Section title="A line worth keeping">
            <blockquote className="quote-block">&ldquo;{book.quote}&rdquo;</blockquote>
          </Section>
        )}

        {!hasContent && (
          <div className="legend" style={{ marginTop: "2.5rem", display: "block" }}>
            {finished
              ? "Notes for this book are coming soon."
              : "I haven't finished this one yet. Notes and a verdict will appear here once I do."}
          </div>
        )}

        {nextBook && (
          <Link href={`/books/${nextBook.id}`} className="surface" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", marginTop: "4rem", padding: "1.1rem 1.25rem" }}>
            <span>
              <span style={{ display: "block", fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" }}>Next book</span>
              <span style={{ fontWeight: 600, color: "var(--text-highlight)" }}>{nextBook.title}</span>
            </span>
            <span className={`dot dot-${getVerdict(nextBook)}`} />
          </Link>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
