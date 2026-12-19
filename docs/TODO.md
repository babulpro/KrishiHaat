# KrishiHaat Frontend — Step-by-Step TODO

> Scope: **Frontend client only** (`F:\ass10\front-end`).  
> Rule: work in small steps. Mark `[x]` only after the step is implemented and verified. Move to the next phase only when requested.

---

## Working Rules

1. Read the relevant installed Next.js 16 guide in `node_modules/next/dist/docs/` before writing Next.js-specific code.
2. Build against the real backend contract in `F:\ass10\back-end\docs\FRONTEND_API_DOC.md`.
3. Do not duplicate business rules in the frontend. The client validates for UX; the backend remains authoritative.
4. Never put secrets in the frontend. Only `NEXT_PUBLIC_*` values are allowed.
5. Use toasts, not browser `alert()` or `confirm()`.
6. Every destructive/cancel action needs a confirmation modal.
7. After each meaningful step or small group of steps, make a descriptive commit.
8. Verify with `npm run build`, `npx tsc --noEmit` and `npm run lint` before finalizing a phase.

---

## Current Verified Milestone

- [x] Assignment brief read and analyzed.
- [x] Backend docs read:
  - `FRONTEND_API_DOC.md`
  - `REQUIREMENT_ANALYSIS.md`
  - `TECH_CHOICES.md`
  - `TODO.md`
  - `ENV_SETUP_GUIDE.html/.pdf`
- [x] Current frontend workspace inspected.
- [x] Confirmed project is a fresh Next.js `16.5.3` + React `19.3.1` + TypeScript + Tailwind `4.3.3` starter.
- [x] Created `docs/REQUIREMENT_ANALYSIS.md`.
- [x] Confirmed git currently has only the initial starter commit; `docs/` is untracked.

### Pending decisions before implementation

- [ ] Decide/acknowledge payment provider mismatch:
  - Assignment says **SSLCommerz**.
  - Deployed backend implements **Stripe**.
  - Frontend plan is to integrate Stripe from `POST /api/orders`.
- [ ] Confirm final production frontend domain:
  - Assignment demo link: `https://krishihaat.vercel.app`
  - Backend docs: `https://krishi-haat-phi.vercel.app`
- [ ] Verify whether these backend endpoints exist:
  - `GET /api/operator/stats`
  - `GET /api/admin/stats`
- [ ] Verify exact response wrapper keys for batch detail, operator stats and admin stats.

---

## Phase 0 — Planning

- [x] Read and analyze frontend requirements.
- [x] Read backend integration docs.
- [x] Inspect existing frontend structure.
- [x] Create `docs/REQUIREMENT_ANALYSIS.md`.
- [x] Create `docs/TODO.md`.
- [ ] Commit planning docs.

**Suggested commit:** `docs: add frontend requirement analysis and step-by-step todo`

---

## Phase 1 — Foundation and Configuration

### Project cleanup

- [ ] Read installed Next.js docs for App Router, layouts, pages, client components and environment variables.
- [ ] Replace default page metadata with KrishiHaat metadata.
- [ ] Remove default Next.js starter content from `src/app/page.tsx`.
- [ ] Clean default Tailwind/global styles and define base design tokens.
- [ ] Set `lang="en"` and proper root layout structure.

### Environment

- [ ] Add `.env.example` with:
  - `NEXT_PUBLIC_API_BASE_URL`
  - `NEXT_PUBLIC_SITE_URL`
- [ ] Add local `.env.local` with local backend URL.
- [ ] Ensure `.env*.local` is gitignored.
- [ ] Add a safe env config module that validates public env values.

### Packages

- [ ] Install `lucide-react`.
- [ ] Install `sonner`.
- [ ] Install `motion` or `framer-motion`.
- [ ] Install `react-hook-form`, `zod`, `@hookform/resolvers`.
- [ ] Install `@tanstack/react-query`.
- [ ] Install `recharts`.
- [ ] Install `clsx` and `tailwind-merge`.
- [ ] Install `date-fns`.
- [ ] Verify `npm run build` still passes after package installation.

