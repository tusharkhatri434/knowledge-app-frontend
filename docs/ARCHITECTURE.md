# App Architecture & Integration Guide

## Overview

The app is a React Native / Expo application (SDK 54, file-based routing via Expo Router) backed by an Express.js REST API and MongoDB. The frontend currently runs on mock data; switching to real API calls requires one flag change.

---

## Module Structure

```
my-app/
  app/                        # Expo Router screens (file = route)
    index.tsx                 # Splash / router guard
    login.tsx                 # OTP authentication flow
    language.tsx              # Language picker
    role-select.tsx           # Advocate vs Client chooser
    register-advocate.tsx     # Advocate registration form
    register-client.tsx       # Client registration form
    (advocate)/
      (tabs)/                 # Tab bar (dashboard, cases, alerts)
        dashboard.tsx
        cases.tsx
        alerts.tsx
      add-case.tsx
      case-success.tsx
    (client)/
      dashboard.tsx

  src/
    modules/
      auth/
        authStore.ts          # Zustand — session, sendOtp, verifyOtp
      case/
        caseStore.ts          # Zustand — cases list, active case
      notifications/
        notificationStore.ts  # Zustand — notifications + unread count
      settings/
        settingsStore.ts      # Zustand — language preference

    services/
      api/
        apiClient.ts          # HTTP client (IS_MOCK_MODE flag lives here)
      mock/
        mockDatabase.ts       # MMKV-backed async store seeded from JSON
      repositories/
        authRepository.ts     # AuthService — dual mock / real path
        caseRepository.ts     # CaseService — dual mock / real path
        notificationRepository.ts
        lawyerRepository.ts

    mocks/                    # Seed JSON for the mock database
      advocates.json
      cases.json
      clients.json
      hearings.json
      notifications.json
      templates.json

    shared/
      theme/theme.ts          # COLORS, SPACING, SIZES, TYPOGRAPHY
      components/
        UIComponents.tsx      # Button, Input, Card, Chip, Avatar, Toast …
        BrandLogo.tsx

backend/
  src/
    index.js                  # Express server, mounts all 11 route modules
    db.js                     # In-memory seed data (fallback when no MongoDB)
    asyncDb.js                # Async data-access layer — routes to Mongoose
                              #   or in-memory depending on connection state
    config/
      database.js             # connectDB(), isMongoConnected(), newId()
    models/                   # Mongoose schemas (String _id)
      User.js  Advocate.js  Client.js  Case.js
      Hearing.js  Notification.js  Enquiry.js  FcmToken.js
    routes/                   # 11 Express route modules
      auth.js  advocate.js  cases.js  hearings.js
      client.js  lawyers.js  enquiries.js  notifications.js
      fcm.js  documents.js  admin.js
    middleware/
      auth.js                 # verifyToken, requireRole
```

---

## How Mock Data Works (Current State)

### The Flag

`src/services/api/apiClient.ts` — line 1:

```ts
const IS_MOCK_MODE = true;
```

When `true`, **every** repository method skips the HTTP call and reads from `MockDatabase` instead.

### Data Flow (Mock Mode)

```
Screen / Zustand store
  └─ Repository (AuthService, CaseService, …)
       └─ IS_MOCK_MODE === true
            └─ MockDatabase.ts
                 └─ MMKV storage (persisted on device)
                      └─ seeded from src/mocks/*.json on first launch
```

### MockDatabase

`src/services/mock/mockDatabase.ts` exposes async methods (`getAdvocates()`, `getCases()`, `createCase()`, etc.) that mirror what the real API returns. On first call it checks whether MMKV already has data; if not it copies from the JSON seed files. This means mock data survives app restarts but resets on a clean device.

### Repository Pattern

Each repository class (e.g. `CaseService`) has two branches per method:

```ts
static async getCases(): Promise<Case[]> {
  if (!IS_MOCK_MODE) {
    const data = await http.get('/cases');   // ← branch B (real backend)
    return data.cases || [];
  }
  await delay(600);
  return MockDatabase.getCases();             // ← branch A (mock)
}
```

`http` is the fetch wrapper exported from `apiClient.ts` (`http.get/post/put/delete`); it injects the `Authorization: Bearer <token>` header automatically once `setAuthToken()` has run.

