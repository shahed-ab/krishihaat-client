# KrishiHaat

**KrishiHaat** is a farm-to-home harvest pre-order platform connecting Bangladeshi buyers directly with verified farmer group operators. Buyers browse upcoming seasonal harvests, pre-order in advance, pay securely with Stripe Checkout, download PDF invoices, and get Gemini-powered crop advice.

## Live URLs
- **Client (Next.js)**: `https://<your-client-domain>.vercel.app` *(replace after Vercel deploy)*
- **Server API (Express)**: `https://<your-server-domain>.vercel.app` *(replace after Vercel deploy)*

## Demo Accounts
| Role | Email | Password |
| --- | --- | --- |
| Buyer (`user`) | `user@krishihaat.com` | `User@123` |
| Operator (verified) | `operator@krishihaat.com` | `Operator@123` |
| Admin (`admin`) | `admin@krishihaat.com` | `Admin@123` |

*(Other seeded accounts use password `Demo@123`.)*

## Stripe Test Card (Sandbox)
| Field | Value |
| --- | --- |
| Card number | `4242 4242 4242 4242` |
| Expiry | Any future date (e.g. `12/34`) |
| CVC | Any 3 digits (e.g. `424`) |
| ZIP / Name | Any value |

## Key Features
- **Public Marketplace**: Home showcase, searchable/filterable/sortable harvest batch catalog (category, district, stock, pagination), batch detail pages, and About page.
- **Authentication & Role Protection**: BetterAuth with MongoDB adapter, email/password + Google OAuth, JWT plugin (`JWKS` verified by Express), persistent sessions across reloads, redirect-back guards, and role-specific dashboards (`user`, `operator`, `admin`).
- **Pre-Orders & Stripe Checkout**: Server-validated order totals in BDT, Stripe Checkout payment flow, atomic stock decrements, idempotent callbacks (`success`, `fail`, `cancel`), and `refund_pending` protection for race sell-outs.
- **Invoice PDF Download**: Client-side branded PDF invoice generation (`jspdf`) available right after checkout (`/payment/success`) and inside **My Orders** (`/dashboard/user/orders`).
- **Role Dashboards**:
  - **Buyer**: Overview metrics, order history with status filters, payment records, PDF invoices, and live profile editing.
  - **Operator**: Batch CRUD, status lifecycle transitions (`open → dispatched → delivered` / `cancelled`) with order cascades, per-batch order summaries, revenue stats, and AI batch drafting tools.
  - **Admin**: Aggregated platform metrics, revenue-by-category chart (`recharts`), operator verification toggle, crop catalog management, batch oversight, and transaction ledger.

## AI Feature (Gemini)
Powered server-side by Google Gemini (`@google/genai`) with automatic fallback across multiple Flash models and strict KrishiHaat domain grounding:
- **Harvest Assistant Chat (`/ai-assistant`)**: Answers questions on crops, seasons, storage, recipes, and BDT pricing while recommending only real in-stock open batches from MongoDB.
- **Storage Tips & Recipe (`/batches/[id]`)**: Generates crop-specific storage advice and a simple Bangladeshi home recipe for signed-in buyers.
- **Operator Drafting Tools**: AI-assisted batch descriptions and fair BDT price range suggestions based on crop, season, and current open batches.

## Environment Variables
Copy `.env.local.example` to `.env.local` and fill in values (never commit `.env.local`):

| Variable | Description |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string (same DB as Express server) |
| `DB_NAME` | Database name |
| `BETTER_AUTH_SECRET` | Random secret string for BetterAuth sessions |
| `BETTER_AUTH_URL` | Client base URL (e.g. `http://localhost:3000` or Vercel domain) |
| `BETTER_AUTH_TRUSTED_ORIGINS` | Comma-separated allowed origins for BetterAuth |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret |
| `NEXT_PUBLIC_API_URL` | Express API base URL (e.g. `http://localhost:5000` or Vercel domain) |

## Scripts
```bash
npm install
npm run dev    # Run local Next.js dev server
npm run build  # Build for production
npm run start  # Start production build
```

## Packages Used
- `next` (`16.5.3`)
- `react` / `react-dom` (`19.3.1`)
- `better-auth` (`^1.7.30`)
- `mongodb` (`^7.10.1`)
- `jspdf` (`^4.2.1`)
- `recharts` (`^3.11.3`)
- `lucide-react` (`^1.94.0`)
- `motion` (`^15.0.3`)
- `sonner` (`^2.0.8`)
- `@base-ui/react`, `shadcn`, `class-variance-authority`, `cn`, `tw-animate-css`
- Dev: `tailwindcss` (`4.3.3`), `typescript` (`^5`), `eslint` (`^10`)
