const STATUSES = new Set(["completed", "reading", "to-read"]);
const VERDICTS = new Set(["must-read", "recommended", "optional"]);
const MONTHS = new Set([
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]);
// Only Tailwind gradient classes of this shape are allowed into className.
const GRADIENT_RE = /^from-[a-z]+-\d{2,3} to-[a-z]+-\d{2,3}$/;

function str(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function cleanId(value) {
  const id = str(value, 64);
  return /^[\w-]+$/.test(id) ? id : null;
}

function cleanGradient(value) {
  const g = str(value, 64);
  return GRADIENT_RE.test(g) ? g : "from-neutral-800 to-neutral-900";
}

export function cleanBook(input) {
  if (!input || typeof input !== "object") return null;
  const id = cleanId(input.id);
  const title = str(input.title, 200);
  const author = str(input.author, 200);
  if (!id || !title || !author) return null;
  const rating = Math.round(Number(input.rating));
  const year = Math.round(Number(input.startYear));
  return {
    id,
    title,
    author,
    genre: str(input.genre, 60) || "Other",
    status: STATUSES.has(input.status) ? input.status : "to-read",
    rating: rating >= 1 && rating <= 5 ? rating : 3,
    startYear: year >= 1900 && year <= 2100 ? year : new Date().getFullYear(),
    startMonth: MONTHS.has(input.startMonth) ? input.startMonth : "January",
    review: str(input.review, 5000),
    takeaway: str(input.takeaway, 2000),
    quote: str(input.quote, 1000),
    notes: str(input.notes, 8000),
    // "" means "derive from rating" (see lib/books.js getVerdict)
    verdict: VERDICTS.has(input.verdict) ? input.verdict : "",
    coverGradient: cleanGradient(input.coverGradient),
  };
}

export function cleanUpcoming(input) {
  if (!input || typeof input !== "object") return null;
  const id = cleanId(input.id);
  const title = str(input.title, 200);
  const author = str(input.author, 200);
  if (!id || !title || !author) return null;
  return {
    id,
    title,
    author,
    genre: str(input.genre, 60) || "Other",
    status: "upcoming",
    coverGradient: cleanGradient(input.coverGradient),
  };
}

export function cleanLibrary(input) {
  if (!input || !Array.isArray(input.books) || !Array.isArray(input.upcoming)) return null;
  if (input.books.length > 2000 || input.upcoming.length > 2000) return null;
  const books = input.books.map(cleanBook);
  const upcoming = input.upcoming.map(cleanUpcoming);
  if (books.includes(null) || upcoming.includes(null)) return null;
  return { books, upcoming };
}
