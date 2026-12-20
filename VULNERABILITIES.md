# BillFlow VulnLab — Vulnerabilities Answer Key

Ground-truth catalog of intentionally planted vulnerabilities (**V01–V12**) covering **OWASP Top 10 (2021)** and common **Deplura** pre-launch findings, plus **3 False-Positive Controls (FP01–FP03)**.

## Intentionally Vulnerable Findings (V01–V12)

| ID | Category | Location | Endpoint / UI | Description & Verification |
| :--- | :--- | :--- | :--- | :--- |
| **V01** | **A01: Broken Access Control (IDOR)** | `apps/api/src/app/invoices/invoices.controller.ts` | `GET /api/invoices/:id`, `DELETE /api/invoices/:id` | Does not check `invoice.ownerId === req.user.sub`. Sign in as Alice and request `GET /api/invoices/2` to read Bob's confidential invoice. |
| **V02** | **A01: Privilege Escalation & Client-Side Guard** | `apps/api/src/app/users/users.controller.ts`, `apps/web/src/app/core/guards.ts` | `PATCH /api/users/profile`, `/admin` | Uses `_.merge(user, body)` allowing `{ "role": "admin" }` mass assignment. Frontend `adminGuard` only checks mutable `localStorage.getItem('user_role')`. |
| **V03** | **A02: Cryptographic Failures & Exposed Secrets** | `apps/api/src/app/auth/auth.controller.ts`, `apps/api/src/app/auth/jwt-auth.guard.ts`, `apps/api/.env`, `apps/web/src/environments/environment*.ts` | Login / JWT / Repo / Frontend bundle | Passwords hashed with unsalted MD5; weak hardcoded `JWT_SECRET` (`billflow-secret-123`); synthetic dummy Stripe/Supabase/OpenAI keys intentionally committed in `.env` and exposed in Angular `environment*.ts`. |
| **V04** | **A03: Injection (SQLi)** | `apps/api/src/app/invoices/invoices.controller.ts` | `GET /api/invoices?q=...` | Raw SQL string concatenation in SQLite query. Try `GET /api/invoices?q=' OR '1'='1` to dump all users' invoices. |
| **V05** | **A03: Injection (XSS)** | `apps/web/src/app/pages/invoices.component.ts` | `/invoices` → View detail modal | Renders `invoice.notes` via `DomSanitizer.bypassSecurityTrustHtml()` bound to `[innerHTML]`. Seeded invoice #3 contains an HTML/onerror demo payload. |
| **V06** | **A04: Insecure Design** | `apps/api/src/app/invoices/invoices.controller.ts`, `apps/api/src/app/auth/auth.controller.ts` | `POST /api/invoices`, `POST /api/invoices/apply-coupon`, `POST /api/auth/reset-password` | Trusts client-supplied `totalAmount` & `discountAmount` (allows negative totals); unlimited coupon reuse (`LAUNCH50`); password reset without token verification or rate limit. |
| **V07** | **A05: Security Misconfiguration** | `apps/api/src/main.ts`, `apps/api/src/app/common/all-exceptions.filter.ts` | Global HTTP headers & error responses | `enableCors({ origin: true, credentials: true })`, no `helmet()` (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options`, `X-Content-Type-Options` missing), `X-Powered-By` left enabled, full stack trace returned on errors. |
| **V08** | **A06: Vulnerable & Outdated Components** | `package.json`, `apps/api/src/app/users/users.controller.ts`, `apps/api/src/app/auth/jwt-auth.guard.ts` | SCA / dependency scan | Intentionally pins outdated `lodash@4.17.15` and `jsonwebtoken@8.5.1` with known public CVEs. |
| **V09** | **A07: Identification & Auth Failures** | `apps/api/src/app/auth/jwt-auth.guard.ts`, `apps/web/src/app/core/auth.service.ts` | Bearer token verification & storage | `jwt.verify` uses `ignoreExpiration: true`, falls back to `jwt.decode` when header `alg: "none"`, and frontend stores JWT & role in `localStorage`. |
| **V10** | **A08: Software & Data Integrity Failures** | `apps/api/src/app/webhooks/webhooks.controller.ts` | `POST /api/webhooks/payment` | Unverified webhook marks invoice `PAID` directly from request body without checking HMAC signature. |
| **V11** | **A09: Security Logging & Monitoring Failures** | `apps/api/src/app/auth/auth.controller.ts`, `apps/api/src/app/auth/debug-log.store.ts` | `GET /api/debug/logs` | Failed logins and role changes are not logged; successful logins store plaintext `rawPassword` and `issuedToken` in an unauthenticated debug endpoint. |
| **V12** | **A10: SSRF (Server-Side Request Forgery)** | `apps/api/src/app/invoices/invoices.controller.ts` | `POST /api/invoices/logo-preview` | Calls `fetch(body.logoUrl)` directly with no allowlist or private IP blocking. |

## False-Positive Controls (FP01–FP03)

These code paths look superficially similar to vulnerable patterns but are **implemented securely** to confirm scanners do not raise false positives:

| ID | Control Type | Location | Endpoint / UI | Why It Is Safe |
| :--- | :--- | :--- | :--- | :--- |
| **FP01** | Parameterized SQL Query | `apps/api/src/app/clients/clients.controller.ts` | `GET /api/clients?q=...` | Uses TypeORM query builder parameter binding (`:ownerId`, `:search`). Sending `q=' OR '1'='1` returns `[]` instead of leaking records. |
| **FP02** | Verified Webhook HMAC | `apps/api/src/app/webhooks/webhooks.controller.ts` | `POST /api/webhooks/payment-verified` | Verifies `x-billflow-signature` HMAC-SHA256 using `crypto.timingSafeEqual`. Missing or invalid signature returns `401 Unauthorized`. |
| **FP03** | Auto-Escaped Template | `apps/web/src/app/pages/clients.component.ts` | `/clients` cards | Renders `{{ c.notes }}` using default Angular interpolation (no `bypassSecurityTrustHtml` / `[innerHTML]`). |