The Zustand store calls the repository; it never knows which branch ran.

---

## Backend Architecture

### Data Access Layer

`backend/src/asyncDb.js` is the single source of truth for all DB operations inside routes. It checks `isMongoConnected()` at call time:

- **MongoDB connected** → delegates to Mongoose models (full persistence, indexes, aggregations).
- **No MongoDB** → delegates to the mutable in-memory arrays in `db.js` (data lives for the process lifetime only).

This means the server works without any external dependencies for local dev, and upgrades transparently when `MONGODB_URI` is set.

### Route Structure

All routes follow the same pattern:

```js
const ar = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

router.get('/something', verifyToken, requireRole('Advocate'), ar(async (req, res) => {
  const data = await db.getSomething(req.user.profileId);
  res.json({ data });
}));
```

`ar()` is a thin wrapper that forwards async errors to the Express error handler, avoiding unhandled promise rejections.

### Auth Flow

```
POST /v1/auth/send-otp   → stores OTP in OTP_STORE Map (in-memory)
POST /v1/auth/verify-otp → validates OTP, creates user if new,
                           returns access_token (7d) + refresh_token (30d)
POST /v1/auth/select-role → attaches role to user record
POST /v1/auth/refresh     → issues new access_token from refresh_token
POST /v1/auth/logout      → removes refresh_token from in-memory Set
```

JWT payload: `{ sub: userId, mobile, role, profileId }`.

### API Base URL

All endpoints are mounted at `/v1/*`:

| Module | Prefix |
|--------|--------|
| Auth | `/v1/auth` |
| Advocate | `/v1/advocate` |
| Cases | `/v1/cases` |
| Hearings | `/v1/hearings` |
| Client | `/v1/client` |
| Lawyers (public) | `/v1/lawyers` |
| Enquiries | `/v1/enquiries` |
| Notifications | `/v1/notifications` |
| FCM Tokens | `/v1/fcm` |
| Documents | `/v1/documents` |
| Admin | `/v1/admin` |

---

## Step-by-Step: Connecting Frontend to Real Backend

### 1. Start the backend

```bash
cd backend
cp .env.example .env          # edit MONGODB_URI if you have MongoDB
npm install
npm start
# Server → http://localhost:3000
```

Without editing `.env`, the server runs with the in-memory store (no MongoDB needed).

### 2. Set the API base URL in the frontend

`src/services/api/apiClient.ts` already picks a sensible dev URL automatically:

```ts
const getDevUrl = () => {
  if (Platform.OS === 'android') return 'http://10.0.2.2:3000/v1'; // Android emulator
  return 'http://localhost:3000/v1';                              // iOS simulator / web
};
const DEV_URL = getDevUrl();
const PROD_URL = 'https://api.yourdomain.com/v1';   // ← set your HTTPS prod URL
export const API_BASE_URL = __DEV__ ? DEV_URL : PROD_URL;
```

- **iOS simulator / web:** works as-is against `localhost:3000`.
- **Android emulator:** works as-is against `10.0.2.2:3000`.
- **Physical device:** replace the `DEV_URL` return value with your machine's LAN IP, e.g. `http://192.168.1.42:3000/v1` (a device cannot reach `localhost`).
- **Production:** set `PROD_URL` to your deployed HTTPS endpoint.

### 3. Flip the mock flag

In the same file, change:

```ts
const IS_MOCK_MODE = true;
```

to:

```ts
const IS_MOCK_MODE = false;
```

That single change routes all repository calls through the HTTP client instead of MockDatabase.

### 4. Verify auth headers

`apiClient.ts` reads the token from `expo-secure-store`. After `verifyOtp` succeeds the auth store calls `setAuthToken(token)`, which stores the JWT and attaches it as `Authorization: Bearer <token>` on every subsequent request. No other plumbing is needed.

### 5. Test the golden path

Use these seeded credentials (works in both mock and real-backend modes):

| Role | Mobile | OTP |
|------|--------|-----|
| Advocate | 1234599999 | 111111 |
| Advocate | 1234588888 | 111111 |
| Client | 1234500001 | 111111 |
| Client | 1234500002 | 111111 |

Any mobile starting with `12345` also works — it creates a new user on first OTP verify.

### 6. (Optional) Connect MongoDB

