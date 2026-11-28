# 📚 My Reading List

A **personal reading list portfolio**: Sojib's Virtual Library, showing my reading across data science, technology, philosophy, and Bangla and English fiction.

---

## ✨ Features

- 🎨 **Brand palette**: Midnight Black `#08090B`, Pure White `#F5F3EF`, Vibrant Golden Yellow `#FFC900`, with light and dark themes
- 📖 **Book collection**: browse, filter, and search by genre and status
- 🔐 **Admin mode**: server-checked login (httpOnly session cookie). Only the admin can add, edit, or delete
- ☁️ **Shared storage**: admin changes are saved on the server, so every visitor sees them
- 📊 **Analytics dashboard**: genre distribution, reading timeline, rating distribution (Recharts)
- 🔍 **Detail view**: quotes, key takeaways, and reviews for each book
- 🗂 **Upcoming queue**: books to read next, one click to move a book onto the shelf
- 📈 **Visitor analytics**: optional Umami integration

---

## 🛠 Tech Stack

| Layer     | Technology |
|-----------|------------|
| Framework | [Next.js 16](https://nextjs.org) (App Router + Route Handlers) |
| Styling   | [Tailwind CSS v4](https://tailwindcss.com) + CSS variables |
| Icons     | [Lucide React](https://lucide.dev) |
| Charts    | [Recharts](https://recharts.org) |
| Storage   | Upstash Redis (production), `data/library.json` (local dev) |
| Analytics | [Umami](https://umami.is) (optional) |
| Font      | [Outfit](https://fonts.google.com/specimen/Outfit) |

---

## 🚀 Getting Started

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

| Variable | Required | Notes |
|---|---|---|
| `ADMIN_USERNAME` | yes | Server-only. Never prefix with `NEXT_PUBLIC_`. |
| `ADMIN_PASSWORD` | yes | Server-only. **Wrap it in quotes** if it contains `#` (for example `ADMIN_PASSWORD='abc#123'`), because an unquoted `#` starts a comment in `.env` files. |
| `ADMIN_SESSION_SECRET` | yes | At least 16 random characters. Signs the admin session cookie. |
| `KV_REST_API_URL` / `KV_REST_API_TOKEN` | on Vercel | Upstash Redis REST credentials. `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` also work. |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | no | Turns on Umami visitor analytics. |

Without Redis, local dev saves edits to `data/library.json` (git-ignored). On Vercel the filesystem is read-only, so you need Redis there to save edits.

### Deploying to Vercel

1. Import the project into Vercel.
2. **Storage → Marketplace → Upstash Redis** → create a free database and connect it to the project. This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
3. Add `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, and (optionally) `NEXT_PUBLIC_UMAMI_WEBSITE_ID` under **Settings → Environment Variables**.
4. Redeploy.

Until you save something as admin, visitors see the defaults from `data/defaultBooks.js` and `data/upcomingBooks.js`. **Reset** (admin only) restores those defaults.

### Visitor analytics (daily / weekly / monthly / yearly)

Set `NEXT_PUBLIC_UMAMI_WEBSITE_ID`, redeploy, then open your website on [cloud.umami.is](https://cloud.umami.is). There you can see visitors, page views, countries, and devices, and filter by Today, Last 7 days, This month, or This year.

---

## 📁 Project Structure

```
my-reading-list/
├── app/
│   ├── api/
│   │   ├── admin/route.js     # login (POST), session check (GET), logout (DELETE)
│   │   └── library/route.js   # read (GET), save (PUT, admin), reset (DELETE, admin)
│   ├── layout.js              # metadata, theme bootstrap, Umami
│   ├── page.js                # main page
│   └── globals.css            # brand palette and theme tokens
├── components/                # BookCard, BookModal, BookDetailsModal, AdminModal, AnalyticsDashboard, ThemeProvider
├── lib/
│   ├── auth.js                # HMAC-signed session cookie, credential check
│   ├── store.js               # Redis / local-file storage
│   ├── validate.js            # sanitises library data before saving
│   └── books.js               # shared helpers
└── data/
    ├── defaultBooks.js        # seed shelf
    └── upcomingBooks.js       # seed upcoming queue
```

---

## 📌 Roadmap

- [x] Theme with brand palette (light and dark)
- [x] Book grid with filters and search
- [x] Add / edit / delete modal
- [x] Analytics dashboard (Recharts)
- [x] Server-side admin auth + shared storage
- [ ] Export / print reading list

---

Built by **Sojib Roy** with Next.js and Tailwind CSS v4.