### Core lib files

- [ ] Add `src/lib/types.ts` with User, Crop, Batch, Order, Payment, ApiResponse and stats types.
- [ ] Add `src/lib/api.ts` centralized fetch wrapper:
  - JSON header.
  - `credentials: "include"`.
  - optional Bearer token.
  - consistent response/error parsing.
  - query param builder.
- [ ] Add `src/lib/constants.ts` for statuses, categories, crop options and labels.
- [ ] Add `src/constants/districts.ts` with 64 districts of Bangladesh.
- [ ] Add `src/lib/utils.ts` for class merging, currency/date formatting and status helpers.
- [ ] Add `src/lib/validators.ts` for shared client-side Zod schemas.

**Suggested commits:**

- `chore: configure frontend environment and design foundation`
- `feat: add typed API client and shared domain types`

**Phase verification:**

- [ ] `npm run build` passes.
- [ ] `npx tsc --noEmit` passes.
- [ ] No secrets are committed.

---

## Phase 2 — UI System and Global Providers

### UI primitives

- [ ] Add `Button` with shared variants: primary, secondary, outline, ghost, danger.
- [ ] Add `Input`, `Textarea` and `Select`.
- [ ] Add `Label`, `FormError` and `HelperText`.
- [ ] Add `Card`.
- [ ] Add `Badge` with consistent status colors.
- [ ] Add `Modal` / `ConfirmDialog`.
- [ ] Add `Skeleton`.
- [ ] Add `EmptyState`.
- [ ] Add responsive `DataTable` or table wrapper.
- [ ] Add `Toast` provider using `sonner`.

### Providers

- [ ] Add `QueryProvider` with TanStack Query client.
- [ ] Add `AuthProvider` skeleton.
- [ ] Add `ToastProvider`.
- [ ] Wire all providers into root layout.

**Suggested commits:**

- `feat: add reusable ui primitives for consistent design`
- `feat: add query, toast and auth providers`

**Phase verification:**

- [ ] Components render without runtime errors.
- [ ] Toast works from a temporary test button, then remove test button.
- [ ] Build passes.

---

## Phase 3 — Auth Foundation and Route Protection

### Session restore

- [ ] Implement `getSession()` using `GET /api/auth/get-session` with credentials.
- [ ] Implement `getAppToken()` using `GET /api/auth-token` with credentials.
- [ ] Implement auth context state:
  - `user`
  - `token`
  - `isLoading`
  - `isAuthenticated`
  - `refreshSession`
  - `setSession`
  - `logout`
- [ ] Restore session on app load before rendering protected route decisions.
- [ ] Use backend `/api/users/me` or session response as role source.
- [ ] Cache token carefully; revalidate with backend on reload.

### Guards

- [ ] Add `ProtectedRoute`.
- [ ] Add `PublicOnlyRoute`.
- [ ] Add `RoleGuard`.
- [ ] Add role dashboard resolver helper:
  - `user → /dashboard/user`
  - `operator → /dashboard/operator`
  - `admin → /dashboard/admin`
- [ ] Add `Forbidden` page/state for wrong-role access.
- [ ] Ensure logged-in user reloading a private route is not redirected to login.

**Suggested commits:**

- `feat: implement betterauth session restore and app token flow`
- `feat: add route guards and role-aware redirects`

**Phase verification:**

- [ ] Guest visiting `/dashboard/user` goes to `/login?next=...`.
- [ ] Logged-in user visiting `/login` goes to own dashboard.
- [ ] Reloading a private route works.
- [ ] Wrong role cannot view another role’s dashboard.

---

## Phase 4 — Public Layout Shell

### Navbar

- [ ] Create KrishiHaat logo/brand mark consistent on every page.
- [ ] Add sticky navbar.
- [ ] Add public links:
  - Home `/`
  - Harvest Batches `/batches`
  - AI Assistant `/ai`
  - About `/about`
