# KrishiHaat

**KrishiHaat** is a farm-to-home harvest pre-order marketplace built for Bangladesh. Verified farmer groups (**Operators**) list upcoming seasonal harvest batches by crop, district, harvest date, and kg quantity. Households (**Buyers**) browse open batches, pre-order in kg, and pay online in BDT (৳). Platform administrators (**Admin**) manage active crops, verify farmer groups, and monitor marketplace transactions and category revenue.

## Live URL

- **Live App:** `<LIVE_URL>`
- **API Base URL (env):** `NEXT_PUBLIC_API_URL=<API_BASE_URL>`

## Demo Credentials (Placeholders)

| Role | Email | Password |
| --- | --- | --- |
| Buyer (`user`) | `<USER_EMAIL>` | `<USER_PASSWORD>` |
| Operator (`operator`) | `<OPERATOR_EMAIL>` | `<OPERATOR_PASSWORD>` |
| Admin (`admin`) | `<ADMIN_EMAIL>` | `<ADMIN_PASSWORD>` |

> In development, a floating **Switch role** widget is also available in the bottom-right corner to preview Buyer, Verified Operator, Unverified Operator, Admin, and Guest views.

## Core Features

- **Public Marketplace**
  - Animated Home page with hero, open harvest batches, 4-step workflow, seasonal crops, value propositions, and farmer CTA.
  - `/batches` catalog with URL-synced search, crop category filter, 64-district filter, sorting (`harvest-asc`, `price-asc`, `price-desc`), pagination (9 per page), and empty state.
  - `/batches/[id]` detail page with availability progress bar, operator verification badge, role-aware pre-order button states, and custom 404 handling.
  - `/about` page with supply-chain comparison, workflows, stats, and interactive FAQ.
- **Pre-Order & Mock Payment Gateway**
  - Pre-order modal with read-only buyer identity, 64-district selector, quantity validation, and live BDT total calculation (enforced server-side inside `orderService`).
  - `/payment/gateway` mock checkout with **Pay**, **Fail**, and **Cancel** outcomes, plus `/payment/success` (including sold-out `refund_pending` variant), `/payment/fail`, and `/payment/cancel`.
- **Role-Based Dashboards (`/dashboard/*`)**
  - **Buyer (`/dashboard/user`)**: overview stats, recent orders, status-filtered **My Orders**, and **Payment History**.
  - **Operator (`/dashboard/operator`)**: verification status banner, overview metrics, **Add Batch** (blocked until verified), **My Batches** (edit, delete, dispatch, deliver, cancel with refund warning), and per-batch **Batch Orders**.
  - **Admin (`/dashboard/admin`)**: overview stats, Recharts revenue-by-crop-category bar chart, **Manage Crops** CRUD with dependency-safe delete & activate/deactivate, **Manage Users** with verify/unverify, read-only **All Batches**, and **Transactions** audit with total valid revenue.
  - **Shared Profile (`/dashboard/profile`)**: live session updates synced immediately to both the Navbar and Dashboard Top Bar.

## AI Features

- **AI Harvest Assistant (`/ai-assistant`)**: interactive chat interface with loading dots, error/retry handling, and live recommendations of open harvest batch cards (`aiService.askAssistant`).
- **Operator Listing Helpers (`/dashboard/operator/add-batch`)**: **AI Write Description** (`aiService.generateBatchDescription`) and **Suggest Price** (`aiService.suggestBatchPrice`) for seasonal batches.
- **Batch Storage & Recipe Tips (`/batches/[id]`)**: crop-specific storage guidance and recipe ideas (`aiService.getBatchTipsAndRecipe`).

## Tech Stack & Packages

- **Framework:** `next` (App Router), `react`, `react-dom`, `typescript`
- **Styling & UI:** `tailwindcss`, `@tailwindcss/turbopack`, `shadcn`, `@base-ui/react`, `class-variance-authority`, `cn`, `tw-animate-css`
- **Icons & Motion:** `lucide-react`, `motion`
- **Notifications & Charts:** `sonner`, `recharts`

## Getting Started

```bash
cd client
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
