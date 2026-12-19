# KrishiHaat Frontend — Requirement Analysis

## 1. Project Summary

**Project:** KrishiHaat (Farm-to-Home Harvest Pre-Order Platform)  
**Scope of this document:** **Frontend client only** (`F:\ass10\front-end`).  
**Backend status:** Express + TypeScript + MongoDB backend already implemented and deployed; frontend must integrate with the live API contract.

KrishiHaat is a role-based marketplace where verified farmer groups (Operators) publish upcoming harvest batches, city buyers (Users) pre-order by kilogram and pay online, and Admins manage crops, operators, users and platform analytics. The frontend is responsible for presenting this workflow clearly, protecting role-based areas, collecting validated input, and consuming backend APIs without duplicating business rules.

The design goal is a clean, trustworthy, recruiter-friendly Bangladesh-focused harvest marketplace: warm earthy colors, strong typography, consistent spacing, equal-sized cards, responsive layouts, subtle Motion animations, and no generic/template-looking design.

---

## 2. Source of Truth

This analysis is based on:

1. The assignment brief: **ASSIGNMENT 10 · CATEGORY 0008 · KrishiHaat**.
2. Backend integration docs in `F:\ass10\back-end\docs\`:
   - `FRONTEND_API_DOC.md`
   - `REQUIREMENT_ANALYSIS.md`
   - `TECH_CHOICES.md`
   - `TODO.md`
   - `ENV_SETUP_GUIDE.html/.pdf`
3. Current frontend workspace:
   - Next.js `16.5.3`
   - React `19.3.1`
   - TypeScript `5.x`
   - Tailwind CSS `4.3.3`
   - App Router under `src/app`
   - Default `create-next-app` starter page/layout only.

**Rule:** where the written assignment and the implemented backend disagree, the frontend must be built against the **real backend API**, and the mismatch must be documented and raised for a decision.

---

## 3. Current Frontend State

Existing files are still the Next.js starter:

- `src/app/page.tsx` — default Next.js starter page.
- `src/app/layout.tsx` — default Geist font setup and metadata.
- `src/app/globals.css` — starter Tailwind/global styles.
- `next.config.ts` — includes `cacheComponents`, `partialPrefetching`, Tailwind Turbopack rule and `experimental.agentFeedback`.
- No auth, API client, components, dashboards, routes, env template or project README yet.

Before writing Next.js-specific code, the local guides in `node_modules/next/dist/docs/` must be consulted because this installed Next.js version has breaking changes from older App Router versions.

---

## 4. Critical Decisions / Conflicts to Resolve

### 4.1 Payment provider mismatch

- **Assignment text:** SSLCommerz sandbox.
- **Implemented backend:** Stripe Checkout + webhook (`POST /api/payments/webhook`), with Stripe env vars.

The frontend can only integrate with the deployed backend. Therefore the client flow must use:

- `POST /api/orders` → returns `checkoutUrl`.
- Redirect browser to Stripe Checkout.
- After redirect, return to `/payment/success`, `/payment/fail` or `/payment/cancel`.
- Confirmation is webhook-driven; the client refetches order/payment status.

This must be reflected in the final README and submission notes. If the examiner strictly requires SSLCommerz, the backend must be changed first; changing only the frontend cannot satisfy an SSLCommerz rubric.

### 4.2 Production domains

Docs contain two different frontend URLs:

- Assignment demo link: `https://krishihaat.vercel.app`
- Backend API doc: `https://krishi-haat-phi.vercel.app`

Before final deployment, confirm the final frontend domain and ensure the backend has that domain in:

- CORS allowed origins (`CLIENT_URL`)
- BetterAuth trusted origins
- Stripe success/cancel URLs
- Google OAuth authorized origins

### 4.3 Dashboard stats endpoints

The assignment requires MongoDB-aggregation-based overview stats for Operator and Admin dashboards.

Documented backend endpoints currently include:

- `GET /api/batches/:id/orders` → batch-level summary.
- `GET /api/admin/payments` → payments + `summary.totalPaidRevenue`.

But the API doc does **not** document:

- `GET /api/operator/stats`
- `GET /api/admin/stats`

These are also pending in the backend TODO Phase 10. The frontend should design stats cards against a clean contract, but the backend endpoints must be verified or added before dashboards can fully satisfy that requirement.

### 4.4 Field-shape differences