- [ ] Highlight active route.
- [ ] Show Login/Register when logged out.
- [ ] Show profile image dropdown when logged in.
- [ ] Dropdown includes:
  - name
  - role badge
  - Dashboard link
  - Logout
- [ ] Add mobile hamburger menu.
- [ ] Ensure logo size/style is consistent.

### Footer

- [ ] Add logo and tagline.
- [ ] Add quick links.
- [ ] Add crop categories.
- [ ] Add email, phone and address.
- [ ] Add dynamic copyright year.
- [ ] Add social links using the modern X logo.
- [ ] Ensure footer looks good on mobile/tablet/desktop.

### Public layout

- [ ] Create `(public)` route group layout with Navbar + children + Footer.
- [ ] Add public loading state.
- [ ] Add public not-found page placeholder.
- [ ] Update root layout metadata.

**Suggested commits:**

- `feat: build responsive public navbar with auth dropdown`
- `feat: add branded footer and public route layout`

**Phase verification:**

- [ ] Navbar sticky behavior works.
- [ ] Mobile menu opens/closes.
- [ ] Active route is visible.
- [ ] Footer has X logo and dynamic year.

---

## Phase 5 — Home Page

### Hero

- [ ] Create headline: “Pre-order This Season’s Harvest, Straight From the Farmer” or similar.
- [ ] Add short subtitle.
- [ ] Add buttons:
  - Browse Harvests → `/batches`
  - Sell Your Harvest → `/register`
- [ ] Add Motion entrance/scroll reveal.
- [ ] Respect reduced motion preference.

### Latest open batches

- [ ] Build `BatchCard` component:
  - image
  - title
  - crop name
  - district
  - harvest date
  - price/kg
  - available kg
  - farm name
  - View Details button
  - Sold Out badge when needed
- [ ] Fetch latest 6 open batches from `GET /api/batches`.
- [ ] Ensure cards are equal height/width.
- [ ] Add Motion hover/scroll reveal.
- [ ] Add skeleton/loading and empty state.

### Extra sections

- [ ] Add “How KrishiHaat Works” with 4 steps.
- [ ] Add one extra themed section:
  - Crops in Season, or
  - Why Buy From Farmers, or
  - Top Districts.
- [ ] Use static themed data where appropriate.
- [ ] Add final CTA section.

**Suggested commits:**

- `feat: build animated home hero and call-to-action section`
- `feat: add latest harvest batches section with batch cards`
- `feat: add how-it-works and seasonal crops sections`

**Phase verification:**

- [ ] Home loads without console errors.
- [ ] Cards are visually equal.
- [ ] Animations work and do not block interaction.
- [ ] Responsive on phone/tablet/desktop.

---

## Phase 6 — Batches Listing, Search, Filter, Sort and Pagination

### Basic listing

- [ ] Create `/batches` page.
- [ ] Use `GET /api/batches` with pagination params.
- [ ] Render responsive grid: 3/2/1 columns.
- [ ] Reuse `BatchCard`.
- [ ] Add friendly empty state.
- [ ] Add loading skeletons.

### Challenge 1 — server-side search/filter/sort

- [ ] Add search input for title/crop name.
- [ ] Add crop category filter.
- [ ] Add district filter.
- [ ] Add sort dropdown:
  - Price: Low to High → `price-asc`
  - Price: High to Low → `price-desc`
  - Harvest Date: Soonest → `harvest-soonest`
- [ ] Store all values in URL using `useSearchParams` + `router.push`.
- [ ] Reset `page=1` when search/filter/sort changes.
- [ ] Debounce search input.
- [ ] Ensure no client-side `.filter()` is used for batch results.

### Challenge 3 — server-side pagination

- [ ] Show 9 batches per page.
- [ ] Render Previous/Next buttons.
- [ ] Render page numbers.
- [ ] Read `page`, `totalPages` and `total` from API response.
- [ ] Keep pagination correct with filters/search/sort.
- [ ] Reload preserves results from URL.

**Suggested commits:**

