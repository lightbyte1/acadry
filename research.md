## What this project is (mental model)
This repo is a **multi-tenant SaaS** built with **Next.js (App Router)** + **next-intl** for i18n, **Supabase OTP auth** for sign-in, and **Tanstack React Query** for client-side fetching in the dashboard. Tenants are resolved via **subdomain rewriting** in middleware.

Core domain:
- **User** authenticates with **email OTP**
- After OTP verification, users must complete **onboarding** to set `users.full_name`
- Onboarding creates an **Organization**
- The authenticated **Dashboard** shows the user’s **Organizations**
- Inside an Organization, you can view its **Tenants / Platforms**
- Public tenant pages live under `/[locale]/t/[tenant]` and are reached via subdomain rewrite

---

## Repo structure (where to look)
### Routing / entry points (`src/app`)
- `src/app/[locale]/layout.tsx`
  - Validates locale with `next-intl`
  - Wraps the app in `CSRProviders` and `NextIntlClientProvider`
- `src/app/[locale]/(auth)/sign-in/page.tsx`
  - Client page that runs the multi-step sign-in flow
- `src/app/[locale]/onboarding/page.tsx` + `src/app/[locale]/onboarding/layout.tsx`
  - Client form UI (onboarding step component) with redirects on success
- `src/app/[locale]/(dashboard)/layout.tsx`
  - Server layout that checks auth + profile using `getInitialAuthState()`
  - Redirects to `/sign-in` when missing
- Dashboard pages (mostly server placeholders but wired to data):
  - `src/app/[locale]/(dashboard)/dashboard/page.tsx` (dashboard root)
  - `src/app/[locale]/(dashboard)/dashboard/org/page.tsx` and `.../org/[orgId]/page.tsx`
  - `src/app/[locale]/(dashboard)/dashboard/platforms/page.tsx`
  - `src/app/[locale]/(dashboard)/dashboard/platforms/[tenantId]/layout.tsx` + `page.tsx`
  - `src/app/[locale]/(dashboard)/dashboard/platforms/[tenantId]/courses/page.tsx`
- Tenant public pages (subdomain-driven):
  - `src/app/[locale]/t/[tenant]/page.tsx`
  - `src/app/[locale]/t/[tenant]/courses/page.tsx`

### Middleware / route protection (`src/proxy.ts`, `src/config/routes`)
- `src/proxy.ts`
  - Implements subdomain extraction and rewrites tenant requests to `/{locale}/t/{subdomain}/...`
  - Runs i18n middleware first (`next-intl/middleware`)
  - Uses Supabase in middleware to decide redirects based on:
    - authentication status
    - whether `users.full_name` exists
- `src/config/routes/index.ts`
  - `onboardingProtectedRoutes = ["/dashboard"]` (must have `full_name`)
  - `authProtectedRoutes = ["/onboarding"]` (must be logged in)
  - `nonAuthRoutes = ["/sign-in", "/sign-up"]` (redirect away if already authed)

### UI layer (`src/components`)
Main patterns:
- `src/components/layouts/*` are page-shell layout components
- `src/components/providers/*` wrap app-level providers for client components
- `src/components/dashboard/*` contains dashboard-specific UI

Key files:
- `src/components/providers/CSRProviders.tsx`
  - Wraps children with `next-themes` + `QueryProvider`
- `src/components/providers/QueryProvider.tsx`
  - Creates the Tanstack `QueryClient`
- `src/components/layouts/DashboardLayout.tsx`
  - Chooses sidebar based on `useRouteType()` (`overview` vs `tenant`)
- `src/components/layouts/OnboardingLayout.tsx`
  - Onboarding centered layout

Dashboard navigation/data consumption:
- `src/components/dashboard/DashboardOverviewSidebar.tsx`
  - Uses `useUserOrganizations()` + `useUserTenants()` to build sidebar menus
- `src/components/dashboard/DashboardTenantSidebar.tsx`
  - Uses `TenantContext` + `useParams()` to build tenant-specific nav
- `src/components/dashboard/organizations/OrganizationsShow.tsx`
  - Uses `useUserOrganizations(user.id)`
- `src/components/dashboard/tenants/TenantsShow.tsx`
  - Uses `useOrganizationTenants(organizationId)`

### State / contexts (`src/contexts`)
- `src/contexts/dashboard/DashboardContext.tsx`
  - Holds `{ user, profile }` provided by dashboard server layout
- `src/contexts/dashboard/TenantContext.tsx`
  - Holds `{ tenant }` provided by `platforms/[tenantId]/layout.tsx`
- `src/contexts/auth/*` (mostly for the sign-in flow UI)
  - `SignInFlowContext` stores `targetEmail` between EmailStep and OtpStep
  - `MultistepContext` powers the step transitions

