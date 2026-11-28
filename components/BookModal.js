"use client";
import { useState } from "react";
import { X, Star, Plus, Pencil } from "lucide-react";
import { VERDICTS, VERDICT_ORDER } from "@/lib/books";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const GENRES = [
  "Technology", "Self-Growth", "Psychology", "Philosophy",
  "Fiction", "Poetry", "Science", "History", "Biography", "Business", "Other",
];

const optionStyle = { background: "var(--bg-input-option)", color: "var(--text-main)" };

function initialForm(book) {
  return {
    title: book?.title || "",
    author: book?.author || "",
    genre: book?.genre || "Technology",
    status: book?.status || "completed",
    rating: book?.rating || 5,
    verdict: book?.verdict || "",
    startYear: book?.startYear || new Date().getFullYear(),
    startMonth: book?.startMonth || MONTHS[new Date().getMonth()],
    review: book?.review || "",
    takeaway: book?.takeaway || "",
    notes: book?.notes || "",
    quote: book?.quote || "",
    coverGradient: book?.coverGradient || "from-neutral-800 to-neutral-900",
  };
}

export default function BookModal({ isOpen, onClose, onSave, bookToEdit, knownGenres = [] }) {
  // The parent remounts this modal (via `key`) each time it opens, so the
  // form is initialised once from `bookToEdit` without an effect.
  const [form, setForm] = useState(() => initialForm(bookToEdit));
  // Only an existing book (with an id) is being edited. Books pre-filled
  // from the queue have no id and are saved as new books.
  const isEdit = Boolean(bookToEdit?.id);
  const genreOptions = [...new Set([...GENRES, ...knownGenres, form.genre].filter(Boolean))];

  if (!isOpen) return null;

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const canSave = form.title.trim() && form.author.trim();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canSave) return;
    onSave({
      id: isEdit ? bookToEdit.id : Date.now().toString(),
      ...form,
      rating: Number(form.rating),
      startYear: Number(form.startYear),
    });
    onClose();
  };

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 60,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: "rgba(8, 9, 11, 0.6)", backdropFilter: "blur(6px)",
        padding: "1rem",
      }}
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="animate-slide-up"
        style={{
          width: "100%", maxWidth: 620, maxHeight: "92vh",
          background: "var(--bg-page)", border: "1px solid var(--border-color)",
          borderRadius: "1rem", boxShadow: "var(--shadow-lg)",
          display: "flex", flexDirection: "column", overflow: "hidden",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1.1rem 1.5rem", borderBottom: "1px solid var(--border-color)" }}>
          <h2 className="font-display" style={{ fontSize: "1.25rem", fontWeight: 600, color: "var(--text-highlight)", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            {isEdit ? <Pencil size={16} /> : <Plus size={18} />}
            {isEdit ? "Edit book" : "Add a book"}
          </h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>

        {/* Fields */}
        <div style={{ flex: 1, overflowY: "auto", padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1.1rem" }}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="field-label">Title *</label>
              <input className="input-dark" required value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="e.g. Deep Work" />
            </div>
            <div>
              <label className="field-label">Author *</label>
              <input className="input-dark" required value={form.author} onChange={(e) => update("author", e.target.value)} placeholder="e.g. Cal Newport" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="field-label">Status</label>
              <select className="input-dark" value={form.status} onChange={(e) => update("status", e.target.value)}>
                <option value="completed" style={optionStyle}>Finished</option>
                <option value="reading" style={optionStyle}>Reading now</option>
                <option value="to-read" style={optionStyle}>Up next</option>
              </select>
            </div>
            <div>
              <label className="field-label">Verdict</label>
              <select className="input-dark" value={form.verdict} onChange={(e) => update("verdict", e.target.value)}>
                <option value="" style={optionStyle}>Auto (from rating)</option>
                {VERDICT_ORDER.map((v) => <option key={v} value={v} style={optionStyle}>{VERDICTS[v].label}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="field-label">Genre</label>
              <select className="input-dark" value={form.genre} onChange={(e) => update("genre", e.target.value)}>
                {genreOptions.map((g) => <option key={g} value={g} style={optionStyle}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">Year</label>
              <input type="number" className="input-dark" value={form.startYear} onChange={(e) => update("startYear", e.target.value)} />
            </div>
            <div>
              <label className="field-label">Month</label>
              <select className="input-dark" value={form.startMonth} onChange={(e) => update("startMonth", e.target.value)}>
                {MONTHS.map((m) => <option key={m} value={m} style={optionStyle}>{m}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="field-label">Rating</label>
            <div style={{ display: "flex", gap: 4 }}>
              {[1, 2, 3, 4, 5].map((s) => (
                <button key={s} type="button" onClick={() => update("rating", s)} aria-label={`${s} stars`}
                  style={{ background: "none", border: "none", cursor: "pointer", padding: 2 }}>
                  <Star size={22} className={s <= form.rating ? "star-filled" : "star-empty"} fill="currentColor" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="field-label">Should you read it? (my honest opinion)</label>
            <textarea className="input-dark" rows={3} style={{ resize: "vertical" }} value={form.review} onChange={(e) => update("review", e.target.value)} placeholder="Who is this book for, and is it worth the time?" />
          </div>

          <div>
            <label className="field-label">Key takeaway</label>
            <textarea className="input-dark" rows={2} style={{ resize: "vertical" }} value={form.takeaway} onChange={(e) => update("takeaway", e.target.value)} placeholder="The one idea that stuck with you" />
          </div>

          <div>
            <label className="field-label">Key notes (one per line)</label>
            <textarea className="input-dark" rows={5} style={{ resize: "vertical" }} value={form.notes} onChange={(e) => update("notes", e.target.value)} placeholder={"Systems beat goals\nMake good habits obvious and easy\n..."} />
          </div>

          <div>
            <label className="field-label">Favourite quote</label>
            <textarea className="input-dark" rows={2} style={{ resize: "vertical" }} value={form.quote} onChange={(e) => update("quote", e.target.value)} />
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.6rem", padding: "1rem 1.5rem", borderTop: "1px solid var(--border-color)" }}>
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={!canSave}>{isEdit ? "Save changes" : "Add book"}</button>
        </div>
      </form>
    </div>
  );
}