- `feat: add server-driven harvest batches listing page`
- `feat: add url-based search filter and sort for batches`
- `feat: add server-side pagination to batches page`

**Phase verification:**

- [ ] Changing URL manually keeps the same results.
- [ ] Page resets to 1 when a filter changes.
- [ ] Sold Out cards show badge and disabled order button.
- [ ] Grid is 3/2/1 columns.

---

## Phase 7 — Batch Details and Pre-Order

### Batch details page

- [ ] Create `/batches/[id]`.
- [ ] Fetch `GET /api/batches/:id`.
- [ ] Show large image, title, crop name and category.
- [ ] Show description, district, harvest date, price/kg, minimum order and delivery charge if available.
- [ ] Show available kg / total kg progress bar.
- [ ] Show operator summary: farm name, operator name and district.
- [ ] Show Not Found page for missing/invalid batch ID.

### Pre-order rules

- [ ] Logged-out user: CTA sends to `/login?next=/batches/[id]`.
- [ ] Operator/Admin: hide/disable CTA with “Only buyers can place orders.”
- [ ] Sold out: disable with reason.
- [ ] Batch not open: disable with reason.
- [ ] Harvest date passed: disable with reason.
- [ ] Valid user and batch: show pre-order form.

### Pre-order form

- [ ] Use read-only Name and Email from session/profile.
- [ ] Add Phone, Delivery District, Delivery Address and Quantity.
- [ ] Show live summary:
  - `kg × pricePerKg + deliveryCharge = total`
- [ ] Validate whole number, `>= minOrderKg`, `<= availableKg`.
- [ ] Submit `POST /api/orders`.
- [ ] Handle 401/403/400/500 with toasts.
- [ ] Redirect to returned Stripe `checkoutUrl`.

**Suggested commits:**

- `feat: build batch details page with availability and operator summary`
- `feat: implement buyer pre-order form with live price summary`
- `feat: connect pre-order submission to Stripe checkout redirect`

**Phase verification:**

- [ ] Invalid quantity is blocked before submit.
- [ ] Server error messages appear in toast/inline area.
- [ ] Checkout redirect works with a sandbox order.

---

## Phase 8 — Payment Result Pages

- [ ] Create `/payment/success`.
  - Read query params.
  - Refetch order/payment status.
  - Show batch, kg, amount and transaction ID.
  - Show “confirming” state if webhook has not finalized yet.
  - Add button to My Orders.
- [ ] Create `/payment/fail`.
  - Clear message that nothing was charged.
  - Button back to batch/home.
- [ ] Create `/payment/cancel`.
  - Clear cancellation message.
  - Button back to batch/home.
- [ ] Add loading/error states.
- [ ] Do not call Stripe webhook from frontend.

**Suggested commit:** `feat: add payment success fail and cancel result pages`

**Phase verification:**

- [ ] Pages load directly without error.
- [ ] Reload does not break.
- [ ] Success page shows useful order details after payment.

---

## Phase 9 — Dashboard Shell

- [ ] Create `/dashboard/layout.tsx`.
- [ ] Add responsive collapsible sidebar.
- [ ] Add top bar with photo, name, role badge and Home link.
- [ ] Change sidebar menu by role.
- [ ] Add mobile drawer for sidebar.
- [ ] Add dashboard loading state.
- [ ] Add shared `StatCard`, `StatusBadge`, `Panel`, `Table` and `ConfirmDialog`.
- [ ] Add dashboard-level unauthorized/forbidden handling.

**Suggested commit:** `feat: build role-aware dashboard shell with sidebar and topbar`

**Phase verification:**

- [ ] Layout works on mobile/tablet/desktop.
- [ ] Sidebar collapses/expands.
- [ ] Menu changes by role.
- [ ] Top bar reflects current user.

---

## Phase 10 — User Dashboard

### Overview

- [ ] Create `/dashboard/user`.
- [ ] Fetch own orders/payments.
- [ ] Show stats:
  - Total Orders
  - Active Orders (`confirmed + dispatched`)
  - Total Kg Purchased
  - Total Spent (BDT)
