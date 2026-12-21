<div align="center">

# KrishiHaat

**Farm-to-Home Harvest Pre-Order Marketplace for Bangladesh**

Skip 3–4 layers of middlemen. Verified Bangladeshi farmer cooperatives list upcoming seasonal harvests ahead of picking day, urban buyers reserve fresh produce by the kg at fair farm-gate prices, pay securely via **Stripe Checkout**, track deliveries end-to-end, download branded **PDF invoices**, and get **Gemini AI** crop guidance.

<p>
  <a href="https://krishihaat-client-omega.vercel.app"><img src="https://img.shields.io/badge/Live%20App-Vercel-1F5C3A?style=for-the-badge&logo=vercel&logoColor=white" alt="Live App" /></a>
  <a href="https://krishihaat-server-murex.vercel.app"><img src="https://img.shields.io/badge/Live%20API-Express-1E2A24?style=for-the-badge&logo=express&logoColor=white" alt="Live API" /></a>
  <a href="https://github.com/shahed-ab/krishihaat-server"><img src="https://img.shields.io/badge/Backend%20Repo-GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="Backend Repo" /></a>
</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Stripe-Checkout-635BFF?style=flat-square&logo=stripe&logoColor=white" alt="Stripe" />
  <img src="https://img.shields.io/badge/Google%20Gemini-AI-4285F4?style=flat-square&logo=google&logoColor=white" alt="Google Gemini" />
</p>