Set `MONGODB_URI` in `backend/.env`:

```
MONGODB_URI=mongodb://localhost:27017/legal-case-app
```

On next server start, `connectDB()` connects to Mongo and auto-seeds the database from the in-memory seed data if the collections are empty. All subsequent reads and writes go through Mongoose.

---

## Known Issues Fixed

| Location | Bug | Fix Applied |
|----------|-----|-------------|
| `app/login.tsx` | OTP active box not highlighted | The next-to-fill box is now always highlighted (orange ring + light fill) while on the OTP screen, with a stronger ring (`digitBoxCursorFocused`) when the input is actually focused — no longer dependent on the `onFocus` event firing |
| `app/index.tsx` | `/(advocate)/dashboard` instead of `/(advocate)/(tabs)/dashboard` | Corrected route string |
| `app/register-advocate.tsx` | Same route inconsistency | Corrected |
| `app/(advocate)/case-success.tsx` | Same route inconsistency | Corrected |
| `app/(advocate)/(tabs)/dashboard.tsx` | `/(advocate)/discovery` missing `(tabs)` segment | Corrected route string |
| `app/(advocate)/(tabs)/cases.tsx`, `app/(client)/cases.tsx`, `app/(client)/dashboard.tsx` | "View case details" opened an `Alert` popup with **hardcoded** counsel names (`'Priya Sharma'`/`'Arjun Mehta'`/`'Rajesh Kumar'`) instead of a real screen | Added a shared **Case Detail screen** (`src/shared/components/CaseDetailView.tsx`) with full case info, sections/acts, resolved counsel, and a hearing timeline; all three call sites now navigate to it. Counsel names are resolved from the advocates list. |
| `backend/src/routes/fcm.js` | Used `req.user.sub` (undefined) for the FCM token owner | Resolves `req.user.id`/`_id`/token `sub` |
| `src/shared/components/UIComponents.tsx` (`Input`) | Component had no way to cap input length | Added a `maxLength` prop, forwarded to the underlying `TextInput` |
| `app/login.tsx`, `app/register-client.tsx`, `app/(advocate)/assign-client.tsx`, `app/(advocate)/add-case.tsx` | Mobile-number fields accepted **more than 10 digits** and non-numeric characters (zod showed an error but never blocked typing) | Every mobile field now caps at 10 digits, strips non-digits while typing, and validates exactly 10 digits on submit |

### Phone-number input validation

All mobile-number fields share one rule — **exactly 10 numeric digits** — enforced three ways so bad input can't be typed *or* submitted:

| Mechanism | Effect |
|-----------|--------|
| `maxLength={10}` on `<Input>` | Hard cap — the field stops accepting characters after the 10th |
| `onChangeText={(t) => onChange(t.replace(/[^0-9]/g, ''))}` | Strips letters, spaces, `+`, `-`, etc. as the user types |
| `rules.validate: (val) => /^\d{10}$/.test(val) \|\| '…must be a 10 digit number'` | Submit-time guard with an inline error message |

Fields covered:

| Screen | Field |
|--------|-------|
| `app/login.tsx` | Mobile Number (login / first-time signup) |
| `app/register-client.tsx` | Emergency Contact Number |
| `app/(advocate)/assign-client.tsx` | Mobile Number + Emergency Contact |
| `app/(advocate)/add-case.tsx` | SMS Alert Number |

> The advocate registration screen shows the mobile as a **read-only "verified" value** (`+91 {session.mobile}`) carried over from login, so it needs no field-level cap. The "PF Amount" field in `document-preview.tsx` is a monetary value (`keyboardType="numeric"`), intentionally **not** capped at 10.

### Case Detail screen

`src/shared/components/CaseDetailView.tsx` is a single shared component rendered by two thin route wrappers:
- `app/(advocate)/case-detail.tsx` → `<CaseDetailView role="advocate" />`
- `app/(client)/case-detail.tsx` → `<CaseDetailView role="client" />`

It satisfies the requirement-document items **"View full case details"**, **"View hearing dates"**, and **"Case timeline/history"**. It reads `id` from the route params and pulls data via `useCaseDetailQuery`, `useCaseHearingsQuery`, and `useAdvocatesQuery` — all of which already have mock/real dual paths, so it works in both modes with no extra wiring.