- [ ] Add empty state.

### My Orders

- [ ] Create `/dashboard/user/orders`.
- [ ] Fetch `GET /api/orders/my?status=...`.
- [ ] Show image, batch title, farm name, kg, amount, harvest date, order status and payment badge.
- [ ] Add filter:
  - All / Confirmed / Dispatched / Delivered / Cancelled / Failed.
- [ ] Use responsive cards on mobile and table on desktop.
- [ ] Add loading and empty states.

### Payment History

- [ ] Create `/dashboard/user/payments`.
- [ ] Fetch `GET /api/payments/my`.
- [ ] Show batch/crop, amount, transaction ID, method, status and date.
- [ ] Add loading and empty states.

**Suggested commits:**

- `feat: add user dashboard overview stats`
- `feat: add my orders table with status filter`
- `feat: add buyer payment history page`

**Phase verification:**

- [ ] Buyer sees only their own data.
- [ ] Status badges match global color mapping.
- [ ] Filter works through API query param.

---

## Phase 11 — Operator Dashboard

### Overview and verification

- [ ] Create `/dashboard/operator`.
- [ ] Verify `GET /api/operator/stats` availability.
- [ ] Show stats from backend aggregation:
  - Total Batches
  - Open Batches
  - Total Kg Sold
  - Total Revenue
- [ ] Show verification banner when `isVerified === false`.
- [ ] Add quick action button to Add Batch only when verified.

### Add batch

- [ ] Create `/dashboard/operator/add-batch`.
- [ ] Block unverified operators.
- [ ] Fetch active crops from `GET /api/crops?isActive=true`.
- [ ] Add validated fields:
  - crop dropdown
  - title
  - description
  - image
  - district
  - harvest date
  - total kg
  - price/kg
  - minimum order
  - delivery charge
- [ ] Show operator name/email/farm name read-only.
- [ ] Submit `POST /api/batches` with actual backend payload shape.
- [ ] Show success/error toasts and redirect to My Batches.

### My batches

- [ ] Create `/dashboard/operator/my-batches`.
- [ ] Fetch `GET /api/batches/my`.
- [ ] Show image, title, crop, harvest date, sold/total kg, price/kg and status.
- [ ] Edit only open batches.
- [ ] Enforce `totalKg >= kg already sold` client-side hint; backend enforces final rule.
- [ ] Delete only when backend allows; use confirmation modal.
- [ ] Add status buttons:
  - Mark Dispatched from open.
  - Mark Delivered from dispatched.
  - Cancel Batch from open with refund warning modal.
- [ ] Add View Orders link.

### Batch orders

- [ ] Create `/dashboard/operator/my-batches/[id]`.
- [ ] Fetch `GET /api/batches/:id/orders`.
- [ ] Show summary:
  - total orders
  - total kg sold
  - kg left
  - revenue
- [ ] Show buyer list:
  - name
  - phone
  - delivery district/address
  - kg
  - amount
  - order status
  - payment status

**Suggested commits:**

- `feat: add operator overview stats and verification banner`
- `feat: add verified-only create batch form`
- `feat: add operator my batches management table`
- `feat: add batch status transitions with confirmation modals`
- `feat: add operator batch buyer list and summary`

**Phase verification:**

- [ ] Unverified operator cannot access Add Batch.
- [ ] Only own batches are shown.
- [ ] Status buttons follow allowed transitions.
- [ ] Cancel modal clearly warns about refund pending.
- [ ] Build passes.

---

## Phase 12 — Admin Dashboard

### Overview

- [ ] Create `/dashboard/admin`.
- [ ] Verify `GET /api/admin/stats` availability.
- [ ] Show stats:
  - Total Users
  - Total Operators + pending verification count
  - Total Batches
  - Total Revenue
- [ ] Add one Recharts chart from aggregation data.
- [ ] Add loading/empty state.

### Crops

