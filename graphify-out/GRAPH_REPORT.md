# Graph Report - paw patrol  (2026-12-17)

## Corpus Check
- 56 files · ~37,925 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .example 1)

## Summary
- 382 nodes · 947 edges · 23 communities (18 shown, 5 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `83e09243`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- useI18n
- App.tsx
- MapScreen.tsx
- dataService.ts
- package.json
- compilerOptions
- compilerOptions
- domain.ts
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
- vitest

## God Nodes (most connected - your core abstractions)
1. `SafePawsShell()` - 37 edges
2. `useI18n()` - 37 edges
3. `isMockMode()` - 34 edges
4. `react` - 24 edges
5. `DogPassport` - 20 edges
6. `lucide-react` - 19 edges
7. `compilerOptions` - 17 edges
8. `readJson()` - 14 edges
9. `writeJson()` - 14 edges
10. `compilerOptions` - 14 edges

## Surprising Connections (you probably didn't know these)
- `handleSend()` --calls--> `sendChatMessage()`  [EXTRACTED]
  src/components/FosterChatModal.tsx → src/services/dataService.ts
- `QuickAlertModalProps` --references--> `DogPassport`  [EXTRACTED]
  src/components/QuickAlertModal.tsx → src/types/domain.ts
- `SafePawsShell()` --calls--> `BottomNav()`  [EXTRACTED]
  src/App.tsx → src/components/BottomNav.tsx
- `SafePawsShell()` --calls--> `InstallBanner()`  [EXTRACTED]
  src/App.tsx → src/components/InstallBanner.tsx
- `SafePawsShell()` --calls--> `PrintableDossier()`  [EXTRACTED]
  src/App.tsx → src/components/PrintableDossier.tsx

## Import Cycles
- None detected.

## Communities (23 total, 5 thin omitted)

### Community 0 - "useI18n"
Cohesion: 0.14
Nodes (23): lucide-react, BottomNav(), BottomNavProps, DogDetailModal(), DogDetailModalProps, DogFormModal(), handleSubmit(), DogFormModalProps (+15 more)

### Community 1 - "App.tsx"
Cohesion: 0.11
Nodes (52): parseAlertHash(), SafePawsShell(), handleCreateAlert(), handleCreateFoster(), handleCreateVetOffer(), handleDeleteWatchZone(), handleImOnMyWay(), handlePledge() (+44 more)

### Community 2 - "MapScreen.tsx"
Cohesion: 0.08
Nodes (36): MapStyleId, MapStyleSwitcher(), MapStyleSwitcherProps, STYLE_OPTIONS, RapidWitnessModal(), handleShareTelegram(), RapidWitnessModalProps, MUNICIPAL_FACILITIES (+28 more)

### Community 3 - "dataService.ts"
Cohesion: 0.09
Nodes (26): FosterChatModal(), handleSend(), FosterChatModalProps, gldaniJitter, INITIAL_MOCK_ALERTS, INITIAL_MOCK_CHAT, INITIAL_MOCK_DOGS, INITIAL_MOCK_FOSTERS (+18 more)

### Community 4 - "package.json"
Cohesion: 0.12
Nodes (22): description, devDependencies, autoprefixer@^10.4.20, jsdom@^25.0.1, postcss@^8.4.49, tailwindcss@^3.4.17, @types/leaflet@^1.9.12, @types/react@^18.3.18 (+14 more)

### Community 5 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleResolution, noEmit (+11 more)

### Community 6 - "compilerOptions"
Cohesion: 0.12
Nodes (15): compilerOptions, allowImportingTsExtensions, isolatedModules, lib, module, moduleResolution, noEmit, noUncheckedIndexedAccess (+7 more)

### Community 7 - "domain.ts"
Cohesion: 0.14
Nodes (18): defaultValidUntilDate(), maxValidUntilDate(), VetOfferModal(), VetOfferModalProps, VetsScreen(), VetsScreenProps, CreateVetOfferInput, BilingualText (+10 more)

### Community 8 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, leaflet@^1.9.4, lucide-react@^0.468.0, react@^18.3.1, react-leaflet@^4.2.1, workbox-expiration@^7.3.0, zod@^3.24.1, leaflet (+3 more)

### Community 9 - "sw.ts"
Cohesion: 0.18
Nodes (10): workbox-core@^7.3.0, workbox-precaching@^7.3.0, workbox-routing@^7.3.0, workbox-strategies@^7.3.0, workbox-core, workbox-precaching, workbox-routing, workbox-strategies (+2 more)

### Community 10 - "imageCompression.ts"
Cohesion: 0.18
Nodes (13): @supabase/supabase-js@^2.47.10, @supabase/supabase-js, handlePhotoUpload(), supabase, blobToDataUrl(), calculateScaledDimensions(), canvasToBlob(), CompressedImageResult (+5 more)

### Community 11 - "2. Free Deployment Guide ($0/month)"
Cohesion: 0.14
Nodes (12): Branch & PR Workflow, Codebase Map, Contributing to SafePaws GE (უსაფრთხო თათი), Quick Start for Collaborators, 1. Run Locally in Mock Data Mode (Immediate Demo), 2. Free Deployment Guide ($0/month), 3. Installing as a Mobile App (iOS & Android), SafePaws GE (უსაფრთხო თათი) (+4 more)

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
Cohesion: 0.11
Nodes (14): react-dom@^18.3.1, react, react-dom, App(), ErrorBoundary, ErrorBoundaryState, en, TranslationDict (+6 more)

### Community 20 - "QuickAlertModal.tsx"
Cohesion: 0.29
Nodes (6): QuickAlertModal(), QuickAlertModalProps, generateRandomId(), getAlertCooldownRemainingMs(), getAnonymousSessionId(), recordAlertPosted()

### Community 21 - "WatchZoneModal.tsx"
Cohesion: 0.38
Nodes (6): urlBase64ToUint8Array(), WatchZoneModal(), handleSave(), WatchZoneModalProps, MapScreenProps, WatchZone

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `index.tsx` to `useI18n`, `App.tsx`, `MapScreen.tsx`, `dataService.ts`, `package.json`, `domain.ts`, `dependencies`, `QuickAlertModal.tsx`, `WatchZoneModal.tsx`?**
  _High betweenness centrality (0.128) - this node is a cross-community bridge._
- **Should `useI18n` be split into smaller, more focused modules?**
  _Cohesion score 0.13825757575757575 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `useI18n` to `App.tsx`, `MapScreen.tsx`, `dataService.ts`, `package.json`, `domain.ts`, `dependencies`, `QuickAlertModal.tsx`, `WatchZoneModal.tsx`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Should `App.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11046171829339567 - nodes in this community are weakly interconnected._
- **Why does `useI18n()` connect `useI18n` to `App.tsx`, `MapScreen.tsx`, `dataService.ts`, `domain.ts`, `index.tsx`, `QuickAlertModal.tsx`, `WatchZoneModal.tsx`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `MapScreen.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07653061224489796 - nodes in this community are weakly interconnected._
- **Should `dataService.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09425287356321839 - nodes in this community are weakly interconnected._