The frontend must follow the actual API shapes, for example:

- Batch create uses `location: { district, address }` and `deliveryWindow`; the API doc does not show `deliveryCharge`, `image` or `description` in the create payload.
- Order create uses `batchId`, `quantityKg`, `phone?`, `address?`.
- Payment status enum is `INIT | PAID | FAILED | CANCELLED | REFUND_PENDING`, not the assignment’s `VALID | FAILED | CANCELLED`.
- Currency is lowercase `bdt` in Stripe responses.
- Crop delete is a soft-deactivate (`isActive: false`), not a hard delete.

Exact response wrappers must be verified against the live API before finalizing TypeScript interfaces.

---

## 5. Stakeholders

| Role | Frontend responsibilities |
|---|---|
| **User / Buyer** | Browse batches, search/filter/sort, view details, pre-order, pay, track orders, payment history, use AI assistant, update profile. |
| **Operator** | Login, see verification banner, create/edit/delete own batches, update batch status, view buyer list for a batch, see operator stats, update profile. |
| **Admin** | Manage crops, verify/unverify operators, manage users, view all batches and transactions, see analytics/chart, update profile. |
| **Guest** | Browse public pages and batch details; must log in to order or enter dashboards. |

---

## 6. Technical Approach

### 6.1 Framework

- Continue with **Next.js App Router** in `src/app`.
- Use route groups for separate layouts:
  - `(public)` → Home, Batches, Batch Details, About.
  - `(auth)` → Login, Register.
  - `(dashboard)` → all role dashboards and profile.
  - payment result pages can be public-layout pages with light auth-aware content.
- Use Server Components by default for static/public data fetching where practical.
- Use Client Components for forms, toasts, dropdowns, modals, filters, charts, AI chat, and anything using hooks/browser APIs.

### 6.2 Recommended frontend packages

Already installed:

- `next`, `react`, `react-dom`
- `typescript`, `@types/*`
- `tailwindcss`, `@tailwindcss/turbopack`
- `eslint`, `eslint-config-next`

Recommended to add:

| Package | Purpose |
|---|---|
| `lucide-react` | Consistent icon set including the new X logo style. |
| `sonner` | Toast notifications for auth, CRUD, status changes, payments and errors. |
| `motion` (or `framer-motion`) | Banner reveal, card hover and scroll animations per Module 57. |
| `react-hook-form` + `zod` + `@hookform/resolvers` | Client-side form validation with the same rules mirrored from server contracts. |
| `@tanstack/react-query` | Server-state caching, refetch after mutations, payment-status polling/refetch. |
| `recharts` | Admin overview chart from aggregation data. |
| `clsx` / `tailwind-merge` | Safe conditional class composition. |
| `date-fns` | Date formatting for harvest dates and joined dates. |

UI library recommendation: **shadcn/ui-style components built locally with Tailwind** (Button, Input, Select, Modal/Dialog, Table, Badge, Card, Skeleton). DaisyUI or HeroUI are alternatives, but shadcn-style local components give the most control over a unique design.

### 6.3 State and data fetching

- **Auth Context:** holds session user, app JWT, loading state, `refreshSession()`, `login()`, `logout()`.
- **API client:** one centralized fetch wrapper:
  - `credentials: "include"` for BetterAuth endpoints.
  - `Authorization: Bearer <token>` for protected business endpoints.
  - consistent `{ success, message, data }` parsing.
  - centralized 401/403/404/500 handling and toast errors.
- **JWT restore on reload:**
  - On app boot, call `GET /api/auth/get-session` with cookies.
  - If session exists, call `GET /api/auth-token` to get a fresh app JWT.
  - Store JWT in memory first; a short-lived cached copy in `sessionStorage`/`localStorage` may be used for immediate hydration but must always be revalidated.
  - Role/authority comes from backend profile/session, never from cached client data alone.
- **TanStack Query keys:** examples: `["batches", filters]`, `["batch", id]`, `["orders", "my"]`, `["payments", "my"]`, `["admin", "users"]`.

---

## 7. Environment Configuration

Frontend `.env.local` should contain only public/browser-safe values:

```env
NEXT_PUBLIC_API_BASE_URL=https://krishi-server.vercel.app
NEXT_PUBLIC_SITE_URL=https://krishi-haat-phi.vercel.app
```

Local development:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Rules:

- No `JWT_SECRET`, `BETTER_AUTH_SECRET`, `MONGODB_URI`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `GOOGLE_CLIENT_SECRET` or `GEMINI_API_KEY` may exist in the frontend.
- The Gemini API must only be called through backend `POST /api/ai/harvest-assistant`.
- Remote image hosts used with `next/image` must be configured in `next.config.ts` `images.remotePatterns`, or plain `<img>`/unoptimized images can be used for arbitrary seeded URLs.
- `.env.local` must be gitignored; `.env.example` should be committed with empty/safe values.

---

## 8. Page and Route Requirements

| Route | Access | Main API calls | Notes |
|---|---|---|---|
| `/` | Public | `GET /api/batches?status=open&limit=6`, `GET /api/crops` | Hero with motion, latest 6 open batches, How It Works, extra themed section. |
| `/batches` | Public | `GET /api/batches?...` | Server-side search/filter/sort/pagination; URL params are source of truth. |
| `/batches/[id]` | Public | `GET /api/batches/:id` | Full details, progress bar, operator summary, pre-order CTA. Missing ID → Not Found. |
| `/about` | Public | none/static | How KrishiHaat works, trust story, contact/CTA. |
| `/ai` or `/dashboard/user/ai` | User | `POST /api/ai/harvest-assistant` | Harvest Assistant chatbot; reachable from navbar and/or user dashboard. |
| `/login` | Guest only | BetterAuth sign-in + auth-token | Redirect to `next` param or role dashboard. |
| `/register` | Guest only | BetterAuth sign-up + auth-token | Buyer/ Operator only; password rules; success toast. |
| `/payment/success` | User | `GET /api/orders/my`, optionally payments | Show order snapshot and CTA to My Orders. |
| `/payment/fail` | User | none/refetch | Clear “nothing was charged” message. |
| `/payment/cancel` | User | none/refetch | Clear cancellation message and back-to-batch CTA. |
| `/dashboard/user` | User | `GET /api/orders/my`, maybe `/api/payments/my` | Stats: total orders, active orders, total kg, total spent. |
| `/dashboard/user/orders` | User | `GET /api/orders/my?status=...` | Orders table/cards + status filter. |
| `/dashboard/user/payments` | User | `GET /api/payments/my` | Payment history table. |
| `/dashboard/operator` | Operator | `GET /api/operator/stats` | Verification banner if unverified. |
| `/dashboard/operator/add-batch` | Verified operator | `GET /api/crops?isActive=true`, `POST /api/batches` | Blocked for unverified operators. |
| `/dashboard/operator/my-batches` | Operator | `GET /api/batches/my` | Edit/delete/status actions with modals. |
| `/dashboard/operator/my-batches/[id]` | Operator owner | `GET /api/batches/:id/orders` | Buyer list + batch summary. |
| `/dashboard/admin` | Admin | `GET /api/admin/stats` | Stats + one chart. |
| `/dashboard/admin/crops` | Admin | `GET /api/crops`, `POST/PATCH/DELETE /api/crops` | Full CRUD; delete = deactivate; modal forms. |
| `/dashboard/admin/users` | Admin | `GET /api/admin/users`, `PATCH .../verify` | Role filter; verify/unverify operators. |
| `/dashboard/admin/batches` | Admin | `GET /api/admin/batches` | Read-only table + status filter. |
| `/dashboard/admin/transactions` | Admin | `GET /api/admin/payments` | Payment table + status filter + valid revenue summary. |
| `/dashboard/profile` | All logged-in | `GET/PATCH /api/users/me` | Name, photo, phone, district, address, farmName; email/role read-only. |
| any unknown route | Public | none | Custom farm-themed `not-found.tsx` with Back to Home. |

---

## 9. Authentication and Authorization

### 9.1 Registration

Fields:

- Full name, email, password
- Phone, district from 64 districts of Bangladesh
- Account Type: `User (Buyer)` or `Operator (Farmer group)`
- Farm/Group name required when Operator is selected
- Admin option must not be shown or accepted

Client validation:

- Password minimum 6 characters.
- At least one uppercase letter.
- At least one lowercase letter.
- Show inline field errors, success toast and error toast.

Server normalization:

- Only `operator` is accepted as a special role; anything else becomes `user`.
- Admin cannot self-register.

### 9.2 Login