- [ ] Create `/dashboard/admin/crops`.
- [ ] Fetch `GET /api/crops`.
- [ ] Show image, name, category, season and status.
- [ ] Add crop via modal/page.
- [ ] Edit crop via modal/page.
- [ ] Activate/Deactivate via `PATCH /api/crops/:id`.
- [ ] Delete via `DELETE /api/crops/:id`.
- [ ] Show error toast when crop cannot be deleted/used.
- [ ] Confirm destructive action with modal.

### Users

- [ ] Create `/dashboard/admin/users`.
- [ ] Fetch `GET /api/admin/users`.
- [ ] Show photo, name, email, role, district, joined date and verification status.
- [ ] Add role filter.
- [ ] Verify/Unverify operator via `PATCH /api/admin/users/:id/verify`.
- [ ] Add success/error toasts.

### Batches

- [ ] Create `/dashboard/admin/batches`.
- [ ] Fetch `GET /api/admin/batches`.
- [ ] Show operator, crop, harvest date, sold/total kg and status.
- [ ] Add status filter.
- [ ] Read-only only.

### Transactions

- [ ] Create `/dashboard/admin/transactions`.
- [ ] Fetch `GET /api/admin/payments`.
- [ ] Show total valid revenue above table.
- [ ] Show transaction ID, buyer, operator, crop, amount, method, status and date.
- [ ] Add status filter.

**Suggested commits:**

- `feat: add admin overview stats and revenue chart`
- `feat: implement admin crop management CRUD`
- `feat: add admin user management and operator verification`
- `feat: add admin all batches and transactions tables`

**Phase verification:**

- [ ] Admin-only routes reject non-admin users.
- [ ] Crop inactive state updates reflect immediately.
- [ ] Verify/unverify updates user table.
- [ ] Transaction summary matches backend response.

---

## Phase 13 — Profile

- [ ] Create `/dashboard/profile`.
- [ ] Fetch `GET /api/users/me`.
- [ ] Show editable fields:
  - name
  - photo
  - phone
  - district
  - address
  - farmName for operators
- [ ] Show read-only email and role.
- [ ] Submit `PATCH /api/users/me`.
- [ ] Update auth context after success.
- [ ] Ensure navbar and dashboard top bar show new name/photo without logout.
- [ ] Add success/error toasts.

**Suggested commit:** `feat: add shared profile page with live nav refresh`

**Phase verification:**

- [ ] Updating profile does not require logout.
- [ ] Email/role cannot be edited.
- [ ] Operator farm name is visible only where relevant.

---

## Phase 14 — AI Harvest Assistant

- [ ] Create `/ai` and/or `/dashboard/user/ai`.
- [ ] Add nav link from public navbar and/or user dashboard.
- [ ] Build chat-style UI.
- [ ] Add starter prompts.
- [ ] POST `message` to `/api/ai/harvest-assistant` with Bearer token.
- [ ] Show loading state while thinking.
- [ ] Show friendly error for quota/network/backend failure.
- [ ] Render reply text.
- [ ] Render suggested batches as cards linking to `/batches/[id]`.
- [ ] Ensure no Gemini key or direct Gemini URL exists in frontend code.

**Suggested commit:** `feat: add gemini-powered harvest assistant chat interface`

**Phase verification:**

- [ ] Guest sees login prompt or is redirected appropriately.
- [ ] Buyer can ask a question and receive reply.
- [ ] Suggested batch links work.
- [ ] Error state is friendly.

---

## Phase 15 — Loading, Error and Empty States

- [ ] Add custom public `loading.tsx`.
- [ ] Add dashboard `loading.tsx`.
- [ ] Add custom `not-found.tsx` with farm-themed illustration and Back to Home.
- [ ] Add `error.tsx` style fallback for unexpected client errors.
- [ ] Add skeletons for:
  - batch cards
  - tables
  - dashboard stats
  - AI chat
- [ ] Add empty states for:
  - no batches
  - no orders
  - no payments
  - no crops
  - no users
  - no transactions
  - no search results
