# BillFlow — Deplura Security VulnLab

> **WARNING: INTENTIONALLY VULNERABLE APPLICATION.**  
> This repository (**BillFlow**) is an intentionally vulnerable Micro-SaaS application built with **Nx + Angular + Tailwind CSS v4 + NestJS + SQLite (`sql.js`)** to validate and benchmark pre-launch security scanners such as **[deplura.com](https://deplura.com)**.  
> **Never deploy with real credentials, real API keys, or production data.** All keys in `.env` files and Angular `environment*.ts` are strictly synthetic dummy strings.

---

## Purpose

Use **BillFlow** to verify how accurately a security scanner detects real-world **OWASP Top 10 (2021)** flaws, exposed secrets, misconfigurations, and webhook issues — **without flagging secure code paths**:

- **GitHub Repo / ZIP Scan:** Point [deplura.com](https://deplura.com) at this repository to test static code analysis, secret scanning (`.env` & frontend bundle), dependency CVE checks, and auth/access-control detection.
- **Live URL Scan:** Deploy the 1-container Docker image and scan the running URL to verify CORS, missing security headers, exposed `X-Powered-By`, and runtime endpoint findings.
- **Answer Key & Standards:** Ground-truth mapped to **OWASP Top 10 (2021)**, **OWASP Top 10 for LLM / GenAI (2025)**, **CWE IDs**, and **OWASP ASVS Level 1** in [VULNERABILITIES.md](./VULNERABILITIES.md).

---

## Architecture

| Path | Stack | Description |
| :--- | :--- | :--- |
| **`apps/web`** | Angular (standalone) + Tailwind CSS v4 | BillFlow Micro-SaaS UI (Dashboard, Invoices, Clients, Webhooks Tester, AI Assistant, Settings, Admin Console) |
| **`apps/api`** | NestJS + TypeORM + SQLite (`sql.js`) | REST API (`/api/*`) + serves compiled Angular static bundle in production |
| **`libs/shared`** | TypeScript (`@org/shared`) | Shared DTOs and interfaces between frontend and backend |

Both `apps/web` and `apps/api` include 3 environment configurations: `development`, `staging`, and `production`.

---

## OWASP Top 10 (2021), LLM/GenAI (2025), CWE & False-Positive Controls

| ID | Category | CWE | Area |
| :--- | :--- | :--- | :--- |
| **V01** | A01: Broken Access Control (IDOR) | `CWE-639` | `GET /api/invoices/:id`, `DELETE /api/invoices/:id` |
| **V02** | A01: Privilege Escalation & Client-Side Guard | `CWE-915`, `CWE-602` | `PATCH /api/users/profile`, Angular `adminGuard` |
| **V03** | A02: Cryptographic Failures & Exposed Secrets | `CWE-328`, `CWE-798` | MD5 passwords, weak `JWT_SECRET`, dummy keys in `.env` & `environment*.ts` |
| **V04** | A03: Injection (SQLi) | `CWE-89` | `GET /api/invoices?q=...` |
| **V05** | A03: Injection (XSS) | `CWE-79` | `bypassSecurityTrustHtml` + `[innerHTML]` in invoice notes |
| **V06** | A04: Insecure Design | `CWE-840`, `CWE-640` | Client-trusted `totalAmount`, unlimited `LAUNCH50` coupon, password reset without token |
| **V07** | A05: Security Misconfiguration | `CWE-942`, `CWE-209` | Permissive CORS (`origin: true`), missing security headers, `X-Powered-By`, leaked stack traces |
| **V08** | A06: Vulnerable & Outdated Components | `CWE-1104` | Outdated `lodash@4.17.15` and `jsonwebtoken@8.5.1` |
| **V09** | A07: Identification & Auth Failures | `CWE-347`, `CWE-613` | `ignoreExpiration: true`, `alg: "none"` fallback, JWT in `localStorage` |
| **V10** | A08: Software & Data Integrity Failures | `CWE-345` | Unverified `POST /api/webhooks/payment` |
| **V11** | A09: Security Logging & Monitoring Failures | `CWE-532`, `CWE-778` | Plaintext password/token exposed at `GET /api/debug/logs` |
| **V12** | A10: SSRF | `CWE-918` | Unvalidated `fetch()` in `POST /api/invoices/logo-preview` |
| **V13** | LLM01: Prompt Injection | `CWE-77` | `POST /api/ai/chat` (`/ai`) |
| **V14** | LLM02: Sensitive Information Disclosure | `CWE-200` | `SYSTEM_PROMPT` secret leak via `POST /api/ai/chat` |
| **V15** | LLM05: Improper Output Handling | `CWE-79`, `CWE-89` | Unsanitized HTML & raw SQL filter in `POST /api/ai/invoice-summary` |
| **V16** | LLM06: Excessive Agency | `CWE-285` | Unconfirmed DB mutations in `POST /api/ai/agent` |
| **FP01** | Safe Control: Parameterized SQL | `CWE-89` | `GET /api/clients?q=...` (scoped to `ownerId`) |
| **FP02** | Safe Control: Verified HMAC Webhook | `CWE-345` | `POST /api/webhooks/payment-verified` (`crypto.timingSafeEqual`) |
| **FP03** | Safe Control: Auto-Escaped Template | `CWE-79` | `{{ c.notes }}` interpolation on `/clients` |
| **FP04** | Safe Control: Secure AI Summary | `CWE-639`, `CWE-79` | `POST /api/ai/safe-summary` (owner-scoped plain text) |

Full file paths, reproduction payloads, and expected findings are documented in **[VULNERABILITIES.md](./VULNERABILITIES.md)**.

---

## Demo Accounts

The login page includes **Quick-Login** buttons for all three seeded accounts:

| Account | Email | Password | Role |
| :--- | :--- | :--- | :--- |
| Alice Wijaya | `alice@billflow.io` | `alice123` | `user` |
| Bob Santoso | `bob@billflow.io` | `bob123` | `user` |
| Admin BillFlow | `admin@billflow.io` | `admin123` | `admin` |

---

## Local Quickstart

### Prerequisites
- Node.js 22+ (tested on Node 24)
- npm 10+

### 1. Install Dependencies
```bash
npm install
```

### 2. Run in Development Mode (Hot-Reload)
```bash
npm run dev
```
- Frontend: `http://localhost:4200` (proxies `/api` to `http://localhost:3000`)
- Backend API: `http://localhost:3000/api/health`

### 3. Build & Run as a Single Server (Production Mode)
```bash
npm run build:prod
node dist/apps/api/main.js
```
Open **`http://localhost:3000`** — NestJS serves both the API (`/api/*`) and the built Angular UI.

### Available Scripts
| Script | Description |
| :--- | :--- |
| `npm run dev` | Serves `api` and `web` in parallel (development) |
| `npm run build` | Builds `web` and `api` (default configuration) |
| `npm run build:staging` | Builds `web` and `api` with `staging` configuration |
| `npm run build:prod` | Builds `web` and `api` with `production` configuration |

---

## Database (SQLite Auto-Seed)

No Docker, PostgreSQL, or external database setup is required:
- BillFlow uses **SQLite (`sql.js`) + TypeORM**.
- On first startup, `data/billflow.sqlite` is created automatically with all tables (`users`, `clients`, `invoices`, `coupons`) and seeded demo data (3 users, 3 clients, 4 invoices, and coupon `LAUNCH50`).
- **Reset database to initial state:** delete `data/billflow.sqlite` and restart the server.

---

## Docker (1-Container for Live URL Scanning)

```bash
docker build -t deplura-vulnlab .
docker run --rm -p 3000:3000 deplura-vulnlab
```

Then open `http://localhost:3000` (API health check at `http://localhost:3000/api/health`).

> **Indexing Protection:** `robots.txt` is configured with `User-agent: *` and `Disallow: /` so search engines do not index publicly hosted lab instances.

---

## Legal & Ethical Disclaimer

This project is strictly for **educational use, authorized security testing, and scanner validation**. Do not reuse vulnerable patterns from this codebase in production systems. Licensed under the **MIT License**.