- Email/password validation.
- Error toast for wrong credentials.
- Google login via BetterAuth backend redirect.
- Google users default to `user`.
- After login:
  - If `next` query param exists and is safe/internal, redirect there.
  - Otherwise redirect to role dashboard.

### 9.3 Route protection

- Logged-out user opening any `/dashboard/*` route → `/login?next=<original>`.
- Logged-in user opening `/login` or `/register` → own dashboard.
- Wrong role opening another role’s dashboard → own dashboard or a `Forbidden` page.
- Unverified operator:
  - Allowed to see operator dashboard with clear banner:
    “Your account is waiting for admin verification. You can create batches after you are verified.”
  - Blocked from `/dashboard/operator/add-batch` and batch mutations.
- Reloading a private route must not wrongly redirect a logged-in user to Login. Session restore must complete before guard decision; show a branded loading screen while checking.

### 9.4 Navbar auth UI

- Logged out: Login and Register buttons.
- Logged in: profile image.
- Dropdown: name, role badge (`User` / `Operator` / `Admin`), Dashboard link to correct dashboard, Logout.
- Sticky navbar, active route highlight, mobile hamburger menu.
- Logo and brand size/style identical on every page.

---

## 10. Public Page Requirements

### 10.1 Layout

Public pages use Navbar + page content + Footer.

Footer must include:

- Logo and short tagline.
- Quick links.
- Crop categories.
- Contact email, phone and address.
- Copyright with dynamic current year.
- Social links using the modern X logo, not the old bird.

### 10.2 Home

Required sections:

1. **Hero/Banner**
   - Headline about pre-ordering straight from the farm.
   - Short subtitle.
   - Buttons: `Browse Harvests` → `/batches`, `Sell Your Harvest` → `/register`.
   - Motion entrance/scroll reveal.
2. **Open Harvest Batches**
   - Latest 6 batches with `status: open` and `availableKg > 0`.
   - Equal-height/width cards with image, title, crop, district, harvest date, price/kg, available kg, farm name and View Details.
3. **How KrishiHaat Works**
   - Choose a Harvest → Pre-order in kg → Pay Securely → Get It Delivered After Harvest.
4. **Extra themed section**
   - Recommended: Crops in Season + Why Buy From Farmers trust points.
   - Static data is acceptable if visually consistent and professional.

### 10.3 Batches listing

- Responsive grid: 3 columns desktop, 2 tablet, 1 mobile.
- Same card component as Home.
- Sold Out badge and disabled order CTA when `availableKg === 0`.
- Friendly empty state.
- Challenge requirements:
  - Search by title/crop name.
  - Filter by crop category and district.
  - Sort by `price-asc`, `price-desc`, `harvest-soonest`.
  - 9 per page with Previous/Next and page numbers.
  - All state stored in URL search params.
  - On filter/search/sort change, reset `page=1`.
  - Backend performs all filtering/sorting/pagination; no client `.filter()`.

### 10.4 Batch details

Show:

- Large image, title, crop name, category and description.
- District, harvest date, price/kg, minimum order, delivery charge if available, available kg / total kg with progress bar.
- Operator summary: farm name, operator name, district.
- Pre-order button rules:
  - Logged-out → `/login?next=/batches/[id]`.
  - Operator/Admin → disabled or hidden with note: “Only buyers can place orders.”
  - Sold out, not open or harvest date passed → disabled with reason.
  - User and valid batch → open pre-order form.

---

## 11. Pre-Order and Payment Flow

### 11.1 Order form

Fields:

- Name and email read-only from session/profile.
- Phone.
- Delivery district.
- Delivery address.
- Quantity in kg.

Live summary while typing:

```text
quantity × pricePerKg + deliveryCharge = totalAmount
```

Client validation:

- Whole number.
- `>= minOrderKg`.
- `<= availableKg`.
- Batch open and harvest date not passed.

Server validation is authoritative:

- Recalculates total.
- Rejects overselling.
- Creates `pending` / `unpaid` order with unique `tranId`.
- Returns Stripe `checkoutUrl`.

### 11.2 Redirect and result pages

- On `POST /api/orders` success, redirect `window.location.assign(checkoutUrl)`.
- `/payment/success`:
  - Read `session_id` or query params.
  - Refetch `GET /api/orders/my` and/or `GET /api/payments/my`.
  - Show batch, kg, amount and transaction ID.
  - Because webhook confirmation may lag, show “Payment is being confirmed” state and a refresh action.
