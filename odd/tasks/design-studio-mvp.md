# ODD Feature: Design Studio MVP (`design-studio-mvp`)

- **Locator**: `odd/tasks/design-studio-mvp.md`
- **Engram Topic Key**: `odd/design-studio-mvp/tasks`
- **Branch**: `feat/design-studio-mvp`
- **Authorized Scope**: Local-first web application in `c:\Users\Juampi\Downloads\Programacion\herramienta-diseño` for defining Brand, Web, and App design systems, UX patterns, role-based flows, curated references, and exportable Design Bible specs.
- **TDD Mode**: `off` (source: greenfield repository with no existing TDD config; ordinary functional checks apply via `npm run typecheck`, `npm test`, and `npm run build`).
- **Delivery Strategy**: `ask-on-risk` (default). Forecast: ~2,400–3,000 authored lines across 6 coherent tasks (advisory ~400 lines/task heuristic; each task closes with a Conventional Commit work unit).
- **RDD Status**: `on` (global). Assessed per work-unit commit against the last reviewed boundary.

## Objective
Build a local-first web application (**Design Studio / Sistema de Definición de Diseño**) that centralizes every decision required to define a **Brand**, **Web**, or **App** so the user never has to scatter decisions across multiple tools or sites.

## Problem & Why
When starting a brand, web product, or mobile app, design decisions (identity, tone, microcopy, accessible color tokens, typography scale, surfaces, UX patterns, role-based screens/flows, and visual references) are usually scattered across notes, bookmarks, and inspiration sites. Centralizing them in an interactive studio with live previews and exportable specs solidifies every decision and produces developer/AI-ready artifacts.

## Scope & Constraints
- **Stack**: React 19, Vite, TypeScript, Tailwind CSS v4, Lucide React, Vitest.
- **Persistence**: Local-first (`localStorage` multi-project store) + JSON import/export backup.
- **Code & Artifact Language**: English for all code identifiers, types, comments, tests, and commits; clean neutral/professional Spanish for user-facing UI labels and content.
- **No AI attribution** in commits; Conventional Commits only.

## Tasks

- [x] **T1 — Project scaffold & studio foundation**
  - **Route**: `delegated` (Model: `flash`) — Writer trigger (multi-file scaffold).
  - **Scope**: Initialize Vite + React + TypeScript + Tailwind CSS v4 + Vitest + Lucide React, configure `tsconfig.json`, `vite.config.ts`, `vitest`, base editorial dark-studio CSS theme, and clean directory layout (`src/types`, `src/data`, `src/utils`, `src/store`, `src/components`, `src/modules`).
  - **Acceptance Criteria**: `npm run typecheck`, `npm test`, and `npm run build` succeed cleanly. (Verified: all PASS)
  - **Commit**: `0064bb6` (`chore(scaffold): initialize vite react typescript tailwind and vitest studio`)
  - **RDD Assessment**: `unavailable` (antigravity runtime is not eligible for immutable receipt review; ordinary checks verified)

- [x] **T2 — Domain schema, WCAG contrast engine, templates & exporters**
  - **Route**: `delegated` (Model: `pro`) — Writer trigger (architectural core across multiple files).
  - **Scope**: Complete TypeScript domain model (`DesignProject`, `BrandIdentity`, `ColorSystem`, `TypographySystem`, `SurfaceSystem`, `IconographySystem`, `UxPatterns`, `PlatformSpecs`, `RoleFlow`, `ReferenceItem`), WCAG 2.1 contrast ratio & AA/AAA checker (`src/utils/contrast.ts`), starter templates (General, Movilidad/Transporte con roles Pasajero y Conductor, SaaS B2B, Fintech, E-commerce), curated reference catalog (Mobbin, Dribbble, Behance, Awwwards, Godly, apps by vertical), `localStorage` multi-project store (`src/store/useProjectStore.ts`), and exporters (`Markdown AI-ready spec`, `CSS Custom Properties / Tailwind tokens`, `JSON backup`) with unit tests.
  - **Acceptance Criteria**: All domain logic, WCAG math, and exporters covered by passing Vitest unit tests (23/23 PASS); `npm run typecheck` and `npm run build` pass.
  - **Commit**: `e5bdbeb` (`feat(core): add domain schema, wcag contrast engine, templates, store and exporters`)
  - **RDD Assessment**: `unavailable` (antigravity runtime is not eligible for immutable receipt review; ordinary checks verified)

