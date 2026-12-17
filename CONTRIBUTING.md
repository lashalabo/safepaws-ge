# Contributing to SafePaws GE (უსაფრთხო თათი)

Thank you for helping protect community dogs across Georgia!

## Quick Start for Collaborators

1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/lashalabo/safepaws-ge.git
   cd safepaws-ge
   npm install
   cp .env.example .env.local
   ```
2. Run locally in **Mock Data Mode** (`VITE_USE_MOCK=true` by default in `.env.example`, no Supabase keys needed):
   ```bash
   npm run dev
   ```
3. Before opening a pull request, verify all tests, TypeScript checks, and the PWA production build pass:
   ```bash
   npm test
   npm run typecheck
   npm run build
   ```

## Branch & PR Workflow
- Create a feature branch from `main` (e.g., `git checkout -b feat/vet-directory-update`).
- Keep bilingual translation keys in sync between `src/i18n/ka.ts` and `src/i18n/en.ts`.
- Never commit `.env.local`, `.env.production.local`, VAPID private keys, or Supabase `service_role` keys.

## Codebase Map
- `src/screens/` — The 5 main tabs (`MapScreen`, `DogsScreen`, `FosterScreen`, `VetsScreen`, `GuideScreen`)
- `src/components/` — Modals (`QuickAlertModal`, `WatchZoneModal`, `RapidWitnessModal`, `AuthModal`, `DogFormModal`, `DogDetailModal`, `FosterChatModal`, `PrintableDossier`)
- `src/services/dataService.ts` — Unified Mock Mode + Supabase client service layer
- `src/data/` — Offline Georgia municipal facilities & sample bilingual mock datasets
- `supabase/schema.sql` — PostgreSQL schema, RLS policies, privacy view, and RPCs
- `supabase/functions/notify-watch-zones/` — Web Push Edge Function
