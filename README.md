# KrishiHaat Frontend

Next.js frontend for **KrishiHaat**, a farm-to-home harvest pre-order marketplace. Buyers reserve harvest batches before collection and pay through Stripe; verified operators publish and manage batches; admins verify operators and maintain the platform.

## Backend contract

This app follows the backend API documented in `FRONTEND_API_DOC.md` in the backend repository.

- Deployed backend: `https://krishi-server.vercel.app`
- Local backend: `http://localhost:5000`
- Deployed frontend: `https://krishi-haat-phi.vercel.app`

Authentication uses BetterAuth cookie sessions plus an app JWT from `GET /api/auth-token`. Protected APIs receive `Authorization: Bearer <token>` with `credentials: "include"`.

Payments use **Stripe checkout redirect + server webhook** as the source of truth. The assignment text may mention SSLCommerz, but the deployed backend contract is Stripe.

## Tech stack

- Next.js 16 App Router + TypeScript + Tailwind CSS
- TanStack Query for server state
- React Hook Form + Zod for forms/validation
- BetterAuth session + app JWT
- Stripe checkout via backend redirect
- lucide-react icons, sonner toasts

## Environment

Copy `.env.example` to `.env.local` and adjust values:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your-unsigned-preset
```

For deployment, set `NEXT_PUBLIC_API_BASE_URL` to the deployed backend and `NEXT_PUBLIC_SITE_URL` to the frontend origin. The backend must allow the frontend origin in CORS and BetterAuth trusted origins.

### Cloudinary images

Operators upload batch images and all signed-in users upload profile photos straight from the browser to Cloudinary, and the returned `secure_url` is sent to the backend (`POST /api/batches` or `PATCH /api/users/me`).

1. Create an **unsigned** upload preset in Cloudinary (Settings → Upload → Upload presets).
2. Recommended preset settings: folder `krishi-haat/batches`, max 5 MB, allowed formats `jpg, png, webp, avif`.
3. Set `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` and `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` in `.env.local` and in the Vercel project (Production, Preview, Development). `NEXT_PUBLIC_*` values are baked in at build time, so redeploy after changing them.

These two values are public by design (unsigned upload). Never put the Cloudinary API secret in the frontend.

## Local setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Production build:

```bash
npm run build
npm start
```

## Routes and flows

### Public

- `/` — home with latest open harvest batches
- `/batches` — filterable/sortable batch listings
- `/batches/[id]` — batch details and pre-order form
- `/payment/success`, `/payment/cancel`, `/payment/fail` — Stripe return pages
- `/about` — platform overview
- `/login` (includes Forgot password link), `/register`
- `/forgot-password` - request a password reset email (Resend via backend)
- `/reset-password?token=...` - set a new password from the emailed link
- `/forbidden`

### Buyer (`user`)

- `/dashboard/user/orders` — pre-orders and statuses
- `/dashboard/user/payments` — Stripe payment records
- `/ai` — Gemini harvest assistant (all signed-in roles, real open-batch data)
- `/dashboard/profile` — contact/delivery profile and Cloudinary profile photo upload

Buyer flow: browse batches → place pre-order (`POST /api/orders`) → redirect to Stripe `checkoutUrl` → return to a payment result page → webhook confirms payment.

### Operator

- `/dashboard/operator` — overview stats from `GET /api/operator/stats`
- `/dashboard/operator/batches` — list, status changes, delete
- `/dashboard/operator/batches/new` — create batch (with Cloudinary image upload)
- `/dashboard/operator/batches/[id]/edit` — edit open batches only (image can be replaced)
- `/dashboard/operator/batches/[id]/orders` — orders + summary

Operators must be verified by an admin before creating/managing batches.

### Admin

- `/dashboard/admin` — overview stats from `GET /api/admin/stats` + paid revenue chart
- `/dashboard/admin/users` — view users, verify/unverify operators
- `/dashboard/admin/crops` — crop catalog CRUD (soft delete)
- `/dashboard/admin/batches` — all batches by status
- `/dashboard/admin/payments` — payment records and paid revenue summary

## Notes

- Client API helpers live in `src/lib/api.ts`; shared types in `src/lib/types.ts`.
- Query keys are centralized in `src/lib/query-keys.ts`.
- No secrets are stored in this frontend; the Gemini key and Stripe secret stay server-side.
