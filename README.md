<div align="center">

<img src="./public/favicon.svg" alt="LexiPair green spiral icon" width="88" height="88" />

# LexiPair

**Structured Language Learning & Goal-Aligned Peer Practice Studio**

*Turkish · English · German · Russian — Guided CEFR A1–B1 Curriculum, Inline Sentence Corrections, Spaced Repetition & Mission-Locked Practice Rooms*

[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=111827)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vercel Ready](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)](https://vercel.com/)

</div>

---

## Overview

**LexiPair** combines structured short-form language units with goal-aligned conversation practice across four languages (**Turkish, English, German, and Russian**). Instead of unstructured small talk, every practice room and community writing prompt is anchored to a specific curriculum unit, grammar rule, and target phrase checklist.

### Core Capabilities

- **Structured 4-Step Curriculum (`TR` / `EN` / `DE` / `RU`)**: Concise grammar briefs, audio-enabled vocabulary cards (Web Speech API), contextual dialogues, and interactive quizzes (multiple-choice, fill-in-the-blank, and sentence builder).
- **Mission-Anchored Practice Rooms**: Instant unit-locked AI speaking partner (via server-side Gemini API) alongside optional real-time Firestore learner rooms, complete with live target-phrase tracking.
- **Inline Word-Level Diff Corrections**: Deterministic Unicode-safe LCS word diff engine (`Turkish`, `German`, and `Russian Cyrillic` aware) for both peer chat messages and asynchronous community writing exercises.
- **Personal Notebook & SM-2 Spaced Repetition**: Bookmark phrases from lessons, chat corrections, or automatically captured missed quiz questions into an adaptive flashcard deck with retention analytics.
- **Progress Analytics & Daily Goals**: 30-day study time bar charts, cumulative unit timelines, cross-language proficiency radar, streak tracking, rapid-fire stale unit recaps, and customizable daily minute goals (`10 / 20 / 30 min`).
- **Guest Mode & Cloud Sync**: Works immediately offline/in-browser with zero backend setup, and seamlessly upgrades to Firebase Auth + Cloud Firestore + private server-signed Firebase Storage when configured via `.env`.
- **Responsive Web & Mobile Experience**: Light and dark study themes (`Night Study Studio`), safe-area viewport support (`viewport-fit=cover`), `dvh` mobile-safe modals/chat, reduced-motion accessibility, and bilingual UI (`TR` / `EN`).

---

## Architecture

LexiPair follows **Clean Architecture** and **SOLID** principles with strict inward dependency boundaries:

```mermaid
flowchart LR
  Presentation["Presentation Layer<br/>(React UI, Layouts, i18n)"] --> Application["Application Layer<br/>(Hooks, Use Cases, DI Container)"]
  Application --> Domain["Domain Layer<br/>(Types, Ports, Pure Engines)"]
  Infrastructure["Infrastructure Layer<br/>(Firebase, HTTP Tutor, Private Storage, Speech)"] -. implements .-> Domain
  Application --> Infrastructure
  Infrastructure --> API["Vercel Serverless API (/api/*)<br/>Shared Core (/server/*)"]
  API --> Gemini["Gemini API<br/>(Server-only GEMINI_API_KEY)"]
  API --> Storage["Private Firebase Storage<br/>(Server-only V4 Signed URLs)"]
```

### Project Structure

```text
lexipair/
├── api/                          # Vercel Serverless Function entrypoints
│   ├── health.ts                 # GET  /api/health
│   ├── storage/signed-url.ts     # POST /api/storage/signed-url (private GCS/Firebase Storage)
│   └── tutor/
│       ├── reply.ts              # POST /api/tutor/reply
│       └── feedback.ts           # POST /api/tutor/feedback
├── server/                       # Shared backend core (reused by Vercel & local Express dev server)
│   ├── config/env.ts             # Strictly server-side .env parser & validator
│   ├── domain/                   # ApiError hierarchy, payload sanitization, path/MIME guards
│   ├── infrastructure/           # Gemini client singleton, Firebase RS256 token verifier, GCS V4 signer
│   ├── services/                 # Tutor & private storage application services
│   ├── http/                     # Memory-bounded sliding-window rate limiter & unified HTTP adapter
│   └── devServer.ts              # Local Express + Vite middleware dev server
├── src/
│   ├── domain/                   # Pure business logic (zero React/Firebase/browser dependencies)
│   │   ├── types/                # Entities & value objects
│   │   ├── constants/            # Shared language metadata, CEFR levels, goals, motion tokens
│   │   ├── ports/                # Dependency Inversion interfaces (Auth, Repository, Tutor, Storage, Speech)
│   │   └── engine/               # Pure deterministic engines + unit tests (SRS, LCS diff, analytics, etc.)
│   ├── application/              # Use-case hooks & composition root
│   │   ├── hooks/                # useWorkspaceState, useQuizSession, useTheme, useUiLanguage, useNowTick
│   │   └── services/             # appContainer.ts (Dependency Injection wiring)
│   ├── infrastructure/           # Concrete adapters
│   │   ├── config/env.ts         # Env-only VITE_FIREBASE_* config loader (zero hardcoded secrets)
│   │   ├── firebase/             # Lazy Firebase app, Auth adapter, Firestore repository, PII-free errors
│   │   ├── storage/              # Browser localStorage adapter & private server-signed storage adapter
│   │   ├── ai/                   # AbortController-aware HTTP tutor client
│   │   ├── speech/               # Web Speech synthesis adapter with unmount cleanup
│   │   └── data/                 # Structured 4-language curriculum & static Vite-bundled media assets
│   ├── presentation/             # React UI layer
│   │   ├── i18n/                 # Bilingual Turkish / English copy catalog
│   │   └── components/           # Feature-sliced UI (common, layout, landing, auth, learn, practice, community, notebook, profile)
│   ├── App.tsx                   # Thin composition root with React.lazy + Suspense code splitting
│   ├── main.tsx                  # React 19 StrictMode entrypoint
│   └── index.css                 # Tailwind CSS v4 tokens & high-contrast dark theme mappings
├── public/                       # Static icon assets (favicon.svg, logo-mark.svg, PNGs, manifest) & theme-init.js
├── firestore.rules               # Default-deny Cloud Firestore security rules
├── storage.rules                 # Default-deny Firebase Storage security rules (owner-only, 5MB, MIME allowlist)
├── tests/                        # Security rules & backend validation/signer/rate-limiter test suites
├── vercel.json                   # Vercel SPA rewrites, security headers, CSP & immutable asset caching
├── eslint.config.mjs             # ESLint 10 Flat Config (TS, React Hooks, React Refresh, Firebase Rules)
└── .env.example                  # Documented environment variable template
```

### Engineering & Optimization Highlights

- **DRY & Design Patterns**: Repository Pattern (`FirestoreLearningRepository`), Adapter/Gateway Pattern (`FirebaseAuthAdapter`, `HttpTutorAdapter`, `PrivateStorageAdapter`, `WebSpeechAdapter`), Composition Root (`appContainer.ts`), and Strategy-driven shared quiz rendering (`useQuizSession` + `QuizQuestionRenderer`).
- **Performance & Memory Management**:
  - Route/tab-level `React.lazy` + `Suspense` code splitting and Vite `manualChunks` separating `vendor-react`, `vendor-charts`, `vendor-firebase`, `vendor-motion`, and `vendor-icons`.
  - `AbortController` request timeouts and cancellation on component unmount or room switches.
  - Visibility-aware timers (`useNowTick`) that pause background intervals when the browser tab is hidden.
  - Debounced Firestore profile writes with in-memory document-existence tracking to minimize read/write operations.
  - `React.memo`, `useMemo`, and $O(1)$ `Set` lookups for saved vocabulary state; `speechSynthesis.cancel()` on view unmount.

---

## Security & Secret Management

All credentials and sensitive endpoints are managed **exclusively via environment variables (`.env`)** and are never committed to source control.

1. **Server-Only AI & Private Firebase Storage Secrets (NO `VITE_` prefix)**:
   - `GEMINI_API_KEY` and `GEMINI_MODEL` are accessed strictly inside `/api/tutor/*` serverless functions.
   - `FIREBASE_PROJECT_ID`, `FIREBASE_STORAGE_BUCKET`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` stay strictly on the server inside `/api/storage/signed-url`.
   - `/api/storage/signed-url` cryptographically verifies the caller's Firebase ID Token (RS256 against Google's X.509 certificates), prevents path traversal, enforces a 5 MiB size limit and strict MIME allowlist, namespaces every object under `users/<uid>/`, and mints short-lived (5-minute) GCS V4 Signed URLs using Node's native `node:crypto`.
2. **Database & Storage Rules**:
   - `firestore.rules` enforces default-deny, owner-only private profiles, non-PII public discovery cards, parent-room membership gates on messages, bounded array lengths, and server-timestamp integrity.
   - `storage.rules` enforces default-deny, owner-only `users/{userId}/**` isolation, 5 MiB max object size, and strict MIME allowlists.
3. **API & HTTP Hardening**:
   - Sliding-window per-IP rate limiting with automatic bucket pruning and `128 KiB` JSON body caps.
   - Production Vercel headers (`HSTS`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `COOP: same-origin-allow-popups`, and strict `Content-Security-Policy` without `'unsafe-inline'` scripts).
   - Sanitized Firestore error handling that never logs user emails or provider PII.

---

## Getting Started

### Prerequisites

- **Node.js** `>= 20.19.0` (recommended: Node 22 or 24 LTS)
- **npm** `>= 10`

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in the values you need:

```bash
cp .env.example .env.local
```

| Variable | Scope | Required | Description |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | Server-only | Optional (for AI Partner/Feedback) | Google Gemini API key used strictly by `/api/tutor/*` |
| `GEMINI_MODEL` | Server-only | Optional | Model ID override (default: `gemini-3-flash-preview`) |
| `ALLOWED_ORIGIN` | Server-only | Optional | Allowed CORS origin in production (e.g., `https://lexipair.vercel.app`) |
| `FIREBASE_PROJECT_ID` | Server-only | Optional (Private Storage) | Firebase project ID for server-side ID token verification |
| `FIREBASE_STORAGE_BUCKET` | Server-only | Optional (Private Storage) | Private Firebase Storage bucket name (never exposed in client bundle) |
| `FIREBASE_CLIENT_EMAIL` | Server-only | Optional (Private Storage) | Service account client email for V4 Signed URLs |
| `FIREBASE_PRIVATE_KEY` | Server-only | Optional (Private Storage) | Service account PEM private key (use `\n` for newlines in single-line env) |
| `VITE_FIREBASE_API_KEY` | Client | Optional (Cloud Auth/DB) | Firebase Web API key (leave empty to run in Guest Mode) |
| `VITE_FIREBASE_AUTH_DOMAIN` | Client | Optional (Cloud Auth/DB) | Firebase Auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Client | Optional (Cloud Auth/DB) | Firebase project ID |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Client | Optional (Cloud Auth/DB) | Firebase messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Client | Optional (Cloud Auth/DB) | Firebase Web app ID |
| `VITE_FIREBASE_DATABASE_ID` | Client | Optional | Named Firestore database ID (omit for `(default)`) |
| `VITE_PRIVATE_STORAGE_ENABLED` | Client | Optional | Set `"true"` to enable `/api/storage/signed-url` integration |

> **Guest Mode:** You can run LexiPair locally with **zero** `.env` configuration—the curriculum, quizzes, notebook SRS, analytics, and local workspace persistence work out of the box.

### 3. Run Locally

```bash
# Full-stack dev server (Vite frontend + local /api/* routes)
npm run dev

# Frontend only (without API server)
npm run dev:client
```

Open `http://localhost:3000` in your browser.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts local Express + Vite development server with `/api/*` routes |
| `npm run dev:client` | Starts Vite frontend dev server only |
| `npm run build` | Type-checks with TypeScript and builds optimized production bundle into `dist/` |
| `npm run preview` | Previews the production build locally |
| `npm run typecheck` | Runs strict TypeScript validation (`tsc --noEmit`) |
| `npm run lint` | Runs ESLint 10 Flat Config across `src/`, `server/`, `api/`, `tests/`, and `firestore.rules` |
| `npm run lint:fix` | Auto-fixes safe ESLint issues |
| `npm test` | Executes all domain engine, Firestore/Storage rules, and server security unit tests |
| `npm run check` | Full CI gate: `typecheck` → `lint` → `test` → `build` |

---

## Deploying to Vercel

LexiPair is preconfigured for zero-friction deployment on **Vercel** (`vercel.json` + `/api/**/*.ts` Serverless Functions).

### Option A: Vercel Dashboard (Recommended)

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the repository in the [Vercel Dashboard](https://vercel.com/new).
3. Keep the auto-detected **Vite** preset (`Build Command: npm run build`, `Output Directory: dist`).
4. Add your environment variables under **Project Settings → Environment Variables** (keep `GEMINI_API_KEY` and `FIREBASE_PRIVATE_KEY` / `FIREBASE_STORAGE_BUCKET` strictly server-side without the `VITE_` prefix).
5. Deploy! Vercel builds the static SPA bundle and deploys `/api/health`, `/api/tutor/reply`, `/api/tutor/feedback`, and `/api/storage/signed-url` as Serverless Functions automatically.

### Option B: Vercel CLI

```bash
npm i -g vercel
vercel
# Deploy to production:
vercel --prod
```

### Deploying Firebase Security Rules (Optional)

If you connect your own Firebase project, deploy both rule sets using the Firebase CLI:

```bash
firebase deploy --only firestore:rules,storage
```

---

## Testing & Verification

Run the complete verification pipeline before pushing or deploying:

```bash
npm run check
```

This runs:
1. Strict TypeScript type-checking (`tsc --noEmit`)
2. Full ESLint Flat Config linting (TypeScript, React Hooks, React Refresh, and Firebase Security Rules)
3. Domain engine, Firestore/Storage rules, GCS V4 signer, payload validation, and rate-limiter unit tests
4. Production Vite build with bundle chunking

---

## License

This project is licensed under the **MIT License**.