### Hooks (`src/hooks`)
Server/client fetching split:
- Dashboard sidebar data hooks:
  - `src/hooks/queries/orgs/index.tsx` (`useUserOrganizations`)
  - `src/hooks/queries/tenants/index.tsx` (`useUserTenants`, `useOrganizationTenants`)
- UI behavior hooks:
  - `src/hooks/shared/useRouteType.ts` (detects tenant routes by pathname substring)
  - `src/hooks/shared/useMultistep*` (wrapper around `MultistepContext`)

### Data access layers
#### Supabase client wrappers (`src/supabase/*`)
- `src/supabase/server.ts` uses `@supabase/ssr` with Next cookies (`next/headers`) for server components/actions
- `src/supabase/client.ts` creates a browser client (`createBrowserClient`)
- `src/supabase/middleware.ts` creates a Supabase server client for middleware

#### Server-side domain functions (`src/lib/server/*`)
- `src/lib/server/auth/getInitialAuthState.ts`
  - `supabase.auth.getUser()`
  - Fetches profile via `getUserProfile()` from `src/lib/server/profile.server.ts`
- `src/lib/server/auth/onboard.ts`
  - Reads current user via `supabase.auth.getUser()`
  - Updates `users.full_name`
  - Calls RPC `create_organization_with_owner` to create the Organization
- `src/lib/server/auth/signIn.ts`
  - `signInWithOtp({ email })`
  - sets `otp_next_allowed_at` cookie used to control resend cooldown
  - `verifyOtp(email, token)` uses `supabase.auth.verifyOtp({ type: "email" })`

- Organizations & tenants:
  - `src/lib/server/profile.server.ts` (`getUserProfile`, `updateProfile`)
  - `src/lib/server/organizations.server.ts`
    - `getUserOrganizations`
    - `getOrganizationWithTenants` (delegates to services)
  - `src/lib/server/tenants.server.ts`
    - `getUserTenants`, `getTenantsByOrganizationId`, `getTenantById`, `getTenantBySlug`

#### Client-side “fetcher” functions (`src/lib/client/*`)
These are called by React Query hooks:
- `src/lib/client/organizations.client.ts` -> `fetchUserOrganizations(userId)`
- `src/lib/client/tenants.client.ts`
  - `fetchUserTenants(userId)`
  - `fetchOrganizationTenants(organizationId)`

#### Services (`src/services/*`)
- `src/services/organizations.services.ts`
  - `getOrganizationWithTenants(getOrgById, getTenantsByOrgId, organizationId)`
  - Pure composition/business logic (no DB queries itself)

---

## End-to-end runtime flow (how requests behave)
### 1) Incoming request hits middleware (`src/proxy.ts`)
1. `next-intl` middleware runs first.
2. Middleware extracts subdomain from `host`.
3. If subdomain exists, the request is rewritten to:
   - `/{locale}/t/{subdomain}...`
4. For non-tenant “marketing / auth / app” routes, middleware enforces:
   - logged-in redirect logic for `nonAuthRoutes`
   - onboarding enforcement for `/dashboard` via `users.full_name`
   - auth enforcement for `/onboarding`

### 2) Next renders the matched route
- Global locale wrapper is `src/app/[locale]/layout.tsx`
- Client provider wrapper happens inside that layout via `CSRProviders`

---

## Sign-in and OTP flow (what happens in the UI)
Entry:
- `src/app/[locale]/(auth)/sign-in/page.tsx`
  - Renders `EmailStep` + `OtpStep` inside `SignInFlowProvider` + `MultistepProvider`

Step 1: Email (`src/components/auth/EmailStep.tsx`)
- User submits email via `react-hook-form` + `zod` schema (`src/schemas/auth/sign-in.schema.ts`)
- On submit:
  - calls server action `signIn(email, "saas")` from `src/lib/server/auth/signIn.ts`
  - that triggers `supabase.auth.signInWithOtp`
  - that sets cookie `otp_next_allowed_at`
  - stores `targetEmail` in `SignInFlowContext`
  - advances to OTP step via `multistep.nextStep()`

Step 2: OTP (`src/components/auth/OtpStep.tsx`)
- User enters OTP (6 digits)
- On submit:
  - calls `verifyOtp(targetEmail, data.otp)` from `src/lib/server/auth/signIn.ts`
  - if OK: `router.push("/dashboard")`
- Resend/cooldown:
  - `OtpStep` calls:
    - `POST /api/auth/request-otp` to resend and set cookie
    - `GET /api/auth/otp-next-allowed` to read cookie and compute remaining seconds

