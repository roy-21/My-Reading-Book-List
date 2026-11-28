"use client";
import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Search, ArrowRight, Plus, Pencil, Trash2, RotateCcw, Lock, AlertCircle, X, BookOpen,
} from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import BookModal from "@/components/BookModal";
import AdminModal from "@/components/AdminModal";
import { VERDICTS, VERDICT_ORDER, getVerdict } from "@/lib/books";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const SPLASH_SEEN_KEY = "my_reading_list_splash_seen";
const UP_NEXT_PREVIEW = 8;

/* ─────────────────────────── Rows ─────────────────────────── */

function AdminActions({ children }) {
  return <div className="row-actions">{children}</div>;
}

function FinishedRow({ book, isAdmin, onEdit, onDelete }) {
  const verdict = getVerdict(book);
  return (
    <li className="book-row">
      <span className={`dot dot-${verdict}`} aria-hidden />
      <div className="row-main">
        <Link href={`/books/${book.id}`} className="row-title row-link">{book.title}</Link>
        <span className="row-author">{book.author}</span>
      </div>
      <span className="row-year">{book.startYear}</span>
      <span className={`badge badge-${verdict}`}>{VERDICTS[verdict].label}</span>
      {isAdmin && (
        <AdminActions>
          <button className="icon-btn" onClick={() => onEdit(book)} title="Edit" aria-label={`Edit ${book.title}`}><Pencil size={14} /></button>
          <button className="icon-btn danger" onClick={() => onDelete(book)} title="Delete" aria-label={`Delete ${book.title}`}><Trash2 size={14} /></button>
        </AdminActions>
      )}
      <ArrowRight size={16} className="row-arrow" aria-hidden />
    </li>
  );
}

function ReadingRow({ book, isAdmin, onEdit, onDelete }) {
  return (
    <li className="book-row">
      <span className="dot dot-reading" aria-hidden />
      <div className="row-main">
        <Link href={`/books/${book.id}`} className="row-title row-link">{book.title}</Link>
        <span className="row-author">{book.author}</span>
      </div>
      <span className="row-year">{book.startMonth?.slice(0, 3)} {book.startYear}</span>
      <span className="badge badge-reading">Reading</span>
      {isAdmin && (
        <AdminActions>
          <button className="icon-btn" onClick={() => onEdit(book)} title="Edit" aria-label={`Edit ${book.title}`}><Pencil size={14} /></button>
          <button className="icon-btn danger" onClick={() => onDelete(book)} title="Delete" aria-label={`Delete ${book.title}`}><Trash2 size={14} /></button>
        </AdminActions>
      )}
      <ArrowRight size={16} className="row-arrow" aria-hidden />
    </li>
  );
}

// "Up next" covers both to-read shelf books and the upcoming queue.
function UpNextRow({ item, isAdmin, onEdit, onDelete, onAddToShelf, onDeleteUpcoming }) {
  const isQueue = item.kind === "queue";
  const book = item.book;
  return (
    <li className="book-row">
      <span className="dot dot-up-next" aria-hidden />
      <div className="row-main">
        {isQueue
          ? <span className="row-title">{book.title}</span>
          : <Link href={`/books/${book.id}`} className="row-title row-link">{book.title}</Link>}
        <span className="row-author">{book.author}</span>
      </div>
      <span className="row-year" style={{ color: "var(--text-faint)" }}>{book.genre}</span>
      {isAdmin && (
        <AdminActions>
          {isQueue ? (
            <>
              <button className="icon-btn" onClick={() => onAddToShelf(book)} title="Add to shelf" aria-label={`Add ${book.title} to shelf`}><Plus size={14} /></button>
              <button className="icon-btn danger" onClick={() => onDeleteUpcoming(book)} title="Remove" aria-label={`Remove ${book.title}`}><Trash2 size={14} /></button>
            </>
          ) : (
            <>
              <button className="icon-btn" onClick={() => onEdit(book)} title="Edit" aria-label={`Edit ${book.title}`}><Pencil size={14} /></button>
              <button className="icon-btn danger" onClick={() => onDelete(book)} title="Delete" aria-label={`Delete ${book.title}`}><Trash2 size={14} /></button>
            </>
          )}
        </AdminActions>
      )}
      {isQueue ? <span style={{ width: 16 }} aria-hidden /> : <ArrowRight size={16} className="row-arrow" aria-hidden />}
    </li>
  );
}

