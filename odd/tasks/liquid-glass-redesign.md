# ODD Feature: Liquid Glass & Editorial Redesign (`liquid-glass-redesign`)

- **Locator**: `odd/tasks/liquid-glass-redesign.md`
- **Engram Topic Key**: `odd/liquid-glass-redesign/tasks`
- **Branch**: `feat/liquid-glass-redesign` (base: `main` / `d2242c9`)
- **Authorized Scope**: Visual and structural redesign of the studio UI into an architectural **Liquid Glass** aesthetic — removing unnecessary nested card wrappers, replacing generic rounded-2xl/pill/indigo "vibecoded" chrome with sharp editorial geometry (`rounded-[3px]`–`rounded-[8px]`), hairlines, and purposeful frosted translucent glass surfaces.
- **TDD Mode**: `off` (ordinary functional checks: `npm run typecheck`, `npm test`, `npm run build` + live browser verification).
- **RDD Status**: `on` (global, `unavailable` on `antigravity` runtime).

## Design Principles
1. **Liquid Glass with Restraint**: Real frosted translucency (`backdrop-filter: blur(...) saturate(...)`, specular top highlight `inset 0 1px 0 rgba(255,255,255,0.14)`, subtle ambient luminescence behind canvas) applied ONLY to floating chrome (Sidebar, Topbar, Modals, Floating Tab/Action Bars) and live preview stages.
2. **De-Carded Editorial Flow**: Forms, textareas, checklists, and lists live directly on the open canvas separated by subtle `1px` hairlines (`border-white/[0.08]`) and generous whitespace — no card-inside-card clutter.
3. **Architectural Sharp Geometry**: Replace `rounded-2xl`, `rounded-3xl`, `rounded-xl`, and bubbly `rounded-full` badges with crisp `rounded-[3px]`–`rounded-[6px]` controls/tags and `rounded-[10px]` max on floating glass panels. Replace generic AI indigo chrome with monochrome frost-white + subtle platinum accents.

## Tasks

- [x] **R1 — Liquid Glass CSS system, de-carded primitives & studio shell**
  - **Route**: `delegated` (Model: `pro`) — Writer trigger (core design system foundation across 5 files).
  - **Scope**: Update `src/index.css`, `src/components/ui/StudioPrimitives.tsx`, `src/components/Sidebar.tsx`, `src/components/ProjectModal.tsx`, `src/App.tsx`.
  - **Acceptance Criteria**: `typecheck`, `test`, `build` pass (34/34 tests PASS); open canvas flow with Liquid Glass chrome and sharp architectural radii.
  - **Commit**: `35ad011` (`style(core): introduce liquid glass design system, de-carded primitives and sharp shell`)

- [x] **R2 — De-card & sharpen Brief and Brand Identity studios**
  - **Route**: `delegated` (Model: `inherit`) — Writer trigger (BriefModule + BrandModule + 6 brand panels).
  - **Scope**: Strip redundant card wrappers and `rounded-2xl`/`rounded-full`/indigo defaults from `src/modules/BriefModule.tsx`, `src/modules/BrandModule.tsx`, and `src/modules/brand/*.tsx`, applying Liquid Glass only to floating tab bars and live preview stages.
  - **Acceptance Criteria**: `typecheck`, `test` (34/34), `build` pass; zero broken interactive previews; no wrapped compact controls at 1280px.
  - **Commit**: `13ddb0b` (`style(brand-brief): de-card brief and brand studios with liquid glass previews and sharp geometry`)

- [x] **R3 — De-card & sharpen UX, Flows, References & Design Bible + visual verification**
  - **Route**: `delegated` (Model: `inherit`) — Writer trigger (4 modules) + verification.
  - **Scope**: Strip redundant card wrappers and heavy rounding from `src/modules/UxPatternsModule.tsx`, `src/modules/FlowsModule.tsx`, `src/modules/ReferencesModule.tsx`, and `src/modules/BibleModule.tsx`; apply Liquid Glass to sticky/floating toolbars and preview containers.
  - **Acceptance Criteria**: `typecheck` (PASS), `test` (34/34 PASS), `build` (PASS); legacy class audit 0 matches across all 4 files. Live webview browser check was `unavailable` (`no active webview browser windows connected` after server restart); dev server live at `http://localhost:5173/`.
  - **Commit**: `c6fc2e8` (`style(modules): apply liquid glass and de-card ux, flows, references and bible modules`)