**[Live Demo](https://krishihaat-client-omega.vercel.app)** · **[API Health](https://krishihaat-server-murex.vercel.app)** · **[Backend Repository](https://github.com/shahed-ab/krishihaat-server)**

</div>

---

## Why KrishiHaat?

In Bangladesh, seasonal produce like **Himsagar mangoes, Dinajpur lychees, Chinigura aromatic rice, Sundarbans honey, and river fish** typically passes through 3–4 intermediaries before reaching urban households. Growers receive low margins while buyers pay inflated prices with zero traceability.

**KrishiHaat** solves both sides with a pre-order harvest workflow:
- **Verified farmer groups (Operators)** publish upcoming harvest batches with district, harvest date, total kg capacity, minimum order weight, and flat delivery charge.
- **City buyers (Users)** lock in fresh produce *before* harvest day, pay upfront in BDT through **Stripe Checkout**, and receive real-time order updates through dispatch and delivery.
- **If a harvest fails** (flood, storm, yield loss), cancelling a batch automatically cascades every confirmed paid order to **`Refund Pending`**.

---

## Live Links & Demo Accounts

| Service | URL |
| --- | --- |
| **Live Web App** | https://krishihaat-client-omega.vercel.app |
| **Live REST API** | https://krishihaat-server-murex.vercel.app |
| **Server Repository** | https://github.com/shahed-ab/krishihaat-server |

### Test Credentials (Ready to Try Live)

| Role | Email | Password | Dashboard |
| --- | --- | --- | --- |
| **Admin** | `admin@krishihaat.com` | `Admin@123` | `/dashboard/admin` |
| **Operator** *(verified)* | `operator@krishihaat.com` | `Operator@123` | `/dashboard/operator` |
| **Buyer (`user`)** | `user@krishihaat.com` | `User@123` | `/dashboard/user` |

> Other seeded accounts use password `Demo@123`. Admin accounts cannot be created via public registration — only via the database/seed script.

### Stripe Sandbox Test Card

| Field | Value |
| --- | --- |
| **Card Number** | `4242 4242 4242 4242` |
| **Expiry** | Any future date (e.g. `12/34`) |
| **CVC** | Any 3 digits (e.g. `424`) |
| **ZIP / Name** | Any value |

---

## Architecture

```mermaid
flowchart LR
  U["Browser (Next.js 16 App Router)"] -->|"Email/Password + Google OAuth"| BA["BetterAuth (/api/auth/*)"]
  BA -->|"Users, Sessions, Accounts, JWKS"| DB[("MongoDB Atlas")]
  U -->|"Bearer JWT + REST"| API["Express 5 Modular API (Vercel)"]
  API -->|"Verify JWT via JWKS (jose)"| BA
  API -->|"Mongoose + Aggregations + Atomic Updates"| DB
  API -->|"Checkout Session & Webhooks"| ST["Stripe Checkout (Test Mode)"]
  API -->|"System-Prompted Flash Models"| AI["Google Gemini (@google/genai)"]
```

---

## Engineering Highlights

- **Zero Overselling Under Concurrency** — Stock is decremented *only* after verified payment using a single atomic conditional MongoDB update (`findOneAndUpdate` with `status: 'open'` and `availableKg: { $gte: quantityKg }`, `$inc: -quantityKg`). If stock runs out during a race condition, the order automatically transitions to `cancelled` + `refund_pending` while preserving the `VALID` payment record for refund processing.
- **Zero-Trust Auth & Role Security** — BetterAuth manages sessions and issues JWTs (with Google OAuth + email/password). The Express API independently verifies every token against the client's JWKS endpoint via `jose`, then checks the user's current `role` and `isVerified` status directly from MongoDB (never trusting role claims from tokens or email values from request bodies/URLs).
- **Idempotent Stripe Checkout + Raw-Body Webhook** — Order totals are computed exclusively on the server and persisted as `pending`/`unpaid` before creating the Stripe session. Both redirect callbacks (`success`, `fail`, `cancel`) and the signature-verified raw-body webhook (`checkout.session.completed`, `checkout.session.expired`, `checkout.session.async_payment_failed`) are fully idempotent.
- **Server-Side Discovery & Pagination** — `/batches` keeps search, crop category, district (all 64 districts of Bangladesh), sort order, and page number synchronized with URL query params, backed by MongoDB queries with regex escaping and `Promise.all` pagination (`9` per page).
- **Real-Time Aggregation Analytics** — Operator and Admin KPIs plus the Admin **Revenue by Crop Category** Recharts visualization are powered directly by MongoDB aggregation pipelines (`$match`, `$lookup`, `$unwind`, `$group`, `$sum`).
- **Grounded Gemini AI Suite** — Four integrated AI workflows powered exclusively server-side through `@google/genai` with strict domain system instructions, real database context (live open batches and active crops), automatic Flash model fallback, and graceful `503` handling.
- **Branded PDF Invoices** — Buyers can download a clean, client-generated PDF invoice (`jspdf`) straight from `/payment/success` or **My Orders**.

---

## Role-Based Features

### Public Marketplace
- **Home (`/`)** — Motion-animated hero with key impact metrics, 6 latest open in-stock batches, 4-step *How KrishiHaat Works*, *Crops in Season*, *Why Buy From Farmers*, and operator CTA.
- **Harvest Batches (`/batches`)** — Responsive 3/2/1 grid with URL-synced search, category filter, 64-district filter, sorting (*Latest*, *Harvest Soonest*, *Price Low→High*, *Price High→Low*), pagination (9/page), *Sold Out* badge states, and friendly empty states.
- **Batch Details (`/batches/[id]`)** — Full batch specs, remaining-kg progress bar, verified operator card, smart pre-order button states (logged out, operator/admin note, sold out, closed, harvest date passed), and buyer AI storage tips & recipe.
- **AI Harvest Assistant (`/ai-assistant`)** — Dedicated conversational assistant with real open-batch card recommendations and retryable error states.
- **About (`/about`)** — Platform mission, stats, and FAQs.

### Buyer Dashboard (`role: user`)
- **Overview (`/dashboard/user`)** — 4 KPI stat cards (*Total Orders*, *Active Orders*, *Total Kg Purchased*, *Total Spent*), recent orders table, and quick browse banner.
- **My Orders (`/dashboard/user/orders`)** — Filterable order history (`All`, `Confirmed`, `Dispatched`, `Delivered`, `Cancelled`, `Failed`) with color-coded order & payment badges and one-click **PDF Invoice** download for paid orders.
- **Payment History (`/dashboard/user/payments`)** — Full transaction ledger with `VALID` / `FAILED` / `CANCELLED` statuses, card brand/method, transaction IDs, and total paid.

### Operator Dashboard (`role: operator`)
- **Overview (`/dashboard/operator`)** — Verification status banner for pending accounts + aggregated KPIs (*Total Batches*, *Open Batches*, *Total Kg Sold*, *Total Revenue*), recent batches, and latest orders.
- **Add Batch (`/dashboard/operator/add-batch`)** — Blocked until admin verification; validates active crops, future harvest dates, and positive numbers; includes **AI Write Description** and **AI Suggest Price** assistants.
- **My Batches (`/dashboard/operator/my-batches`)** — Edit open batches (with `totalKg >= soldKg` guard), delete batches without confirmed orders, and transition statuses (`open → dispatched → delivered` / `cancelled`) with confirmation modals for Delete, Dispatch, Deliver, and Cancel (warning that paid orders become `Refund Pending`).
- **Batch Orders (`/dashboard/operator/my-batches/[id]`)** — Per-batch summary KPIs and buyer fulfillment table (name, phone, district, address, kg, amount, statuses).

### Admin Dashboard (`role: admin`)
- **Overview Analytics (`/dashboard/admin`)** — Aggregated KPIs, interactive **Recharts** bar chart (*Revenue by Crop Category*), and pending operator quick-verification queue.
- **Manage Crops (`/dashboard/admin/crops`)** — Full CRUD, Activate/Deactivate toggle, and `409` protection preventing deletion of crops referenced by batches.
- **Manage Users (`/dashboard/admin/users`)** — Searchable user directory with role filters and instant operator Verify / Unverify toggles.
- **All Batches (`/dashboard/admin/batches`)** — Read-only marketplace oversight with status filtering.
- **Transactions (`/dashboard/admin/transactions`)** — Full payment ledger with status filtering and total valid revenue summary.

### Shared
- **Profile (`/dashboard/profile`)** — Update name, avatar URL (or preset avatars), phone, district, address, and farm name (for operators). Email and role remain read-only, and updates reflect immediately across the navbar and dashboard top bar without logging out.

---

## AI Features (Google Gemini)

All AI requests run exclusively on the Express backend (`/api/ai/*`) so `GEMINI_API_KEY` is never exposed to the browser:

| Feature | Role | Endpoint | What It Does |
| --- | --- | --- | --- |
| **Harvest Assistant Chat** | Buyer | `POST /api/ai/chat` | Answers produce, season, storage, recipe, and BDT pricing questions while recommending **only real open batches** from MongoDB |
| **Storage Tips & Recipe** | Buyer | `POST /api/ai/tips` | Generates practical storage advice and a simple Bangladeshi home recipe for any harvest batch |
| **Batch Description Writer** | Operator | `POST /api/ai/describe` | Turns crop, district, and harvest details into concise, buyer-ready batch copy |
| **Fair Price Suggestion** | Operator | `POST /api/ai/price` | Suggests a realistic BDT/kg price range grounded in the crop, season, and current open batches |

Includes automatic fallback across models configured in `GEMINI_MODEL`, polite refusal of off-topic prompts, and a friendly `503` message if Gemini is busy or rate-limited.

---

## Route Map

| Access | Routes |
| --- | --- |
| **Public** | `/`, `/batches`, `/batches/[id]`, `/about`, `/ai-assistant`, `/login`, `/register`, `not-found.tsx` |
| **Buyer (`user`)** | `/dashboard/user`, `/dashboard/user/orders`, `/dashboard/user/payments`, `/payment/success`, `/payment/fail`, `/payment/cancel` |
| **Operator (`operator`)** | `/dashboard/operator`, `/dashboard/operator/add-batch`, `/dashboard/operator/my-batches`, `/dashboard/operator/my-batches/[id]` |
| **Admin (`admin`)** | `/dashboard/admin`, `/dashboard/admin/crops`, `/dashboard/admin/users`, `/dashboard/admin/batches`, `/dashboard/admin/transactions` |
| **All Logged-In Roles** | `/dashboard/profile` |

---

## Tech Stack & Packages

| Layer | Technologies |
| --- | --- |
| **Frontend** | `next` (`16.5.3`), `react` / `react-dom` (`19.3.1`), `typescript` (`^5`), `tailwindcss` (`4.3.3`) |
| **UI & Motion** | `@base-ui/react`, `shadcn`, `class-variance-authority`, `cn`, `tw-animate-css`, `lucide-react`, `motion`, `sonner` |
| **Data Viz & PDF** | `recharts` (`^3.11.3`), `jspdf` (`^4.2.1`) |
| **Auth (Client + Server)** | `better-auth` (`^1.7.30`), `mongodb` (`^7.10.1`) |
| **Backend API** | Express `5`, Mongoose `9`, `jose` (JWKS), `cors`, `dotenv`, `stripe`, `@google/genai` |
| **Deployment** | Vercel (Frontend & Serverless Express API), MongoDB Atlas |

---

## Environment Variables

Copy `.env.local.example` to `.env.local` (never commit `.env.local`):

| Variable | Description |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string (shared with the Express server) |
| `DB_NAME` | MongoDB database name |
| `BETTER_AUTH_SECRET` | Strong random secret (32+ chars) for BetterAuth sessions & JWKS encryption |
| `BETTER_AUTH_URL` | Client base URL (no trailing slash) |
| `BETTER_AUTH_TRUSTED_ORIGINS` | Comma-separated allowed origins for BetterAuth |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret |
| `NEXT_PUBLIC_API_URL` | Express API base URL (no trailing slash — set as **Config** on Vercel) |

---

## Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.local.example .env.local
# Fill in your MongoDB, BetterAuth, Google OAuth, and server API URL

# 3. Start development server
npm run dev
```

Other scripts:

```bash
npm run build   # Production build
npm run start   # Start production build
npm run lint    # Run ESLint
```

> Make sure the Express backend ([krishihaat-server](https://github.com/shahed-ab/krishihaat-server)) is running and seeded (`npm run seed`) before testing locally.