- [x] **T3 — App shell, project manager & Brief/Scope studio**
  - **Route**: `delegated` (Model: `inherit`) — Writer trigger (multi-component UI).
  - **Scope**: Responsive studio shell with sidebar navigation, per-section completion progress indicators, project switcher/creator (with template picker), duplicate/delete/import JSON, and the **Brief & Alcance** module (Marca/Web/App scope toggles, product vision, target audience, value proposition, accessibility target, and dynamic user roles manager).
  - **Acceptance Criteria**: User can create, switch, duplicate, delete, and import projects and edit Brief/Scope with immediate `localStorage` persistence; `typecheck`, `test`, `build` pass. (Verified: all PASS)
  - **Commit**: `16ddf76` (`feat(shell): add studio sidebar, project manager modal and brief scope module`)
  - **RDD Assessment**: `unavailable` (antigravity runtime is not eligible for immutable receipt review; ordinary checks verified)

- [x] **T4 — Brand Identity & Art Direction interactive studio**
  - **Route**: `delegated` (Model: `pro`) — Writer trigger (complex interactive visual studios).
  - **Scope**: Interactive studio with 6 sub-panels: (1) Brand Personality sliders + Tone + Microcopy bank (buttons, states, waiting/cancellation/error messages), (2) Logo & Isotype uploader/preview (data URL SVG/PNG) + clear-space/monochrome rules, (3) Semantic Color Palette builder (Primary, Secondary, Background, Surface, Border, Semantic) with Light/Dark live UI preview card + live WCAG contrast badges, (4) Typography Studio (Google Fonts loader, modular scale preview, tabular-nums live counter/price preview), (5) Geometry & Surfaces live preview (radius, elevation/shadow, glassmorphism blur), (6) Iconography & Visual Style configurator.
  - **Acceptance Criteria**: All live previews update instantaneously, WCAG contrast scores recalculate dynamically, and changes persist; `typecheck`, `test`, `build` pass. (Verified: typecheck, 34/34 tests, build PASS)
  - **Commit**: `cd998df` (`feat(brand): add interactive brand identity, wcag color, typography, surface and icon studios`)
  - **RDD Assessment**: `unavailable` (antigravity runtime is not eligible for immutable receipt review; ordinary checks verified)

- [x] **T5 — UX Patterns, Role Flows & Curated Reference Hub**
  - **Route**: `delegated` (Model: `inherit`) — Writer trigger (3 feature modules).
  - **Scope**: (1) Shared UX Patterns & System States (navigation, bottom sheets vs modals vs full-screen rules, skeletons, empty states, errors, haptics/feedback, chat/notifications, maps), (2) Platform-specific specs (Web breakpoints/grid/hover vs Mobile HIG/Material/safe areas/touch targets) conditioned on active project scopes, (3) Role-based User Flows & Key Screens builder (add/edit/reorder flows and screens per role, pre-populated from templates like Pasajero/Conductor), (4) Curated Reference Hub (filterable directory of Mobbin, Dribbble, Behance, Awwwards, Godly, and vertical reference apps + personal saved references with tags, section links, and notes).
  - **Acceptance Criteria**: All modules interactively editable and persisted; scope toggles cleanly highlight relevant platform specs; `typecheck`, `test`, `build` pass. (Verified: typecheck & 23/23 tests PASS)
  - **Commit**: `6ff11f6` (`feat(modules): add ux patterns, role flows and curated reference hub modules`)
  - **RDD Assessment**: `unavailable` (antigravity runtime is not eligible for immutable receipt review; ordinary checks verified)

- [x] **T6 — Live Design Bible, Exporters & End-to-End Verification**
  - **Route**: `delegated` (Model: `inherit`) — Writer trigger + browser visual verification.
  - **Scope**: Consolidated live **Design Bible** view rendering the full project visual specification (brand summary, live color swatches with contrast badges, type specimens, surface tokens, UX rules, role flows, references), 1-click Copy/Download for Markdown (AI-ready spec), CSS Tokens, JSON backup, and Print/PDF layout. Full verification (`typecheck`, `test`, `build`) + visual inspection via browser subagent on live dev server.
  - **Acceptance Criteria**: Exports produce valid Markdown/CSS/JSON, print layout is clean, all checks pass, and UI renders cleanly without console errors. (Verified: typecheck, 34/34 Vitest tests, Vite build, and live browser smoke test at `http://localhost:5173` PASS with 0 console errors)
  - **Commit**: `fefaf44` (`feat(bible): add live design bible, code exporters and wire all studio modules`)
  - **RDD Assessment**: `unavailable` (antigravity runtime is not eligible for immutable receipt review; ordinary checks + browser smoke verified)

## Progress & Next Step
- **Status**: All 6 tasks (`T1`–`T6`) completed and verified on `feat/design-studio-mvp`.
- **Next**: User review, optional visual refinements, or merging `feat/design-studio-mvp` into `main`.