- `/payment/fail` and `/payment/cancel`:
  - Clear message that nothing was charged.
  - Button back to batch/home.

Do not call Stripe webhook from the frontend and never trust a client-sent amount.

---

## 12. Dashboard Requirements

### 12.1 Shared dashboard layout

- Separate from public layout: collapsible sidebar + top bar + content.
- Full-width responsive design for mobile, tablet and desktop.
- Top bar: user photo, name, role badge, Home link.
- Sidebar changes by role.
- Consistent colors, spacing, cards, badges and tables.
- Status badges must use the same color mapping everywhere.

Suggested badge mapping:

| Status group | Color |
|---|---|
| open / confirmed / PAID / Active / Verified | green |
| pending / INIT | amber |
| dispatched | blue |
| delivered / completed | emerald |
| cancelled / failed / CANCELLED / Inactive | red/rose |
| refund_pending / REFUND_PENDING | purple/orange |

### 12.2 User dashboard

- Overview stats:
  - Total Orders
  - Active Orders (`confirmed + dispatched`)
  - Total Kg Purchased
  - Total Spent (BDT)
- My Orders:
  - Image, batch title, farm name, kg, amount, harvest date, order status, payment status.
  - Filter: All / Confirmed / Dispatched / Delivered / Cancelled / Failed.
- Payment history:
  - Batch/crop, amount, transaction ID, method, status and date.

### 12.3 Operator dashboard

- Overview stats from backend aggregation:
  - Total Batches
  - Open Batches
  - Total Kg Sold
  - Total Revenue (BDT)
- Verification banner on overview when `isVerified === false`.
- Add Batch:
  - Verified operators only.
  - Active crops dropdown.
  - Title, description, image, district, harvest date, total kg, price/kg, min order, delivery charge.
  - Operator name/email/farm name read-only from session/profile.
  - Future harvest date and positive numbers required.
- My Batches:
  - Table of own batches with sold/total kg and status.
  - Edit only while open; `totalKg` cannot go below sold kg.
  - Delete only when allowed by backend; confirmation modal.
  - Status buttons:
    - `open → dispatched`
    - `dispatched → delivered`
    - `open → cancelled` with refund warning modal.
- Batch orders page:
  - Buyer name, phone, delivery district/address, kg, amount, statuses.
  - Summary: total orders, total kg sold, kg left, revenue.

### 12.4 Admin dashboard

- Overview stats from aggregation:
  - Total Users
  - Total Operators + pending verification count
  - Total Batches
  - Total Revenue
- One chart (Recharts), e.g. revenue by crop category or orders per month.
- Crops:
  - Table: image, name, category, season, status.
  - Add/Edit modal or page.
  - Activate/Deactivate.
  - Delete only if backend allows; otherwise toast error.
- Users:
  - Table: photo, name, email, role, district, joined date, verification.
  - Filter by role.
  - Verify/Unverify operator.
- Batches:
  - Read-only all-batches table with operator, crop, harvest date, sold/total and status filter.
- Transactions:
  - All payments with transaction ID, buyer, operator, crop, amount, method, status and date.
  - Status filter and total valid revenue above table.

### 12.5 Profile

- All logged-in roles.
- Editable: name, photo, phone, district, address, farmName for operators.
- Read-only: email and role.
- After save, navbar and dashboard top bar immediately reflect new name/photo without logout.

---

## 13. AI Feature

Chosen feature: **Harvest Assistant chatbot** for buyers.

- Reachable from navbar and/or user dashboard.
- Client sends `POST /api/ai/harvest-assistant` with `{ message }`.
- Backend uses Gemini with a KrishiHaat-focused system instruction and real open-batch DB context.
- UI must include:
  - Suggested starter prompts.
  - Loading state while thinking.
  - Friendly error message for backend/Gemini/quota failure.
  - Reply text.
  - Suggested batch cards linking to `/batches/[id]`.
- Frontend must never call Gemini directly and must never see the API key.

---

## 14. UX, Design and Accessibility

### 14.1 Visual direction

Recommended palette:

- Deep forest green for primary headings/actions.
- Fresh leaf green for accents.
- Warm cream/off-white background.
- Harvest orange/yellow for badges and highlights.
- Neutral slate text for readability.

Rules:

- One consistent heading style across all pages.
- Balanced paragraph spacing and readable line height.
- Uniform image sizes and card dimensions.
- Same button style as Home everywhere.
- Proper alignment and generous whitespace.
- Avoid “gobindo”/generic template look.
- Use the modern X logo in footer.

### 14.2 States and feedback

- Toasts for register, login, logout, create/update/delete, status changes, payment results and errors.
- No browser `alert()`/`confirm()`.
- Confirmation modal before delete/cancel actions.
- Friendly empty states for batches, orders, payments, crops, users and search results.
- Skeleton/loading UI on public pages and dashboard routes.
- Custom farm-themed 404 page with Back to Home button.

### 14.3 Accessibility and responsiveness

- Semantic HTML: `header`, `nav`, `main`, `footer`, tables with proper headings.
- Visible focus states and keyboard-accessible menus/modals.
- `aria-label` for icon buttons, active route `aria-current`.
- Form labels, inline errors and error summaries.
- Respect `prefers-reduced-motion`.
- Mobile-first Tailwind breakpoints for phone, tablet and desktop.
- Tables become cards on small screens where practical.

---

## 15. API Contract Summary for Frontend Types

Common wrapper:

```ts
type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};
```

Core entities to model:

```ts
type Role = "user" | "operator" | "admin";

type User = {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  image?: string;
  role: Role;
  phone?: string;
  district?: string;
  address?: string;
  farmName?: string;
  isVerified?: boolean;
  createdAt?: string;
};

type CropCategory =
  | "Fruit"
  | "Vegetable"
  | "Rice & Grain"
  | "Fish"
  | "Honey & Dairy"
  | "Spice";

type Crop = {
  _id: string;
  name: string;
  category: CropCategory;
  image?: string;
  season?: string;
  description?: string;
  isActive: boolean;
  createdAt?: string;
};

type BatchStatus = "open" | "dispatched" | "delivered" | "cancelled";

type Batch = {
  _id: string;
  cropId?: string;
  cropName: string;
  category?: CropCategory;
  title: string;
  description?: string;
  image?: string;
  district?: string;
  location?: { district?: string; address?: string };
  deliveryWindow?: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge?: number;
  status: BatchStatus;
  operatorName?: string;
  operatorEmail?: string;
  farmName?: string;
  createdAt?: string;
};

type OrderStatus =
  | "pending"
  | "confirmed"
  | "dispatched"
  | "delivered"
  | "failed"
  | "cancelled";

type PaymentStatus =
  | "unpaid"
  | "paid"
  | "refund_pending";

type PaymentRecordStatus =
  | "INIT"
  | "PAID"
  | "FAILED"
  | "CANCELLED"
  | "REFUND_PENDING";
```

These are initial contracts; verify each wrapper key (`data.batch`, `data.order`, etc.) against live responses during implementation.

---

## 16. Suggested Folder Structure

```txt
src/
  app/
    (public)/
      page.tsx
      batches/page.tsx
      batches/[id]/page.tsx
      about/page.tsx
      loading.tsx
      not-found.tsx
    (auth)/
      login/page.tsx
      register/page.tsx
    payment/
      success/page.tsx
      fail/page.tsx
      cancel/page.tsx
    dashboard/
      layout.tsx
      loading.tsx
      profile/page.tsx
      user/page.tsx
      user/orders/page.tsx
      user/payments/page.tsx
      operator/page.tsx
      operator/add-batch/page.tsx
      operator/my-batches/page.tsx
      operator/my-batches/[id]/page.tsx
      admin/page.tsx
      admin/crops/page.tsx
      admin/users/page.tsx
      admin/batches/page.tsx
      admin/transactions/page.tsx
    layout.tsx
    globals.css
    not-found.tsx
  components/
    layout/        # Navbar, Footer, DashboardShell, Sidebar, TopBar
    ui/            # Button, Input, Select, Modal, Badge, Card, Skeleton, Table
    batches/       # BatchCard, BatchFilters, Pagination, PreOrderForm
    dashboard/     # StatCard, StatusBadge, EmptyState, ConfirmDialog
    ai/            # HarvestAssistantChat
    providers/     # AuthProvider, QueryProvider, ToastProvider
  hooks/
  lib/
    api.ts
    auth.ts
    types.ts
    constants.ts
    utils.ts
    validators.ts
  constants/
    districts.ts
    crops.ts
```

---

## 17. Implementation Order (Small Steps)

