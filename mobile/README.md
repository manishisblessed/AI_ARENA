# AI Arena — Mobile App

Native Android (and iOS-ready) client for the AI Arena Next.js backend. Built
with **Expo + expo-router + NativeWind + React Query**. Talks to the same
Postgres database via the existing Next.js API — no second backend required.

## Architecture

```
┌──────────────────────┐        Bearer JWT        ┌────────────────────────┐
│  Expo (Android/iOS)  │ ───────────────────────► │  Next.js (existing)     │
│  app/, src/          │ ◄──── SSE streaming ──── │  /api/...               │
└──────────────────────┘                          │  Prisma → Postgres      │
                                                  └────────────────────────┘
```

Auth flow:

1. The app calls `POST /api/mobile/auth/login` (or `/register`) with email +
   password and gets back `{ token, user }`.
2. The token is stored in `expo-secure-store` (Android Keystore / iOS Keychain).
3. Every subsequent request adds `Authorization: Bearer <token>`.
4. The same `requireAuth()` server helper now accepts either a NextAuth cookie
   (web) or this Bearer token (mobile), so all existing API routes work for the
   mobile app unchanged.

## Prerequisites

- **Node.js 20+** and **npm**
- **Android Studio** (for the Android emulator) or a real Android phone with
  the **Expo Go** app installed
- The Next.js server running locally (`npm run dev` in the workspace root)

> iOS builds need a Mac. You can run on Android only for now and revisit iOS
> later via [EAS Build](https://docs.expo.dev/build/introduction/).

## Quick start (Android)

### 1. Install dependencies

```bash
cd mobile
npm install
# Optional, aligns RN/Expo deps to the SDK that you actually have:
npx expo install --fix
```

### 2. Point the app at your Next.js server

Create `mobile/.env`:

```bash
# Android Emulator (host machine's localhost is reachable as 10.0.2.2):
EXPO_PUBLIC_API_URL=http://10.0.2.2:3000

# OR a real device on the same WiFi (replace with your PC's LAN IP):
# EXPO_PUBLIC_API_URL=http://192.168.1.42:3000
```

To find your PC's LAN IP on Windows: `ipconfig` and look for "IPv4 Address"
under your active WiFi adapter (e.g. `192.168.1.42`).

If you don't set `EXPO_PUBLIC_API_URL`, the app falls back to deriving the
host from Expo's Metro server, which works for most Expo Go setups.

### 3. Make sure the backend listens on all interfaces

In the workspace root:

```bash
# In the existing AI Arena Next.js project
npm run dev
```

Next.js dev server already binds to `0.0.0.0` by default — your phone on the
same WiFi should be able to reach `http://<your-pc-ip>:3000`.

If the request blocks, allow Node through Windows Defender Firewall on port
3000.

### 4. Run the mobile app

```bash
# Inside mobile/
npm run android   # opens on the running emulator
# or
npm start         # then press "a" for Android, or scan QR with Expo Go
```

You should see the login screen. Sign in with the same email/password that
you use on the web — they share the same `User` table.

## Building a real Android `.apk`/`.aab`

For a native binary you can install on any Android phone or upload to Play
Store, use **EAS Build** (free tier works fine for personal projects):

```bash
npm install -g eas-cli
cd mobile
eas login
eas build:configure
eas build -p android --profile preview      # outputs an APK
eas build -p android --profile production   # outputs an AAB for Play Store
```

EAS runs the build on Expo's servers, so you don't need Android Studio for the
build itself.

> For iOS later: `eas build -p ios --profile preview` (no Mac required — EAS
> uses cloud Macs). You'll still need a $99/yr Apple Developer account to ship
> to the App Store.

## What's implemented

| Screen | Path | Backend route(s) used |
| --- | --- | --- |
| Login | `app/(auth)/login.tsx` | `POST /api/mobile/auth/login` |
| Register | `app/(auth)/register.tsx` | `POST /api/mobile/auth/register` |
| Dashboard | `app/(tabs)/index.tsx` | `/api/workspaces`, `/api/billing/subscription`, `/api/history` |
| New comparison | `app/(tabs)/compare.tsx` | `POST /api/comparisons` |
| History | `app/(tabs)/history.tsx` | `/api/history` |
| Profile | `app/(tabs)/profile.tsx` | `/api/billing/subscription` |
| Comparison detail (live SSE) | `app/compare/[id].tsx` | `/api/comparisons/:id`, `/api/comparisons/:id/stream` |

Every backend call carries `Authorization: Bearer <jwt>` and is rate-limited /
plan-gated by your existing server logic. No duplication of business rules.

## What's intentionally *not* yet on mobile

- AI Judge button + Diff view (planned)
- Export (markdown/PDF/Word) — the existing API endpoints work, just no UI
- Stripe checkout — recommend opening the web `/billing` page in the system
  browser (the Profile tab does exactly this)
- Admin console — desktop-only

These can be layered on later without further backend changes.

## Folder structure

```
mobile/
  app/                       # expo-router routes (file-based)
    _layout.tsx              # providers + splash + auth hydration
    index.tsx                # entry redirect
    (auth)/
      _layout.tsx
      login.tsx
      register.tsx
    (tabs)/
      _layout.tsx            # bottom tab bar
      index.tsx              # Dashboard
      compare.tsx            # New comparison
      history.tsx
      profile.tsx
    compare/
      [id].tsx               # Comparison detail + live SSE
  src/
    api/                     # Network layer (auth, comparisons, ...)
    components/              # ResponseCard, ProviderBadge, ui/*
    config/                  # Provider/model lists mirroring the web app
    hooks/                   # useComparisonStream
    lib/                     # format helpers
    providers/               # AppProviders (QueryClient, SafeArea, ...)
    stores/                  # zustand auth store (SecureStore-backed)
  app.json
  babel.config.js
  metro.config.js
  tailwind.config.js
  global.css
  package.json
  tsconfig.json
```

## Common issues

**“Network error reaching ...” on the login screen**
- Your phone can't reach the Next.js server. On Android Emulator use
  `http://10.0.2.2:3000`; on a real device use your PC's LAN IP and make sure
  both devices are on the same WiFi.

**Login succeeds but other API calls return 401**
- Make sure you didn't change `NEXTAUTH_SECRET` between issuing and verifying
  tokens. The mobile JWT is signed with the same secret.

**SSE stream never delivers tokens**
- The dev SSE endpoint requires `runtime = "nodejs"` and a non-buffered proxy.
  In `next dev` it works out of the box. Behind nginx/CloudFront, set
  `X-Accel-Buffering: no` (already in the route).

## Production checklist

- [ ] Deploy the Next.js app to a public HTTPS URL
- [ ] Set `EXPO_PUBLIC_API_URL` to that URL in `mobile/.env`
- [ ] Run `eas build -p android --profile production`
- [ ] (Optional) `eas build -p ios --profile production` once you have the
      Apple developer account
- [ ] Submit to Google Play / App Store via `eas submit`
