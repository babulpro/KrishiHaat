# 🌾 KrishiHaat — Frontend

> **Farm-to-home harvest pre-orders, straight from verified farmer groups.**

KrishiHaat is a marketplace where **buyers** reserve fresh harvest batches before they are collected, **verified farm operators** publish and manage those batches, and **admins** keep the marketplace trustworthy by verifying operators, curating crops, and monitoring payments.

This repository contains the **frontend only** — a modern, fully responsive Next.js application that talks to a separate backend API.

| | |
|---|---|
| 🌐 **Live app** | https://krishi-haat-phi.vercel.app |
| ⚙️ **Live backend API** | https://krishi-server.vercel.app |
| 🧩 **Framework** | Next.js 16 (App Router) · React 19 · TypeScript |
| 🎨 **Styling** | Tailwind CSS v4 |
| 📱 **Responsive** | Fully tested from 320px phones up to desktop |

---

## 📚 Table of Contents

1. [What is KrishiHaat?](#-what-is-krishihaat)
2. [Who uses it?](#-who-uses-it)
3. [Feature highlights](#-feature-highlights)
4. [Tech stack](#-tech-stack)
5. [Getting started](#-getting-started)
6. [Environment variables](#-environment-variables)
7. [How the app works](#-how-the-app-works)
8. [Page map](#-page-map)
9. [Project structure](#-project-structure)
10. [Key flows](#-key-flows)
11. [Design & UX](#-design--ux)
12. [Scripts](#-scripts)
13. [Deployment](#-deployment)
14. [Troubleshooting](#-troubleshooting)
15. [Further documentation](#-further-documentation)

---

## 🌱 What is KrishiHaat?

In many farming communities, growers struggle to find buyers before harvest, while buyers want fresh, traceable produce without middlemen. KrishiHaat fixes that with a simple pre-order model:

1. A **verified farm operator** posts an upcoming harvest batch (crop, quantity, price per kg, minimum order, harvest date, location, and a photo).
2. A **buyer** browses open batches, checks availability, and places a pre-order.
3. The buyer pays securely through **Stripe Checkout**; the backend webhook confirms the payment.
4. After harvest, the operator fulfills the order and updates its status.

Everything in this repository is the **client** that makes that experience fast, clear, and pleasant on any device.

> 💡 This is a **frontend-only** codebase. Business rules, authentication, payments, AI, and email are handled by the backend. No secrets live here — only public `NEXT_PUBLIC_*` values.

---

## 👥 Who uses it?

KrishiHaat has three signed-in roles plus public visitors:

| Role | What they can do |
|---|---|
| **Visitor** | Explore the landing page, browse and filter open batches, view batch details, read about the platform, and sign up or log in. |
| **Buyer** (`user`) | Place pre-orders, pay via Stripe, track orders and payments, update their profile/photo, and chat with the AI harvest assistant. |
| **Operator** (`operator`) | After admin verification: create, edit, and manage harvest batches, monitor orders, and view farm stats. Free plan allows up to 3 active batches at a time; Operator Premium (৳299/month or ৳2,999/year, recurring via Stripe) unlocks unlimited active batches. |
| **Admin** (`admin`) | Change user roles, verify/unverify operators, delete users with all their activity, manage the crop catalog, monitor all batches, review payments, and see revenue analytics. |

All signed-in roles also get access to the **AI harvest assistant** — both as a sticky floating chat widget in the bottom-right corner of every page and as a full-page chat at `/ai`.

---

## ✨ Feature highlights

- 🛒 **Harvest marketplace** — browse open batches with category filters, search, sorting (price, harvest date), and availability indicators.
- 📦 **Batch details & pre-ordering** — rich batch page with image, location, harvest date, live availability percentage, minimum order rules, and a validated order form.
- 💳 **Stripe checkout** — buyers are redirected to Stripe Checkout and returned to polished success / cancel / failure pages that poll the real order status.
- 🔐 **Complete authentication** — email/password registration and login, **Google sign-in**, forgot-password email flow, and reset-password with token validation. Powered by BetterAuth cookie sessions + an app JWT.
- 🛡️ **Role-based dashboards** — protected routes and role guards redirect unauthorized users gracefully.
- 🌾 **Operator workspace** — create batches with browser-to-Cloudinary image uploads, edit open batches, change batch status, delete with confirmation, and inspect per-batch orders, and upgrade to Operator Premium (monthly/yearly recurring Stripe subscription) for unlimited active batches beyond the Free plan's 3-batch limit.
- 🧑‍💼 **Admin console** — overview stats, paid-revenue chart (Recharts), user management (change roles, verify operators, delete users along with their batches, orders, payments, and sessions), crop catalog CRUD, all-batches view, and payment records.
- 🤖 **AI harvest assistant** — sticky bottom-right chat widget on every page (with proactive hints, quick prompts, typing indicator, and conversational memory) plus a full-page chat at `/ai`. Gemini checks real open batches and returns structured suggestion cards with links to matching batches.
- 🎨 **Day / Night / Custom themes** — switch between light and dark mode, or build a custom palette with presets or your own accent and background colors. Saved per browser and applied instantly.
- 📱 **Mobile-first responsiveness** — mobile menus, card layouts replacing cramped tables, bottom-sheet modals, large touch targets, and zero horizontal overflow down to 320px.
- 🎨 **Polished UI** — animated landing sections (Framer Motion), skeleton loaders, empty states, confirmation dialogs, and toast notifications.

---

## 🧰 Tech stack

| Layer | Technology |
|---|---|
| Framework | **Next.js 16.5** (App Router, Turbopack, Cache Components) |
| Language | **TypeScript 5** |
| UI library | **React 19** |
| Styling | **Tailwind CSS v4** (`@tailwindcss/turbopack`) |
| Typography | **Fraunces** (editorial display headings) + **Plus Jakarta Sans** (UI/body), loaded via `next/font/google` |
| Server state | **TanStack Query v5** |
| Forms & validation | **React Hook Form** + **Zod** |
| Animations | **Framer Motion** |
| Charts | **Recharts** |
| Icons | **lucide-react** |
| Notifications | **sonner** |
| Dates | **date-fns** |
| Auth | **BetterAuth** sessions + app JWT |
| Payments | **Stripe Checkout** (server-driven redirect + webhook) |
| Image uploads | **Cloudinary** unsigned browser upload |
| Email | Password reset emails sent by the backend via **Resend** |
| AI | Gemini harvest assistant (server-side key) |

---

## 🚀 Getting started

### Prerequisites

- **Node.js 20+** (Node 24 recommended)
- **npm**
- Access to a running KrishiHaat backend — either the deployed API (`https://krishi-server.vercel.app`) or a local backend (`http://localhost:5000`).

### 1. Clone and install

```bash
git clone https://github.com/babulpro/KrishiHaat.git
cd front-end
npm install
```

### 2. Configure environment

Copy the example file and fill in the values:

```bash
# macOS / Linux
cp .env.example .env.local

# Windows PowerShell
Copy-Item .env.example .env.local
```

```env
NEXT_PUBLIC_API_BASE_URL=https://krishi-server.vercel.app
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your-unsigned-preset
```

> Use `NEXT_PUBLIC_API_BASE_URL=http://localhost:5000` if you are running the backend locally instead.

### 3. Start the dev server

```bash
npm run dev
```

Open **http://localhost:3000** in your browser. 🎉

### 4. Production build (optional check)

```bash
npm run build
npm start
```

---

## 🔑 Environment variables

All variables are **public** (`NEXT_PUBLIC_*`) and are baked into the build at build time — redeploy after changing any of them.

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | ✅ | Base URL of the KrishiHaat backend API, e.g. `https://krishi-server.vercel.app`. |
| `NEXT_PUBLIC_SITE_URL` | ✅ | Public origin of this frontend, used for canonical metadata, e.g. `http://localhost:3000` or `https://krishi-haat-phi.vercel.app`. |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | ✅ (for uploads) | Cloudinary cloud name used for unsigned browser uploads. |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | ✅ (for uploads) | Unsigned Cloudinary upload preset (recommended: folder `krishi-haat/batches`, max 5 MB, formats `jpg, png, webp, avif`). |

**Never** put secrets in this project — the Gemini API key, Stripe secret key, Resend API key, BetterAuth secret, database URL, and Cloudinary API secret live **only on the backend**.

> ⚠️ **CORS / trusted origins:** the backend must allow the frontend origin (production and localhost) in its CORS and BetterAuth trusted-origin settings. For Google sign-in redirects, the backend's `CLIENT_URL` must include the frontend origin.

---

## ⚙️ How the app works

```text
┌────────────────────────────┐        BetterAuth cookie        ┌──────────────────────────┐
│  Next.js frontend (this)   │ ◄─────────────────────────────► │  KrishiHaat backend API  │
│  React + TanStack Query    │                                 │  Express + MongoDB       │
│  App Router (RSC + client) │ ── Bearer JWT + credentials ──► │  BetterAuth · Stripe     │
└──────────┬─────────────────┘                                 │  Cloudinary · Gemini     │
           │                                                   │  Resend (email)          │
           │ unsigned upload                                   └───────────┬──────────────┘
           ▼                                                               │
   ┌───────────────┐                                                       │ webhook
   │  Cloudinary   │ ◄──── batch & profile image URLs ─────────────────────┘
   └───────────────┘                                                       ▼
                                                                     ┌──────────┐
                                                                     │  Stripe  │
                                                                     └──────────┘
```

**In short:**

1. **API calls** go through typed helpers in `src/lib/api.ts` (`apiGet`, `apiPost`, `apiPatch`, `apiDelete`). Every request sends the app JWT as `Authorization: Bearer <token>` and includes cookies (`credentials: "include"`).
2. **Auth** is managed by `AuthProvider` (`src/components/providers/auth-provider.tsx`). On load it restores the BetterAuth session, fetches an app token from `GET /api/auth-token`, caches it, and exposes `user`, `login`, `register`, `logout`, `googleLogin`, and `hasRole`. A global 401 handler clears the session and redirects to login.
3. **Server state** is handled by TanStack Query with centralized query keys in `src/lib/query-keys.ts` and feature hooks in `src/hooks/`.
4. **Forms** use React Hook Form with Zod schemas from `src/lib/validators.ts`; the backend remains the source of truth for validation.
5. **Route protection** is layered:
   - `ProtectedRoute` — requires a signed-in user.
   - `PublicOnlyRoute` — redirects already signed-in users away from login/register.
   - `RoleGuard` — restricts pages to specific roles, redirecting to `/forbidden` when needed.
   - Dashboard layouts enforce role access and render the responsive `DashboardShell`.

---

## 🗺️ Page map

### Public

| Route | Description |
|---|---|
| `/` | Landing page: hero, how it works, seasonal crops, latest open batches, final CTA. |
| `/batches` | Harvest marketplace with search, category filters, sorting, and pagination. |
| `/batches/[id]` | Batch details, availability, operator info, and pre-order form. |
| `/about` | How KrishiHaat works and what it offers. |
| `/ai` | Full-page AI harvest assistant — available to signed-in roles; prompts visitors to log in. Also opens as a sticky bottom-right widget on every page. |
| `/login` | Email/password login, Google sign-in, and "Forgot password?" link. |
| `/register` | Create a buyer or operator account (email/password or Google). |
| `/forgot-password` | Request a password reset email. |
| `/reset-password?token=...` | Set a new password from the emailed secure link. |
| `/payment/success` | Stripe return page; checks the real order status. |
| `/payment/cancel` | Shown when a buyer abandons Stripe Checkout. |
| `/payment/fail` | Shown when payment fails. |
| `/forbidden` | Friendly 403 page for unauthorized role access. |
| `*` (404) | Custom not-found page with navigation back to the marketplace. |

### Buyer (`user`)

| Route | Description |
|---|---|
| `/dashboard` | Redirects to the home dashboard for the signed-in role. |
| `/dashboard/user` | Buyer overview: recent orders, payments, and quick actions. |
| `/dashboard/user/orders` | All pre-orders with statuses (pending → confirmed → dispatched → delivered). |
| `/dashboard/user/payments` | Stripe payment records and payment status. |
| `/dashboard/profile` | Contact/delivery details and Cloudinary profile photo upload. |

### Operator (`operator`)

| Route | Description |
|---|---|
| `/dashboard/operator` | Farm overview: batch stats and open batches with quick links. |
| `/dashboard/operator/batches` | Manage batches: status changes and delete (with confirmation). |
| `/dashboard/operator/batches/new` | Create a batch, including image upload. |
| `/dashboard/operator/batches/[id]/edit` | Edit an open batch and optionally replace its image. |
| `/dashboard/operator/batches/[id]/orders` | Orders for a batch with buyer and quantity details. |

> Operators must be **verified by an admin** before they can create or manage batches.

### Admin (`admin`)

| Route | Description |
|---|---|
| `/dashboard/admin` | Platform overview stats and paid-revenue chart. |
| `/dashboard/admin/users` | View users and verify/unverify operators. |
| `/dashboard/admin/crops` | Crop catalog CRUD (soft delete). |
| `/dashboard/admin/batches` | All batches, grouped/filterable by status. |
| `/dashboard/admin/payments` | All payment records and paid revenue summary. |

---

## 📁 Project structure

```text
front-end/
├─ src/
│  ├─ app/                          # Next.js App Router
│  │  ├─ layout.tsx                 # Root layout, metadata, fonts, providers
│  │  ├─ globals.css                # Tailwind v4 theme, global responsive rules
│  │  ├─ icon.svg / icon.png / apple-icon.png / favicon.ico
│  │  ├─ (public)/                  # Public site + auth + payment pages
│  │  │  ├─ page.tsx                # Home
│  │  │  ├─ batches/…               # Listing, details, loading skeletons
│  │  │  ├─ ai/ about/ login/ register/ forgot-password/ reset-password/
│  │  │  ├─ payment/{success,cancel,fail}/
│  │  │  └─ forbidden/
│  │  └─ (dashboard)/dashboard/     # Role-protected dashboards
│  │     ├─ admin/…                 # Overview, users, crops, batches, payments
│  │     ├─ operator/…              # Overview, batches, new, edit, orders
│  │     ├─ user/…                  # Overview, orders, payments
│  │     └─ profile/                # Shared profile page
│  ├─ components/
│  │  ├─ ai/                     # Sticky AI assistant widget + shared chat UI
│  │  ├─ auth/                      # Forms, route guards, auth shells
│  │  ├─ batches/                   # Batch card, details, browser/filters
│  │  ├─ crops/                     # Crop icon/visual picker
│  │  ├─ dashboard/                 # Dashboard shell, sidebar, revenue chart
│  │  ├─ home/                      # Landing page sections + reveal animation
│  │  ├─ layout/                    # Navbar, footer, brand logo, AI link
│  │  ├─ payment/                   # Payment result & success status components
│  │  ├─ providers/                 # Auth, Query, Toast, App providers
│  │  ├─ ui/                        # Buttons, inputs, modal, cards, badges…
│  │  └─ uploads/                   # Cloudinary image upload field
│  ├─ hooks/                        # TanStack Query hooks per feature
│  ├─ lib/
│  │  ├─ api.ts                     # Fetch client, auth header, error handling
│  │  ├─ auth.ts                    # Session restore, login/register/logout
│  │  ├─ cloudinary.ts              # Unsigned browser upload helper
│  │  ├─ env.ts                     # Typed public env access
│  │  ├─ query-keys.ts              # Centralized React Query keys
│  │  ├─ types.ts                   # Shared TypeScript domain types
│  │  ├─ validators.ts              # Zod form schemas
│  │  ├─ constants.ts / utils.ts / crop-icons.ts
│  ├─ constants/districts.ts        # Bangladesh district list for forms
├─ docs/                            # Requirement analysis & project TODO
├─ public/                          # Static assets
├─ .env.example                     # Public env template
└─ next.config.ts                   # Next.js configuration
```

**Convention tip:** pages in `src/app/**/page.tsx` stay thin — they compose feature components and hooks. Reusable UI primitives live in `src/components/ui`, data fetching in `src/hooks`, and pure helpers in `src/lib`.

---

## 🔄 Key flows

### 🛍️ Buyer pre-order & payment

```text
Browse /batches → open /batches/[id]
      → fill quantity (respecting minOrderKg & availableKg)
      → POST /api/orders
      → receive Stripe checkoutUrl → redirect to Stripe Checkout
      → Stripe redirects back to /payment/success?reference=… (or /cancel, /fail)
      → page polls the order/payment status while the webhook confirms payment
```

### 🔐 Authentication

- **Email/password:** `AuthProvider.login()` → `signIn.email()` (BetterAuth) → app token from `/api/auth-token` → user mapped into context.
- **Google:** `AuthProvider.googleLogin()` → BetterAuth social sign-in → browser redirect to Google → returns to the app and restores the session. Errors are surfaced with toasts.
- **Forgot password:** `/forgot-password` → backend emails a secure link via Resend (30-minute TTL) → `/reset-password?token=…` validates the token and sets the new password, revoking existing sessions.
- **Logout:** clears the backend session, local cache, and query cache, then returns home.

### 🌾 Operator batch management

1. Open **New Batch** and fill crop, title, description, price, quantities, minimum order, harvest date, and location.
2. Upload a photo directly from the browser to Cloudinary; the returned `secure_url` is saved with the batch.
3. Only **open** batches can be edited. Status changes (`open`, `dispatched`, `delivered`, `cancelled`) and deletions require confirmation.
4. View incoming orders per batch from the batch list or the operator overview.

### 🧑‍💼 Admin operations

- Verify or unverify operator accounts so they can publish batches.
- Add, edit, and soft-delete crops in the catalog (with icon/category metadata).
- Review every batch and payment record.
- Track paid revenue in the dashboard chart and payment summary cards.

### 🤖 AI harvest assistant

- Appears as a **sticky bottom-right floating chat widget** on every public and dashboard page (hidden on auth pages and `/ai`), plus a full-page chat at `/ai`.
- **Active chat UX:** a dismissible proactive hint bubble appears once per session, quick-prompt chips adapt to the user's role and hide already-asked prompts, replies show a live typing indicator, suggested batch cards link straight to `/batches/[id]`, and the widget keeps the conversation open while navigating between pages.
- Sends the user's message plus recent conversation turns via `POST /api/ai/harvest-assistant`.
- The backend (Gemini) returns a structured response: a conversational `reply` plus `suggestedBatchIds` validated against **real open batches**.
- The UI renders the reply and interactive suggestion cards linking straight to those batches. Guests see a sign-in prompt, while all signed-in roles (buyer, operator, admin) can chat.

---

## 🎨 Design & UX

- **Brand palette:** forest greens, leaf accents, warm cream surfaces, and golden highlights — reflected in the custom **leaf-roof house favicon** (`src/app/icon.svg`).
- **Mobile responsiveness (verified at 360px and 320px):**
  - Sticky mobile navigation in the dashboard and an animated hamburger menu on the public site.
  - Tables transform into readable card lists below the `md` breakpoint.
  - Modals become bottom sheets on small screens; confirmation dialogs stack their buttons.
  - 16px minimum font size on mobile inputs to prevent iOS zoom; generous ~44px touch targets.
  - `overflow-x: clip` and `min-width` safeguards prevent sideways scrolling.
- **Accessibility & feedback:** semantic buttons/links, focus styling, skeleton loaders, empty states, inline form errors, and toast notifications via `sonner`.
- **Animations:** subtle, reduced-motion-aware reveals and hover effects powered by Framer Motion.
- **Consistency:** shared UI primitives (`button`, `input`, `select`, `textarea`, `field`, `modal`, `confirm-dialog`, `card`, `badge`, `feedback`) keep spacing, radius, colors, and states uniform across every page.

---

## 📜 Scripts

Run these from the project root:

| Command | What it does |
|---|---|
| `npm run dev` | Start the Next.js development server with hot reload at `http://localhost:3000`. |
| `npm run build` | Create an optimized production build. |
| `npm start` | Serve the production build. |
| `npm run lint` | Run ESLint across the project. |

Before opening a pull request, make sure all three pass:

```bash
npm run lint
npm run build
```

---

## ☁️ Deployment

The app is deployed on **Vercel** and automatically redeploys when `main` is pushed to GitHub.

**Manual checklist for a new environment:**

1. Import the repository into Vercel (framework auto-detected as Next.js).
2. Add environment variables for **Production**, **Preview**, and **Development**:
   - `NEXT_PUBLIC_API_BASE_URL`
   - `NEXT_PUBLIC_SITE_URL` (use the deployed origin)
   - `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
   - `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`
3. Deploy, then confirm on the backend that:
   - CORS allows the new frontend origin.
   - BetterAuth trusted origins and `CLIENT_URL` include the new origin (required for Google sign-in).
4. Since `NEXT_PUBLIC_*` values are embedded at build time, **redeploy after changing any of them**.

---

## 🩺 Troubleshooting

| Symptom | Likely cause & fix |
|---|---|
| API requests fail with CORS / network errors | Backend `CLIENT_URL` / CORS does not include your frontend origin, or `NEXT_PUBLIC_API_BASE_URL` is wrong. Fix the backend origin list and restart/redeploy. |
| Google sign-in returns an auth error | The device/browser clock or stale BetterAuth account may be involved; also confirm the backend `CLIENT_URL` includes the current origin and Google OAuth redirect URI is configured. Try again in a fresh tab, and check backend logs. |
| Images won't upload | Cloudinary env vars are missing/incorrect, or the upload preset is not **unsigned**. Redeploy after changing the env values because Next bakes public env at build time. |
| Password reset email not received | The backend uses Resend. With a test sender, mail only delivers to the verified account owner; a verified domain and updated `EMAIL_FROM` are needed for all users. Check spam as well. |
| Stuck on "Loading…" / redirect loop after login | The session restored but `/api/auth-token` failed. Check the backend is reachable and cookies are allowed for the API origin. |
| Favicon still looks old | Browsers cache favicons aggressively — hard refresh (`Ctrl+F5`) or reopen the tab. |
| Icons or manifest missing after deploy | Confirm you're on the latest deployment and that `/favicon.ico`, `/icon.svg`, and `/apple-icon.png` return 200. |

---

## 📖 Further documentation

- **Backend API contract:** `FRONTEND_API_DOC.md` in the backend repository — the single source of truth for endpoints and payloads.
- **Backend repo:** https://github.com/babulpro/KrishiServer
- `docs/REQUIREMENT_ANALYSIS.md` — product requirements and scope.
- `docs/TODO.md` — implemented milestones and working rules.

---

<p align="center">
  <strong>KrishiHaat</strong> — from the farm, to your home, the honest way. 🌿
</p>
