# Graph Report - paw patrol  (2026-12-17)

## Corpus Check
- 52 files · ~29,628 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 2, .example 1)

## Summary
- 353 nodes · 852 edges · 24 communities (19 shown, 5 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cefe4189`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- useI18n
- dataService.ts
- MapScreen.tsx
- mockData.ts
- package.json
- compilerOptions
- compilerOptions
- main.tsx
- dependencies
- sw.ts
- imageCompression.ts
- 2. Free Deployment Guide ($0/month)
- vite.config.ts
- scripts
- index.ts
- vercel.json
- index.tsx
- QuickAlertModal.tsx
- WatchZoneModal.tsx
- FosterScreen
- vitest

## God Nodes (most connected - your core abstractions)
1. `useI18n()` - 35 edges
2. `SafePawsShell()` - 33 edges
3. `isMockMode()` - 28 edges
4. `react` - 23 edges
5. `DogPassport` - 20 edges
6. `lucide-react` - 18 edges
7. `compilerOptions` - 17 edges
8. `compilerOptions` - 14 edges
9. `MapScreen()` - 13 edges
10. `writeJson()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `DogDetailModalProps` --references--> `DogPassport`  [EXTRACTED]
  src/components/DogDetailModal.tsx → src/types/domain.ts
- `handleSend()` --calls--> `sendChatMessage()`  [EXTRACTED]
  src/components/FosterChatModal.tsx → src/services/dataService.ts
- `QuickAlertModalProps` --references--> `DogPassport`  [EXTRACTED]
  src/components/QuickAlertModal.tsx → src/types/domain.ts
- `subscribeActiveAlerts()` --calls--> `isMockMode()`  [EXTRACTED]
  src/services/dataService.ts → src/services/supabaseClient.ts
- `SafePawsShell()` --calls--> `InstallBanner()`  [EXTRACTED]
  src/App.tsx → src/components/InstallBanner.tsx

## Import Cycles
- None detected.

## Communities (24 total, 5 thin omitted)

### Community 0 - "useI18n"
Cohesion: 0.15
Nodes (20): lucide-react, DogDetailModal(), DogDetailModalProps, DogFormModal(), handleSubmit(), DogFormModalProps, BeforeInstallPromptEvent, InstallBanner() (+12 more)

### Community 1 - "dataService.ts"
Cohesion: 0.10
Nodes (43): App(), parseAlertHash(), SafePawsShell(), handleCreateAlert(), handleCreateFoster(), handleDeleteWatchZone(), handleImOnMyWay(), handlePledge() (+35 more)

### Community 2 - "MapScreen.tsx"
Cohesion: 0.08
Nodes (38): MapStyleId, MapStyleSwitcher(), MapStyleSwitcherProps, STYLE_OPTIONS, PrintableDossier(), PrintableDossierProps, handleShareTelegram(), RapidWitnessModalProps (+30 more)

### Community 3 - "mockData.ts"
Cohesion: 0.11
Nodes (30): FosterChatModal(), handleSend(), FosterChatModalProps, gldaniJitter, INITIAL_MOCK_ALERTS, INITIAL_MOCK_CHAT, INITIAL_MOCK_DOGS, INITIAL_MOCK_FOSTERS (+22 more)

### Community 4 - "package.json"
Cohesion: 0.12
Nodes (22): description, devDependencies, autoprefixer@^10.4.20, jsdom@^25.0.1, postcss@^8.4.49, tailwindcss@^3.4.17, @types/leaflet@^1.9.12, @types/react@^18.3.18 (+14 more)

### Community 5 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleResolution, noEmit (+11 more)

### Community 6 - "compilerOptions"
Cohesion: 0.12
Nodes (15): compilerOptions, allowImportingTsExtensions, isolatedModules, lib, module, moduleResolution, noEmit, noUncheckedIndexedAccess (+7 more)

### Community 7 - "main.tsx"
Cohesion: 0.16
Nodes (7): react-dom@^18.3.1, react, react-dom, BottomNavProps, ErrorBoundary, ErrorBoundaryState, TabId

### Community 8 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, leaflet@^1.9.4, lucide-react@^0.468.0, react@^18.3.1, react-leaflet@^4.2.1, workbox-expiration@^7.3.0, zod@^3.24.1, leaflet (+3 more)

### Community 9 - "sw.ts"
Cohesion: 0.18
Nodes (10): workbox-core@^7.3.0, workbox-precaching@^7.3.0, workbox-routing@^7.3.0, workbox-strategies@^7.3.0, workbox-core, workbox-precaching, workbox-routing, workbox-strategies (+2 more)

### Community 10 - "imageCompression.ts"
Cohesion: 0.17
Nodes (14): @supabase/supabase-js@^2.47.10, @supabase/supabase-js, handlePhotoUpload(), supabase, Result, blobToDataUrl(), calculateScaledDimensions(), canvasToBlob() (+6 more)

### Community 11 - "2. Free Deployment Guide ($0/month)"
Cohesion: 0.22
Nodes (8): 1. Run Locally in Mock Data Mode (Immediate Demo), 2. Free Deployment Guide ($0/month), 3. Installing as a Mobile App (iOS & Android), SafePaws GE (უსაფრთხო თათი), Step A: Supabase Free Tier Setup, Step B: Generate Free VAPID Keys for Web Push Watch Zones, Step C: Cloudflare R2 Photo Storage (Zero Egress), Step D: Deploy Static PWA to Cloudflare Pages (or Vercel)

### Community 12 - "vite.config.ts"
Cohesion: 0.25
Nodes (6): vite@^6.0.6, vite-plugin-pwa@^0.21.1, @vitejs/plugin-react@^4.3.4, vite, vite-plugin-pwa, @vitejs/plugin-react

### Community 13 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, preview, test, typecheck

### Community 14 - "index.ts"
Cohesion: 0.33
Nodes (3): AlertPayload, corsHeaders, WatchZoneMatch

### Community 19 - "index.tsx"
Cohesion: 0.26
Nodes (8): en, TranslationDict, I18nContext, I18nContextValue, I18nProvider(), readInitialLang(), ka, Lang

### Community 20 - "QuickAlertModal.tsx"
Cohesion: 0.33
Nodes (7): QuickAlertModal(), QuickAlertModalProps, generateRandomId(), getAlertCooldownRemainingMs(), getAnonymousSessionId(), getHashedSessionId(), recordAlertPosted()

### Community 21 - "WatchZoneModal.tsx"
Cohesion: 0.47
Nodes (5): urlBase64ToUint8Array(), WatchZoneModal(), handleSave(), WatchZoneModalProps, WatchZone

### Community 22 - "FosterScreen"
Cohesion: 0.67
Nodes (3): FosterScreen(), handleCopyIban(), showToast()

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `main.tsx` to `useI18n`, `dataService.ts`, `MapScreen.tsx`, `mockData.ts`, `package.json`, `dependencies`, `index.tsx`, `QuickAlertModal.tsx`, `WatchZoneModal.tsx`?**
  _High betweenness centrality (0.138) - this node is a cross-community bridge._
- **Should `useI18n` be split into smaller, more focused modules?**
  _Cohesion score 0.14532019704433496 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `useI18n` to `dataService.ts`, `MapScreen.tsx`, `mockData.ts`, `package.json`, `main.tsx`, `dependencies`, `QuickAlertModal.tsx`, `WatchZoneModal.tsx`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `dataService.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10122448979591837 - nodes in this community are weakly interconnected._
- **Why does `useI18n()` connect `useI18n` to `dataService.ts`, `MapScreen.tsx`, `mockData.ts`, `main.tsx`, `index.tsx`, `QuickAlertModal.tsx`, `WatchZoneModal.tsx`, `FosterScreen`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `MapScreen.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0784313725490196 - nodes in this community are weakly interconnected._
- **Should `mockData.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11261261261261261 - nodes in this community are weakly interconnected._