function SectionHeading({ title, count, subtitle }) {
  return (
    <div style={{ marginBottom: "1.25rem" }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "1rem" }}>
        <h2 className="section-title">{title}</h2>
        <span className="section-count">{count} {count === 1 ? "book" : "books"}</span>
      </div>
      {subtitle && <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>{subtitle}</p>}
    </div>
  );
}

function EmptyRow({ children }) {
  return (
    <p style={{ padding: "2rem 0.75rem", color: "var(--text-muted)", fontSize: "0.9rem", borderTop: "1px solid var(--border-color)", borderBottom: "1px solid var(--border-color)" }}>
      {children}
    </p>
  );
}

/* ─────────────────────────── Page ─────────────────────────── */

export default function LibraryClient({ initialBooks, initialUpcoming, initialIsAdmin }) {
  const [books, setBooks] = useState(initialBooks);
  const [upcomingList, setUpcomingList] = useState(initialUpcoming);
  const [isAdmin, setIsAdmin] = useState(initialIsAdmin);
  const [saveError, setSaveError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedYear, setSelectedYear] = useState("All");
  const [showAllUpNext, setShowAllUpNext] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bookToEdit, setBookToEdit] = useState(null);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);

  const [showSplash, setShowSplash] = useState(true);

  // Splash: once per browser session. The fade-out itself is a CSS animation
  // (.splash in globals.css), so the splash can never block the page even if
  // JavaScript is slow; this effect only unmounts it, or skips it when seen.
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SPLASH_SEEN_KEY) === "1";
      sessionStorage.setItem(SPLASH_SEEN_KEY, "1");
    } catch {}
    const removeTimer = setTimeout(() => setShowSplash(false), seen ? 0 : 2200);
    return () => clearTimeout(removeTimer);
  }, []);

  /* ── Persistence ── */
  const persist = async (nextBooks, nextUpcoming) => {
    const prevBooks = books;
    const prevUpcoming = upcomingList;
    setBooks(nextBooks);
    setUpcomingList(nextUpcoming);
    setSaveError("");
    try {
      const res = await fetch("/api/library", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ books: nextBooks, upcoming: nextUpcoming }),
      });
      if (res.status === 401) {
        setIsAdmin(false);
        throw new Error("Your admin session expired. Please log in again.");
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Could not save changes.");
      }
    } catch (err) {
      setBooks(prevBooks);
      setUpcomingList(prevUpcoming);
      setSaveError(err.message || "Could not save changes.");
    }
  };

  /* ── Actions ── */
  const openNew = () => { setBookToEdit(null); setIsModalOpen(true); };
  const openEdit = (b) => { setBookToEdit(b); setIsModalOpen(true); };

  const handleSaveBook = (savedBook) => {
    const isEdit = Boolean(bookToEdit?.id);
    const nextBooks = isEdit
      ? books.map((b) => (b.id === savedBook.id ? savedBook : b))
      : [savedBook, ...books];
    const fromUpcomingId = bookToEdit?.fromUpcomingId;
    const nextUpcoming = fromUpcomingId ? upcomingList.filter((u) => u.id !== fromUpcomingId) : upcomingList;
    persist(nextBooks, nextUpcoming);
    setBookToEdit(null);
  };

  const handleDeleteBook = (book) => {
    if (!confirm(`Delete "${book.title}"?`)) return;
    persist(books.filter((b) => b.id !== book.id), upcomingList);
  };

  const handleDeleteUpcoming = (book) => {
    if (!confirm(`Remove "${book.title}" from the queue?`)) return;
    persist(books, upcomingList.filter((u) => u.id !== book.id));
  };

  const handleAddUpcomingToShelf = (u) => {
    // No `id`: saved as a new book. `fromUpcomingId` removes it from the queue.
    setBookToEdit({
      fromUpcomingId: u.id,
      title: u.title, author: u.author, genre: u.genre,
      status: "to-read", rating: 4, verdict: "",
      startYear: new Date().getFullYear(), startMonth: MONTHS[new Date().getMonth()],
      review: "", takeaway: "", quote: "", notes: "",
      coverGradient: u.coverGradient,
    });
    setIsModalOpen(true);
  };

  const handleResetDefaults = async () => {
    if (!confirm("Reset the whole library to the defaults for everyone?")) return;
    setSaveError("");
    try {
      const res = await fetch("/api/library", { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not reset the library.");
      setBooks(data.books);
      setUpcomingList(data.upcoming);
    } catch (err) {
      setSaveError(err.message);
    }
  };

  const handleAdminAuthenticate = async ({ username, password }) => {
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) return false;
      setIsAdmin(true);
      return true;
    } catch {
      return false;
    }
  };

  const handleAdminLogout = async () => {
    await fetch("/api/admin", { method: "DELETE" }).catch(() => {});
    setIsAdmin(false);
  };

  /* ── Derived lists ── */
  const q = searchQuery.trim().toLowerCase();
  const matches = (b) => !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q);

  const finishedAll = useMemo(() => books.filter((b) => b.status === "completed"), [books]);
  const years = useMemo(
    () => [...new Set(finishedAll.map((b) => b.startYear))].sort((a, b) => b - a),
    [finishedAll]
  );

  const finished = finishedAll
    .filter((b) => matches(b) && (selectedYear === "All" || b.startYear === selectedYear))
    .sort((a, b) =>
      VERDICT_ORDER.indexOf(getVerdict(a)) - VERDICT_ORDER.indexOf(getVerdict(b)) ||
      b.startYear - a.startYear ||
      a.title.localeCompare(b.title)
    );

  const reading = books.filter((b) => b.status === "reading" && matches(b));

  const upNext = [
    ...books.filter((b) => b.status === "to-read" && matches(b)).map((book) => ({ kind: "shelf", book })),
    ...upcomingList.filter(matches).map((book) => ({ kind: "queue", book })),
  ];
  const upNextVisible = showAllUpNext || q ? upNext : upNext.slice(0, UP_NEXT_PREVIEW);

  const knownGenres = [...new Set([...books.map((b) => b.genre), ...upcomingList.map((b) => b.genre)])];

  return (
    <>
      {/* Splash */}
      {showSplash && (
        <div
          className="splash fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: "#08090B" }}
          onClick={() => setShowSplash(false)}
        >
          <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/library_background.png')", opacity: 0.18 }} />
          <div className="relative text-center px-6" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.25rem" }}>
            <span style={{ width: 56, height: 56, borderRadius: 16, background: "#FFC900", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <BookOpen size={26} color="#08090B" />
            </span>
            <h1 className="font-display" style={{ fontSize: "clamp(1.8rem, 5vw, 3rem)", fontWeight: 600, color: "#F5F3EF", lineHeight: 1.15 }}>
              Sojib&apos;s <span style={{ color: "#FFC900" }}>Library</span>
            </h1>
          </div>
        </div>
      )}

      <SiteHeader isAdmin={isAdmin} />

      <main className="container-page animate-fade-in" style={{ paddingTop: "3.5rem" }}>

        {/* ── Intro ── */}
        <section style={{ marginBottom: "2rem" }}>
          <p style={{ fontSize: "0.8rem", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--accent-text)", marginBottom: "0.75rem" }}>
            Reading List
          </p>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
            <h1 className="font-display" style={{ fontSize: "clamp(2rem, 4.5vw, 2.75rem)", fontWeight: 600, lineHeight: 1.1, color: "var(--text-highlight)" }}>
              Books That Shaped My Thinking
            </h1>
            <span className="section-count">{finishedAll.length} books read</span>
          </div>
          <p style={{ maxWidth: 640, marginTop: "1rem", fontSize: "1.02rem", lineHeight: 1.75, color: "var(--text-muted)" }}>
            From data systems to Bangla classics, these are the books I&apos;ve finished. Each one has its own page
            with what I took away from it and a straight answer on whether it&apos;s worth <em>your</em> time.
          </p>
        </section>

        {/* ── Legend ── */}
        <div className="legend" style={{ marginBottom: "2rem" }}>
          {VERDICT_ORDER.map((v) => (
            <span key={v} style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
              <span className={`dot dot-${v}`} /> {VERDICTS[v].label}
            </span>
          ))}
          <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
            <span className="dot dot-reading" /> Reading now
          </span>
        </div>

        {/* ── Search + years ── */}
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.75rem", marginBottom: "1.75rem" }}>
          <div style={{ position: "relative", flex: "1 1 260px", maxWidth: 380 }}>
            <Search size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-faint)" }} />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search books or authors..."
              className="input-dark"
              style={{ paddingLeft: "2.4rem" }}
              aria-label="Search books or authors"
            />
          </div>
          <div style={{ display: "flex", gap: "0.4rem", overflowX: "auto", paddingBottom: 2, maxWidth: "100%" }}>
            {["All", ...years].map((y) => (
              <button key={y} className="pill" aria-pressed={selectedYear === y} onClick={() => setSelectedYear(y)}>
                {y}
              </button>
            ))}
          </div>
        </div>

        {/* ── Admin toolbar ── */}
        {isAdmin && (
          <div className="surface" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", padding: "0.75rem 1rem", marginBottom: "1.75rem" }}>
            <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
              <strong style={{ color: "#10b981" }}>Admin mode.</strong> Changes are saved for every visitor.
            </span>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button className="btn-primary" onClick={openNew}><Plus size={15} /> Add book</button>
              <button className="btn-ghost" onClick={handleResetDefaults} title="Restore default list"><RotateCcw size={14} /> Reset</button>
              <button className="btn-ghost" onClick={handleAdminLogout} title="Lock admin mode"><Lock size={14} /> Lock</button>
            </div>
          </div>
        )}

        {saveError && (
          <div role="alert" style={{
            display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "1.5rem",
            padding: "0.75rem 1rem", borderRadius: 10, background: "rgba(239,68,68,0.1)",
            border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444", fontSize: "0.85rem",
          }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span style={{ flex: 1 }}>{saveError}</span>
            <button className="icon-btn" onClick={() => setSaveError("")} aria-label="Dismiss"><X size={14} /></button>
          </div>
        )}

        {/* ── Finished ── */}
        <section>
          {finished.length > 0 ? (
            <ul className="book-list">
              {finished.map((b) => (
                <FinishedRow key={b.id} book={b} isAdmin={isAdmin} onEdit={openEdit} onDelete={handleDeleteBook} />
              ))}
            </ul>
          ) : (
            <EmptyRow>
              No books match.{" "}
              <button className="pill" style={{ marginLeft: 8 }} onClick={() => { setSearchQuery(""); setSelectedYear("All"); }}>Clear filters</button>
            </EmptyRow>
          )}
        </section>

        {/* ── Currently reading ── */}
        {reading.length > 0 && (
          <section style={{ marginTop: "4rem" }}>
            <SectionHeading title="Currently Reading" count={reading.length} />
            <ul className="book-list">
              {reading.map((b) => (
                <ReadingRow key={b.id} book={b} isAdmin={isAdmin} onEdit={openEdit} onDelete={handleDeleteBook} />
              ))}
            </ul>
          </section>
        )}

        {/* ── Reading next ── */}
        <section style={{ marginTop: "4rem" }}>
          <SectionHeading title="Reading Next" count={upNext.length} subtitle="On the shelf, waiting their turn." />
          {upNext.length > 0 ? (
            <>
              <ul className="book-list">
                {upNextVisible.map((item) => (
                  <UpNextRow
                    key={`${item.kind}-${item.book.id}`}
                    item={item}
                    isAdmin={isAdmin}
                    onEdit={openEdit}
                    onDelete={handleDeleteBook}
                    onAddToShelf={handleAddUpcomingToShelf}
                    onDeleteUpcoming={handleDeleteUpcoming}
                  />
                ))}
              </ul>
              {!q && upNext.length > UP_NEXT_PREVIEW && (
                <div style={{ textAlign: "center", marginTop: "1.25rem" }}>
                  <button className="btn-ghost" onClick={() => setShowAllUpNext((s) => !s)}>
                    {showAllUpNext ? "Show less" : `Show all ${upNext.length}`}
                  </button>
                </div>
              )}
            </>
          ) : (
            <EmptyRow>Nothing queued{q ? " matches your search" : ""}.</EmptyRow>
          )}
        </section>
      </main>

      <SiteFooter onAdminClick={() => setIsAdminModalOpen(true)} />

      {/* Mounted fresh each time it opens, so the form starts from the right book */}
      <BookModal
        key={isModalOpen ? (bookToEdit?.id || bookToEdit?.fromUpcomingId || "new") : "closed"}
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setBookToEdit(null); }}
        onSave={handleSaveBook}
        bookToEdit={bookToEdit}
        knownGenres={knownGenres}
      />

      <AdminModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        onAuthenticate={handleAdminAuthenticate}
        isAdmin={isAdmin}
        onLogout={handleAdminLogout}
      />
    </>
  );
}
