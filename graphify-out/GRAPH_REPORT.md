# Graph Report - paw patrol  (2026-12-19)

## Corpus Check
- 56 files · ~39,605 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .example 1)

## Summary
- 393 nodes · 983 edges · 21 communities (17 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1f5ca33d`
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

## God Nodes (most connected - your core abstractions)
1. `SafePawsShell()` - 38 edges
2. `useI18n()` - 37 edges
3. `isMockMode()` - 35 edges
4. `react` - 24 edges
5. `DogPassport` - 20 edges
6. `lucide-react` - 19 edges
7. `compilerOptions` - 17 edges
8. `writeJson()` - 15 edges
9. `readJson()` - 14 edges
10. `MapScreen()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `QuickAlertModalProps` --references--> `DogPassport`  [EXTRACTED]
  src/components/QuickAlertModal.tsx → src/types/domain.ts
- `handleSend()` --calls--> `sendChatMessage()`  [EXTRACTED]
  src/components/FosterChatModal.tsx → src/services/dataService.ts
- `handleCopyIban()` --calls--> `copyText()`  [EXTRACTED]
  src/screens/FosterScreen.tsx → src/utils/share.ts
- `DogDetailModalProps` --references--> `DogPassport`  [EXTRACTED]
  src/components/DogDetailModal.tsx → src/types/domain.ts
- `PrintableDossierProps` --references--> `DogPassport`  [EXTRACTED]
  src/components/PrintableDossier.tsx → src/types/domain.ts

## Import Cycles
- None detected.

## Communities (21 total, 4 thin omitted)

### Community 0 - "useI18n"
Cohesion: 0.10
Nodes (36): vitest@^2.1.8, lucide-react, vitest, BottomNav(), BottomNavProps, DogDetailModal(), handleSharePassport(), DogDetailModalProps (+28 more)

### Community 1 - "App.tsx"
Cohesion: 0.10
Nodes (55): parseDeepLinkHash(), SafePawsShell(), handleCreateAlert(), handleCreateFoster(), handleCreateVetOffer(), handleDeleteWatchZone(), handleImOnMyWay(), handlePledge() (+47 more)

### Community 2 - "MapScreen.tsx"
Cohesion: 0.08
Nodes (30): MapStyleId, MapStyleSwitcher(), MapStyleSwitcherProps, STYLE_OPTIONS, MUNICIPAL_FACILITIES, GuideScreen(), GuideScreenProps, amberUrgentIcon (+22 more)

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
Cohesion: 0.17
Nodes (15): defaultValidUntilDate(), maxValidUntilDate(), VetOfferModal(), VetOfferModalProps, VetsScreen(), VetsScreenProps, CreateVetOfferInput, BilingualText (+7 more)

### Community 8 - "dependencies"
Cohesion: 0.15
Nodes (13): dependencies, leaflet@^1.9.4, lucide-react@^0.468.0, react@^18.3.1, react-dom@^18.3.1, react-leaflet@^4.2.1, @supabase/supabase-js@^2.47.10, zod@^3.24.1 (+5 more)

### Community 9 - "sw.ts"
Cohesion: 0.15
Nodes (12): workbox-core@^7.3.0, workbox-expiration@^7.3.0, workbox-precaching@^7.3.0, workbox-routing@^7.3.0, workbox-strategies@^7.3.0, workbox-core, workbox-expiration, workbox-precaching (+4 more)

### Community 10 - "imageCompression.ts"
Cohesion: 0.23
Nodes (11): handlePhotoUpload(), Result, blobToDataUrl(), calculateScaledDimensions(), canvasToBlob(), CompressedImageResult, compressImageToWebP(), ImageCompressionOptions (+3 more)

### Community 11 - "2. Free Deployment Guide ($0/month)"
Cohesion: 0.14
Nodes (12): Branch & PR Workflow, Codebase Map, Contributing to ყურშა (Kursha), Quick Start for Collaborators, 1. Run Locally in Mock Data Mode (Immediate Demo), 2. Free Deployment Guide ($0/month), 3. Installing as a Mobile App (iOS & Android), Step A: Supabase Free Tier Setup (+4 more)

### Community 12 - "vite.config.ts"
Cohesion: 0.25
Nodes (6): vite@^6.0.6, vite-plugin-pwa@^0.21.1, @vitejs/plugin-react@^4.3.4, vite, vite-plugin-pwa, @vitejs/plugin-react

### Community 13 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, preview, test, typecheck

### Community 14 - "index.ts"
Cohesion: 0.25
Nodes (6): AlertPayload, AlertRow, corsHeaders, escapeHtml(), sendTelegramDispatch(), WatchZoneMatch

### Community 19 - "index.tsx"
Cohesion: 0.08
Nodes (20): react, App(), ErrorBoundary, ErrorBoundaryState, BeforeInstallPromptEvent, InstallBanner(), isIosNonStandalone(), urlBase64ToUint8Array() (+12 more)

### Community 20 - "QuickAlertModal.tsx"
Cohesion: 0.29
Nodes (6): QuickAlertModal(), QuickAlertModalProps, generateRandomId(), getAlertCooldownRemainingMs(), getAnonymousSessionId(), recordAlertPosted()

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `index.tsx` to `useI18n`, `App.tsx`, `MapScreen.tsx`, `dataService.ts`, `package.json`, `domain.ts`, `dependencies`, `QuickAlertModal.tsx`?**
  _High betweenness centrality (0.125) - this node is a cross-community bridge._
- **Should `useI18n` be split into smaller, more focused modules?**
  _Cohesion score 0.10289115646258504 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `useI18n` to `App.tsx`, `MapScreen.tsx`, `dataService.ts`, `package.json`, `domain.ts`, `dependencies`, `index.tsx`, `QuickAlertModal.tsx`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `App.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1039426523297491 - nodes in this community are weakly interconnected._
- **Why does `useI18n()` connect `useI18n` to `App.tsx`, `MapScreen.tsx`, `dataService.ts`, `domain.ts`, `index.tsx`, `QuickAlertModal.tsx`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `MapScreen.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08205128205128205 - nodes in this community are weakly interconnected._
- **Should `dataService.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09425287356321839 - nodes in this community are weakly interconnected._