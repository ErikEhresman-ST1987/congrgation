# BOE Hub — Project Continuity
Updated 2026-12-13. Repository ErikEhresman-ST1987/congrgation; main; boe-hub/.
Read [GOAL-BOX.md](GOAL-BOX.md), [PROJECT-FOUNDATION.md](PROJECT-FOUNDATION.md) and Module Library START-HERE.md before continuing.

## Current direction
Goal Box and Foundation approved 2026-12-13. Four core sections: Current (Forward Look and Tracking), Decisions, Responsibilities, Assignments. Search and Data support them. Local copies, manual unencrypted file exchange through internal Exchange email, honor system, no designated authority, no confidential data, no weekly/monthly planner. Start simple.

## Current state and evidence
Approved icon committed at root boe-hub-icon.svg, commit a3baff200b04cf21b5441ad974c001fdf1e811ee; read back from main and confirmed SVG source. Icon deployment/home-screen rendering not tested. Existing homepage has three apps and shared installation guide; root service worker caches launcher assets. Service Committee source and styles inspected; includes obsolete security/authority/planner code that must not be carried forward. B01 foundation preview implemented on main through launcher commit 47200bd4cbb87be6fb8af877b4e909fb2483f164. App shell, six navigation buttons, SVG manifest/icon, scoped cache and version check exist; homepage links to preview. No record persistence or exchange yet. Runtime, deployment, device and offline tests pending. Preserve existing apps and data/caches.

## Active increment B01
Approved foundation; next implementation: independent app foundation, navigation, approved icon and homepage integration. Affected files: boe-hub/ app shell and installation assets, root index.html and launcher service-worker.js as needed. Keep existing links and installation instructions. Independent namespace and scoped cache. No organizational CRUD or exchange claimed in this slice; make unfinished functions explicit. If a navigation-only shell is not useful to evaluate, combine with B02's coherent functionality within approved scope or obtain clarification where scope changes. Reuse known layout and PWA patterns after reading relevant module contracts. Qualitative safe-success judgment: known static patterns and Git recovery make the bounded shell feasible; inspect current head and verify paths/cache scope before writing. Recover via prior Git checkpoint; never clear other apps' data.
Acceptance: launcher link and icon visible, app opens, four core tabs plus Search/Data accessible, existing apps unaffected; verify source, deployment and actual device separately. Stop for relevant verification. Source commits succeeded; runtime and deployment verification pending. SVG-only installation icon requires target device verification.

## Provisional remaining increments
B02: all four organizational sections and Search; record CRUD and persistence verification.
B03: simplified file exchange, backup, offline/update and integrated verification.
Combine stable related work when meaningful and diagnosable; do not overplan.

## Decision register
- BOE Hub selected name; purple information-board SVG approved.
- Service Committee is a template, not a dependency or shared state owner.
- Replacement-based update import preserves preferences and recovery copy; simultaneous edits do not merge; honor-system coordination accepted.
- No authority/security/planners; no confidential records or actual organizational data in GitHub.
- Search and Data are supporting utilities.

## Reference registry
Module Library canonical principles v3.2 and planning lifecycle; Goal Box Base v2.1, Foundation Base v3.1, Continuity Base v1.0. Existing source ../service-committee/ and root launcher; approved icon ../boe-hub-icon.svg. Consult actual relevant module contracts and release recipes before coding.

## Continuation checkpoint
User explicitly requested documentation commit before further implementation. B01 source implemented; verify deployment and device navigation before B02. Remove preview labels when functional. No unresolved material experience question blocks B01; exact record fields remain open for B02.
