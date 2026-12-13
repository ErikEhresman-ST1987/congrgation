# BOE Hub — Project Foundation
Approved: 2026-12-13. Governing destination: [GOAL-BOX.md](GOAL-BOX.md).

## Direction and environment
Repository ErikEhresman-ST1987/congrgation, main, app directory boe-hub/. GitHub Pages static PWA; independent launch from Congregation homepage alongside Service Committee, Tap Counter and Hall Cleaning. Adapt existing Service Committee HTML/CSS/vanilla JS patterns; no framework or backend. Primary devices iPhone/iPad Safari and installed home-screen app; responsive browser support. Offline app shell and locally stored records enable reference without connectivity; email and release checks require connectivity.

## Ownership and extension
App-local index.html, style.css and app.js (or bounded modules if warranted) own presentation and interactions. One validated local state owner controls record edits and persistence; separate organizational records from personal preferences. Current, Decisions, Responsibilities and Assignments own distinct record collections; Search reads all four; Data owns import/export, backup, appearance and release checks. Reuse fitting Service Committee patterns, not its authority, enrollment, cryptography or planner code. Intent → validate → persist → render. Exact field contracts established with implementation; avoid speculative infrastructure.

## Data safety and recovery
Use independent localStorage key (proposed congrgation-boe-hub-v1), independent app identifier (proposed boe-hub), schema version 1 separate from release and cache versions. Stable record IDs; validate types, dates and required fields before activation. Missing state initializes empty; malformed or unsupported data is preserved and editing blocked until recovery; failed writes do not activate new state. No Service Committee data migration or shared storage.
Export Update contains organizational records with app identifier, format version and creation date. Import validates compatibility, displays date and requests confirmation before replacement, preserves local preferences and retains previous information for recovery. No automatic merge, authority or synchronization. Full backup/restore may include preferences; validate and confirm before replacing. Files are unencrypted; distribute via existing internal email, never commit real records. No secrets or confidential information in app.

## Conditional contracts
Use approved purple native SVG icon at repository root (boe-hub-icon.svg); app-local icon/install derivatives as needed, verify actual home-screen appearance. Reuse relative-path PWA manifest and scoped offline shell patterns; separate cache prefix, no deletion of other app caches, network-only version check and manual update control. Publish shell assets before cache activation or atomically. Homepage adds one icon, short description and link; preserve shared installation instructions and existing apps.
Use touch-friendly controls, readable mobile layouts and safe text rendering. No app-level access control.

## Durable acceptance and recovery
Verify record operations, search, persistence, malformed import rejection, confirmed replacement, preference preservation and recovery; verify offline reopening, update behavior, independent installation and existing app regression boundaries. Verify GitHub Pages deployment against commit and actual device behavior separately. Git history is code recovery; local backup is data recovery. No claim of deployment or real use without evidence.

## References
Canonical Module Library: START-HERE.md; principles/app-development-principles.md v3.2; planning/ai-project-planning-instructions.md; MODULE-INDEX.md. Before implementation consult actual Offline App Shell, Local JSON State, JSON Backup File, PWA Manifest and applicable release verification contracts. Source template: ../service-committee/ (inspected index.html, app.js, style.css, manifest.webmanifest, service-worker.js).

## Approval
Foundation approved by user 2026-12-13. Operational status and increments belong in PROJECT-CONTINUITY.md.