Each step should end with a meaningful client-side commit. Target **20+ descriptive commits**.

1. Inspect Next 16 local docs and clean starter scaffolding.
2. Add `.env.example`, env validation and centralized API base URL.
3. Add TypeScript domain types and API response helpers.
4. Add API client with Bearer token, credentials and error handling.
5. Add auth context/session restore and protected-route guard.
6. Add UI primitives: Button, Input, Select, Card, Badge, Skeleton, Modal.
7. Add public Navbar with dropdown/mobile menu and active route highlighting.
8. Add Footer with X logo and dynamic year.
9. Add global providers: query, toasts, auth.
10. Add Home hero with Motion.
11. Add BatchCard and latest open batches section.
12. Add How It Works and extra themed section.
13. Add `/batches` server-driven filters/search/sort/pagination UI.
14. Add batch details page and Not Found behavior.
15. Add login/register pages with validation and role-aware redirect.
16. Add Google login flow.
17. Add pre-order form and checkout redirect.
18. Add payment success/fail/cancel pages.
19. Add dashboard layout with role-based sidebar/topbar.
20. Add user dashboard, orders and payments pages.
21. Add operator overview, verification banner and add-batch page.
22. Add operator my-batches edit/delete/status actions.
23. Add operator batch orders page.
24. Add admin crops CRUD.
25. Add admin users verification/filter.
26. Add admin batches and transactions pages.
27. Add admin stats/chart once endpoint contract is confirmed.
28. Add profile update page and live navbar/topbar refresh.
29. Add AI Harvest Assistant UI.
30. Loading/error/empty states, responsive polish and README.

---

## 18. Non-Functional Requirements

- **Security:** no secrets in client; Bearer token attached only to protected requests; raw cookie credentials only for BetterAuth endpoints; role checks mirrored in UI but enforced by backend.
- **Reliability:** handle 401 by refreshing session/token then retry once; handle 403 with Forbidden/redirect; handle network errors with toast and retry.
- **Performance:** server-side pagination, debounced search input, skeleton streaming, optimized remote images where possible.
- **Maintainability:** feature-based component folders, centralized types/constants, no duplicated fetch logic.
- **Deployment:** all routes reload safely; no 404/504 on private routes; backend domain/CORS/trusted origins aligned with deployed frontend.
- **Documentation:** final README must include project name, purpose, live URL, admin/operator/user credentials, key features, packages used, payment provider note and AI feature description.

---

## 19. Acceptance Checklist

- [ ] All public, auth, payment and dashboard routes exist.
- [ ] Navbar and Footer meet assignment requirements and are consistent.
- [ ] Home has motion, 6 latest open batches and two extra sections.
- [ ] Batch cards are equal size and show sold-out state correctly.
- [ ] `/batches` uses URL-driven server-side search/filter/sort/pagination.
- [ ] Batch details shows all required info and correct pre-order button states.
- [ ] Register/login validation, toasts, Google login and role redirect work.
- [ ] Private routes protect guests and prevent wrong-role access.
- [ ] Reload inside a private route does not falsely redirect to login.
- [ ] Pre-order validates quantity live and server recalculates total.
- [ ] Stripe redirect/result pages work with backend flow.
- [ ] User dashboard stats/orders/payments work with filters.
- [ ] Operator verification banner and add-batch block work.
- [ ] Operator batch edit/delete/status transitions follow backend rules.
- [ ] Operator buyer list and batch summary work.
- [ ] Admin crops/users/batches/transactions pages work.
- [ ] Admin chart and overview stats work once endpoint is confirmed.
- [ ] Profile update refreshes navbar/topbar without logout.
- [ ] AI assistant has loading, error and suggested batch links.
- [ ] Toasts, modals, empty states, loading states and custom 404 are implemented.
- [ ] Responsive on mobile, tablet and desktop.
- [ ] `.env.local` contains only public values; no secrets committed.
- [ ] `npm run build` and lint/typecheck pass.
- [ ] 20+ meaningful client commits with descriptive messages.

---

## 20. Immediate Next Step

Begin with the **foundation layer**:

1. Read the relevant installed Next.js 16 docs.
2. Remove default starter branding.
3. Add env template and API base URL config.
4. Add types, API client, auth context and providers.
5. Install the agreed UI/utility packages.
6. Commit the foundation before moving to layouts and pages.