- [ ] Add confirmation modal to every delete/cancel action.
- [ ] Remove any remaining browser alerts/confirms.

**Suggested commit:** `feat: add loading error empty and confirmation states across app`

**Phase verification:**

- [ ] Unknown route shows custom 404.
- [ ] Slow route shows skeleton/loading.
- [ ] Empty data screens look friendly.
- [ ] No browser alert/confirm remains.

---

## Phase 16 — Responsive and Visual Polish

- [ ] Check all public pages at mobile, tablet and desktop widths.
- [ ] Check all dashboard pages at mobile, tablet and desktop widths.
- [ ] Make tables horizontally scrollable or card-based on mobile.
- [ ] Ensure all cards have equal height/width where required.
- [ ] Ensure heading style is consistent across all pages.
- [ ] Ensure button style matches Home everywhere.
- [ ] Check color contrast and text readability.
- [ ] Verify navbar logo size/style is identical everywhere.
- [ ] Verify modern X logo is used in footer.
- [ ] Add focus-visible states and keyboard-accessible modals/menus.
- [ ] Respect reduced motion.
- [ ] Configure remote image domains if using `next/image`.
- [ ] Run Lighthouse or manual performance check on Home and Batches.

**Suggested commit:** `style: polish responsive layouts spacing contrast and accessibility`

**Phase verification:**

- [ ] No horizontal overflow on mobile.
- [ ] Navbar hamburger menu works.
- [ ] Dashboard sidebar/mobile drawer works.
- [ ] Cards/tables look aligned.

---

## Phase 17 — README and Submission Preparation

- [ ] Replace default README with KrishiHaat README.
- [ ] Include:
  - project name
  - purpose
  - live URL
  - admin credentials
  - operator credentials
  - user credentials
  - key features
  - npm packages used
  - environment setup
  - payment provider note: Stripe implementation vs SSLCommerz wording
  - AI feature description
- [ ] Add client repo URL.
- [ ] Add server repo URL.
- [ ] Add local run instructions.
- [ ] Add deployment notes.
- [ ] Confirm no secrets are included in README or code.
- [ ] Confirm 20+ meaningful client commits with descriptive messages.

**Suggested commit:** `docs: write krishihaat frontend readme and submission details`

---

## Phase 18 — Build, Deploy and Smoke Test

### Local verification

- [ ] Run `npx tsc --noEmit`.
- [ ] Run `npm run lint`.
- [ ] Run `npm run build`.
- [ ] Run `npm run dev` and test key routes.
- [ ] Check browser console for errors/warnings.

### Production deployment

- [ ] Deploy frontend to Vercel.
- [ ] Add `NEXT_PUBLIC_API_BASE_URL` in Vercel env.
- [ ] Add `NEXT_PUBLIC_SITE_URL` in Vercel env.
- [ ] Confirm backend CORS allows final frontend domain.
- [ ] Confirm BetterAuth trusted origin includes final frontend domain.
- [ ] Confirm Google OAuth origin includes final frontend domain.
- [ ] Confirm Stripe success/cancel URLs point to deployed frontend.
- [ ] Confirm live landing page has no errors.

### Route smoke test

- [ ] `/`
- [ ] `/batches`
- [ ] `/batches/[id]`
- [ ] `/about`
- [ ] `/login`
- [ ] `/register`
- [ ] `/ai`
- [ ] `/payment/success`
- [ ] `/payment/fail`
- [ ] `/payment/cancel`
- [ ] `/dashboard/user`
- [ ] `/dashboard/user/orders`
- [ ] `/dashboard/user/payments`
- [ ] `/dashboard/operator`
- [ ] `/dashboard/operator/add-batch`
- [ ] `/dashboard/operator/my-batches`
- [ ] `/dashboard/operator/my-batches/[id]`
- [ ] `/dashboard/admin`
- [ ] `/dashboard/admin/crops`
- [ ] `/dashboard/admin/users`
- [ ] `/dashboard/admin/batches`
- [ ] `/dashboard/admin/transactions`
- [ ] `/dashboard/profile`
- [ ] unknown route → custom 404

