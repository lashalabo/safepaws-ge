# Graph Report - paw patrol  (2026-12-17)

## Corpus Check
- 53 files · ~30,838 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .example 1)

## Summary
- 358 nodes · 857 edges · 27 communities (23 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1f1784f3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- useI18n
- SafePawsShell
- MapScreen.tsx
- dataService.ts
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
- App.tsx
- package.json
- FosterChatModal.tsx
- deleteWatchZone
- AuthModal.tsx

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
- `handleCreateAlert()` --calls--> `createCaptureAlert()`  [EXTRACTED]
  src/App.tsx → src/services/dataService.ts
- `handleImOnMyWay()` --calls--> `respondToAlert()`  [EXTRACTED]
  src/App.tsx → src/services/dataService.ts
- `FosterChatModalProps` --references--> `PublicFosterHost`  [EXTRACTED]
  src/components/FosterChatModal.tsx → src/types/domain.ts
- `DogDetailModalProps` --references--> `DogPassport`  [EXTRACTED]
  src/components/DogDetailModal.tsx → src/types/domain.ts
- `handleSubmit()` --calls--> `validateExternalVideoLink()`  [EXTRACTED]
  src/components/DogFormModal.tsx → src/utils/videoLinks.ts

## Import Cycles
- None detected.

## Communities (27 total, 4 thin omitted)

### Community 0 - "useI18n"
Cohesion: 0.10
Nodes (31): lucide-react, react, DogDetailModal(), DogDetailModalProps, DogFormModal(), handleSubmit(), DogFormModalProps, BeforeInstallPromptEvent (+23 more)

### Community 1 - "SafePawsShell"
Cohesion: 0.13
Nodes (24): parseAlertHash(), SafePawsShell(), handleCreateAlert(), handleCreateFoster(), handleImOnMyWay(), handlePledge(), handleSaveDog(), handleSignIn() (+16 more)

### Community 2 - "MapScreen.tsx"
Cohesion: 0.08
Nodes (35): RapidWitnessModal(), handleShareTelegram(), RapidWitnessModalProps, MUNICIPAL_FACILITIES, GuideScreen(), GuideScreenProps, amberUrgentIcon, formatRemainingMinutes() (+27 more)

### Community 3 - "dataService.ts"
Cohesion: 0.17
Nodes (14): gldaniJitter, INITIAL_MOCK_ALERTS, INITIAL_MOCK_CHAT, INITIAL_MOCK_DOGS, INITIAL_MOCK_FOSTERS, INITIAL_MOCK_SPONSORSHIPS, MOCK_VETS, nadzaladeviJitter (+6 more)

### Community 4 - "package.json"
Cohesion: 0.12
Nodes (15): devDependencies, autoprefixer@^10.4.20, jsdom@^25.0.1, postcss@^8.4.49, tailwindcss@^3.4.17, @types/leaflet@^1.9.12, @types/react@^18.3.18, vitest@^2.1.8 (+7 more)

### Community 5 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleResolution, noEmit (+11 more)

### Community 6 - "compilerOptions"
Cohesion: 0.12
Nodes (15): compilerOptions, allowImportingTsExtensions, isolatedModules, lib, module, moduleResolution, noEmit, noUncheckedIndexedAccess (+7 more)

### Community 7 - "main.tsx"
Cohesion: 0.20
Nodes (4): react-dom@^18.3.1, react-dom, ErrorBoundary, ErrorBoundaryState

### Community 8 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, leaflet@^1.9.4, lucide-react@^0.468.0, react@^18.3.1, react-leaflet@^4.2.1, @supabase/supabase-js@^2.47.10, zod@^3.24.1, leaflet (+3 more)

### Community 9 - "sw.ts"
Cohesion: 0.15
Nodes (12): workbox-core@^7.3.0, workbox-expiration@^7.3.0, workbox-precaching@^7.3.0, workbox-routing@^7.3.0, workbox-strategies@^7.3.0, workbox-core, workbox-expiration, workbox-precaching (+4 more)

### Community 10 - "imageCompression.ts"
Cohesion: 0.20
Nodes (12): handlePhotoUpload(), supabase, Result, blobToDataUrl(), calculateScaledDimensions(), canvasToBlob(), CompressedImageResult, compressImageToWebP() (+4 more)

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
Cohesion: 0.23
Nodes (9): App(), en, TranslationDict, I18nContext, I18nContextValue, I18nProvider(), readInitialLang(), ka (+1 more)

### Community 20 - "QuickAlertModal.tsx"
Cohesion: 0.33
Nodes (11): createCaptureAlert(), listActiveAlerts(), markRespondedLocally(), readRespondedSet(), respondToAlert(), writeJson(), generateRandomId(), getAlertCooldownRemainingMs() (+3 more)

### Community 21 - "WatchZoneModal.tsx"
Cohesion: 0.38
Nodes (6): urlBase64ToUint8Array(), WatchZoneModal(), handleSave(), WatchZoneModalProps, MapScreenProps, WatchZone

### Community 22 - "App.tsx"
Cohesion: 0.23
Nodes (12): BottomNav(), BottomNavProps, FosterScreen(), handleCopyIban(), showToast(), FosterScreenProps, CreateFosterInput, FenceSecurity (+4 more)

### Community 23 - "package.json"
Cohesion: 0.20
Nodes (9): description, @types/react-dom@^18.3.5, typescript@^5.7.2, name, private, type, version, @types/react-dom (+1 more)

### Community 24 - "FosterChatModal.tsx"
Cohesion: 0.39
Nodes (7): FosterChatModal(), handleSend(), FosterChatModalProps, listChatMessages(), readJson(), sendChatMessage(), subscribeChatThread()

### Community 25 - "deleteWatchZone"
Cohesion: 0.40
Nodes (5): handleDeleteWatchZone(), handleSaveWatchZone(), deleteWatchZone(), listWatchZones(), saveWatchZone()

### Community 26 - "AuthModal.tsx"
Cohesion: 0.50
Nodes (3): AuthModal(), AuthModalProps, AuthUserSummary

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `useI18n` to `SafePawsShell`, `MapScreen.tsx`, `main.tsx`, `dependencies`, `index.tsx`, `WatchZoneModal.tsx`, `App.tsx`, `package.json`, `FosterChatModal.tsx`, `AuthModal.tsx`?**
  _High betweenness centrality (0.134) - this node is a cross-community bridge._
- **Should `useI18n` be split into smaller, more focused modules?**
  _Cohesion score 0.10253699788583509 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `useI18n` to `SafePawsShell`, `MapScreen.tsx`, `dependencies`, `WatchZoneModal.tsx`, `App.tsx`, `package.json`, `FosterChatModal.tsx`, `AuthModal.tsx`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `SafePawsShell` be split into smaller, more focused modules?**
  _Cohesion score 0.12923076923076923 - nodes in this community are weakly interconnected._
- **Why does `useI18n()` connect `useI18n` to `SafePawsShell`, `MapScreen.tsx`, `index.tsx`, `WatchZoneModal.tsx`, `App.tsx`, `FosterChatModal.tsx`, `AuthModal.tsx`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `MapScreen.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08081632653061224 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._