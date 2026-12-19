# BOE Hub — Project Continuity
Updated 2026-12-19. Repository ErikEhresman-ST1987/congrgation; main; boe-hub/.
Read [GOAL-BOX.md](GOAL-BOX.md), [PROJECT-FOUNDATION.md](PROJECT-FOUNDATION.md) and Module Library START-HERE.md before continuing.

## Direction and protected boundaries
Approved Goal Box/Foundation (2026-12-13): four core sections Current (Forward Look and Tracking), Decisions, Responsibilities, Assignments; Search and Data supporting. Independent local copies, manual unencrypted file exchange through internal Exchange email, honor system. No authority, security, confidential information, actual organizational data in GitHub, weekly/monthly planner, server or sync. Existing apps, their state and caches protected. Service Committee is a template, not a dependency.

## B02 implementation checkpoint
B01 recovery checkpoint: 187d3540dbd0d425e728216553a519e7bebfe674. Operator reported installed app, shifting navigation and missing icon. B02 addresses those and enables useful record editing.
- Fixed two-column equal-width navigation with uniform border and font weight; selected color changes only.
- Approved SVG retained. PNG raster derivatives 180/192/512, opaque purple background for OS masking; Apple touch link and manifest corrected. BOE Hub worker cache v2 includes new assets and state module; launcher v6 removes preview text, preserving other app links.
- Four independent collections; create, view, edit, complete/reopen, confirm-delete; hide completed by default (session preference). Decisions use Pending/Follow-through/Completed. Responsibilities require assigned brother; Assignments require brother, date and Special Talk/Memorial Talk/Other type. Current carries tracking and a cross-section 14-day forward look including overdue open items. Dates optional otherwise; all records require title. Unified multiword search includes completed records.
- State owner state.js: app boe-hub, schemaVersion 1, key congrgation-boe-hub-v1, stable IDs, required field/date validation, preserve invalid raw state and block edits, persist before activating. No migration from Service Committee, no data transmission. B02 Data release check remains network-only. No theme or permanent preferences added.
- Repeatable test: node boe-hub/tests/state.test.cjs. Passed four-section CRUD/reload, search, forward look, invalid date and owner, failed write preserves memory/storage, malformed and unsupported state rejection. JS syntax checked; PNG dimensions and visual design inspected. Local Chromium wrapper lacked executable; browser/device and actual deployment verification separate.
- B02 is for testing with non-confidential sample records until B03 recovery/exchange is ready. No backup/export/import implemented yet.

## B02.1 follow-up
Operator confirmed B02 icon and navigation working on iPhone (2026-12-19). Rename visible Responsibilities to Duties (tab, heading, add/edit field, search result and Forward Look labels). Keep the internal Responsibilities collection, schema version and localStorage key unchanged; search accepts both terms. NW Scheduler official documentation identifies Duties Person List (Printing > Save, Print & Email Reports > Duties) and Congregation Responsibilities (Congregation category) as narrow export reports; Document/PDF supported. Before adding bulk import, inspect a redacted representative report and establish validated preview, duplicate handling and preservation of manual duties. Do not import full member data. No import added in this patch. JavaScript syntax and B02 stored-record compatibility/dual search tested in isolated JavaScript; published device check pending.

## Next increment B03
After operator tests B02: manual versioned email update export and confirmed validated replacement import, retain recovery copy, preserve local preferences; full backup/restore, offline/update and integrated verification. No authoritative role or automatic merge. Verify installed Safari on iPhone/iPad separately; already-installed icons may require re-adding after deployment (never advise removal with unsaved/unbacked records). Verify GitHub Pages against committed release, and do not confuse source success with deployed/device success.

## References
Current Module Library app-development-principles v3.3 (approved 2026-12-16), START-HERE, planning lifecycle, Local JSON State, Offline App Shell, PWA Manifest and release verification. Existing source ../service-committee/; approved artwork ../boe-hub-icon.svg.