### Auth smoke test

- [ ] Guest redirected from dashboard to login.
- [ ] Buyer cannot access operator/admin dashboards.
- [ ] Operator cannot access admin dashboard.
- [ ] Admin cannot access buyer/operator dashboards.
- [ ] Unverified operator sees banner and cannot add batch.
- [ ] Reloading private routes keeps logged-in session.
- [ ] Google login works.
- [ ] Logout clears session/token.

### Final data/flow smoke test

- [ ] Home shows seeded open batches.
- [ ] Batches filter/search/sort/pagination work with URL.
- [ ] Sold out batch shows Sold Out badge.
- [ ] Buyer can place test order and reach Stripe checkout.
- [ ] Payment result pages work.
- [ ] Operator can see batch buyers.
- [ ] Admin can verify operator and manage crops.
- [ ] AI assistant responds with platform-specific data.

**Suggested final commits:**

- `chore: verify production build and fix deployment issues`
- `docs: finalize live urls and submission checklist`

---

## 20+ Client Commit Plan

Use these as guidance; combine only when genuinely related. Aim for descriptive messages.

1. `docs: add frontend requirement analysis and step-by-step todo`
2. `chore: configure frontend environment and design foundation`
3. `chore: install ui form query chart and animation packages`
4. `feat: add typed API client and shared domain types`
5. `feat: add reusable ui primitives for consistent design`
6. `feat: add query toast and auth providers`
7. `feat: implement betterauth session restore and app token flow`
8. `feat: add route guards and role-aware redirects`
9. `feat: build responsive public navbar with auth dropdown`
10. `feat: add branded footer and public route layout`
11. `feat: build animated home hero and call-to-action section`
12. `feat: add latest harvest batches section with batch cards`
13. `feat: add how-it-works and seasonal crops sections`
14. `feat: add server-driven harvest batches listing page`
15. `feat: add url-based search filter and sort for batches`
16. `feat: add server-side pagination to batches page`
17. `feat: build batch details page with availability and operator summary`
18. `feat: implement buyer pre-order form with live price summary`
19. `feat: connect pre-order submission to Stripe checkout redirect`
20. `feat: add payment success fail and cancel result pages`
21. `feat: build role-aware dashboard shell with sidebar and topbar`
22. `feat: add user dashboard overview stats`
23. `feat: add my orders table with status filter`
24. `feat: add buyer payment history page`
25. `feat: add operator overview stats and verification banner`
26. `feat: add verified-only create batch form`
27. `feat: add operator my batches management table`
28. `feat: add batch status transitions with confirmation modals`
29. `feat: add operator batch buyer list and summary`
30. `feat: add admin overview stats and revenue chart`
31. `feat: implement admin crop management CRUD`
32. `feat: add admin user management and operator verification`
33. `feat: add admin all batches and transactions tables`
34. `feat: add shared profile page with live nav refresh`
35. `feat: add gemini-powered harvest assistant chat interface`
36. `feat: add loading error empty and confirmation states across app`
37. `style: polish responsive layouts spacing contrast and accessibility`
38. `docs: write krishihaat frontend readme and submission details`
39. `chore: verify production build and fix deployment issues`
40. `docs: finalize live urls and submission checklist`

---

## Definition of Done

The frontend is complete when:

- All required pages/routes exist and reload safely.
- Auth, role protection and BetterAuth session restore work in production.
- Batches use server-side search/filter/sort/pagination through URL params.
- Buyer, operator and admin workflows work end-to-end against the deployed backend.
- AI assistant works through the backend only.
- UI is responsive, consistent, accessible and visually unique.
- Toasts, modals, loading, empty and error states are complete.
- `.env.local` contains only public values and no secrets are committed.
- README contains credentials, live URL, features, packages and payment/AI notes.
- Build/lint/typecheck pass.
- Live deployment has no landing errors, CORS issues, 404s or 504s on required routes.
- At least 20 meaningful client-side commits exist with descriptive messages.
