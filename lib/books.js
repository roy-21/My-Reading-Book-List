// Shared helpers used by both server and client code.

export const VERDICTS = {
  "must-read":   { label: "Must Read",   blurb: "Yes. Read this one." },
  "recommended": { label: "Recommended", blurb: "Worth your time if the topic interests you." },
  "optional":    { label: "Optional",    blurb: "Skip it unless you're curious about the subject." },
};
export const VERDICT_ORDER = ["must-read", "recommended", "optional"];

export const STATUS_LABELS = {
  completed: "Finished",
  reading: "Reading",
  "to-read": "Up Next",
};

// Uses the explicit verdict when set, otherwise derives one from the rating.
export function getVerdict(book) {
  if (VERDICTS[book.verdict]) return book.verdict;
  if (book.rating >= 5) return "must-read";
  if (book.rating >= 4) return "recommended";
  return "optional";
}

// Only books that have been read (or are being read) carry a real rating,
// so "to-read" books are left out of the average.
export function averageRating(books) {
  const rated = books.filter((b) => b.status !== "to-read");
  if (rated.length === 0) return "0.0";
  return (rated.reduce((acc, b) => acc + b.rating, 0) / rated.length).toFixed(1);
}

// Splits the free-text notes field into bullet points (one per line).
export function notesToList(notes) {
  return (notes || "")
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*[-•*]\s*/, "").trim())
    .filter(Boolean);
}