API routes:
- `src/app/api/auth/request-otp/route.ts` (resend + sets cookie)
- `src/app/api/auth/otp-next-allowed/route.ts` (reads cookie)

---

## Onboarding flow
Route:
- `src/app/[locale]/onboarding/page.tsx` + `src/app/[locale]/onboarding/layout.tsx`

UI:
- `src/components/onboarding/OnboardingStep.tsx`
  - uses `react-hook-form` + `zod` schema (`src/schemas/onboarding/onboarding.schema.ts`)
  - on submit calls server action `onboard(data)` from `src/lib/server/auth/onboard.ts`

Server logic (`src/lib/server/auth/onboard.ts`):
1. `supabase.auth.getUser()` to get current user
2. updates `users.full_name`
3. calls Supabase RPC `create_organization_with_owner`
4. redirects client to `/dashboard` on success

Why onboarding is required:
- middleware blocks access to `/dashboard` unless profile has `full_name`

---

## Dashboard flow (organizations and tenants)
### Auth gate
- `src/app/[locale]/(dashboard)/layout.tsx` (server)
  - calls `getInitialAuthState()` and redirects to `/sign-in` if missing user/profile

### Dashboard shell
- `src/components/layouts/DashboardLayout.tsx`
  - uses `useRouteType()`:
    - if tenant route: `DashboardTenantSidebar`
    - otherwise: `DashboardOverviewSidebar`
  - always renders `DashboardHeader`

### Where sidebar data comes from
- Organizations sidebar:
  - `DashboardOverviewSidebar` and `OrganizationsShow` both rely on React Query:
    - `useUserOrganizations(user.id)`
    - that uses `fetchUserOrganizations()` (Supabase browser client) in `src/lib/client/organizations.client.ts`
- Tenants sidebar:
  - same idea, using `useUserTenants(user.id)` and `fetchUserTenants()` from `src/lib/client/tenants.client.ts`
- Organization detail pages use server components:
  - `src/app/[locale]/(dashboard)/dashboard/org/[orgId]/page.tsx`
  - calls server function `getOrganizationWithTenants(orgId)` (through `src/services/organizations.services.ts`)

### Tenant route
- `src/app/[locale]/(dashboard)/dashboard/platforms/[tenantId]/layout.tsx`
  - server fetches `getTenantById(tenantId)`
  - provides it to the client sidebar via `TenantContext`

---

## Validation + i18n
- Validation:
  - Sign-in: `src/schemas/auth/sign-in.schema.ts`
  - OTP: `src/schemas/auth/otp.schema.ts`
  - Onboarding: `src/schemas/onboarding/onboarding.schema.ts`
- i18n:
  - locale setup in `src/app/[locale]/layout.tsx`
  - translation namespaces in `messages/*` (example: `messages/en/auth.json`)

---

## Notable inconsistencies / placeholders I saw (worth knowing)
1. `src/components/dashboard/DashboardNotificationsButton.tsx` renders `PopoverContent>Fuck</PopoverContent>` as a placeholder.
2. OAuth buttons exist visually, but OAuth sign-in logic is commented out/placeholder (example in `GoogleOauthButton.tsx`).
3. Tenant/org “courses” and tenant overview pages are placeholders with static text.
4. `src/contexts/dashboard/OrgContext.tsx` looks like it’s incorrectly copy/pasted:
   - it defines `OrgContext` but exports a `TenantProvider` and `useTenant()` from that context, which is confusing and may be unused.
5. `src/app/[locale]/onboarding/page.tsx` uses `useTranslations()` without a visible `use client` directive (this may break in Next if treated as a Server Component).

---

## How to work on this codebase efficiently (practical “where do I change X?”)
- Add/modify auth UI: `src/components/auth/*` + `src/contexts/auth/*` + server helpers in `src/lib/server/auth/*`
- Change OTP resend behavior/cooldown:
  - `src/lib/server/auth/signIn.ts`
  - `src/app/api/auth/request-otp/*`
  - `src/components/auth/OtpStep.tsx`
- Change onboarding fields or validation:
  - `src/schemas/onboarding/onboarding.schema.ts`
  - `src/components/onboarding/OnboardingStep.tsx`
  - server action `src/lib/server/auth/onboard.ts`
- Add new dashboard navigation:
  - Overview sidebar menu is built in `src/components/dashboard/DashboardOverviewSidebar.tsx`
  - Tenant sidebar menu is built in `src/components/dashboard/DashboardTenantSidebar.tsx`
- Add new dashboard data fetch:
  - If it’s dashboard-only and client-rendered:
    - add a `src/lib/client/*.client.ts` fetcher + a React Query hook in `src/hooks/queries/*`
  - If it’s needed in server components:
    - add to `src/lib/server/*` and (optionally) `src/services/*`

