# Congregation Apps continuity

2026-12-12: C01 separates the Service Committee from the launcher; retains existing appearance and storage key. Original committee documents are in service-committee/. Deployment and device verification pending. C02 Tap Counter, C03 Hall Cleaning, C04 integrated verification and old-link transition.

C02: Tap Counter migrated with original logic and storage key, new icon and independent PWA. Original repository unchanged. Deployment/device verification pending.

C03: Hall Cleaning migrated with original assets and app logic; independent scoped worker and launcher guide added. Launcher worker now uses explicit shell path allowlist. Old Hall worker cleanup risk remains for C04. Deployment/device verification pending.

Homepage refinement: replaced repeated install guides with short descriptions below each app and one shared installation guide. Launcher cache advanced to v4.

C04: all four worker shell asset lists verified against repository tree; independent cache prefixes and request scopes inspected. C01–C03 and homepage refinement deployed successfully; Tap Counter user-confirmed working. Legacy Tap Counter 8b72c0a and Hall Cleaning 9c4b476 retain functioning apps with relocation notices and scoped cache cleanup. Legacy deployments and device/offline tests remain pending. Old installed Hall worker can retain previous behavior until updated online. No forced redirects or deletions. iOS standalone storage may be isolated; verify saved data before removing old installations.

2026-12-20: Group Hub G01 adds independent group-hub/ PWA and fifth launcher link. See group-hub/PROJECT-CONTINUITY.md for evidence and next steps. Launcher cache v8 includes Group Hub icon; existing app-specific files unchanged.

2026-12-20: Added Simple Notebook as the sixth launcher link at its existing canonical GitHub Pages URL. Reused its original icon locally and advanced only the launcher cache to v9. No notebook files, saved information, app-specific caches, or other app code changed. SN07 v0.7.1 real-iPad acceptance remains in progress; members are informed on the launcher. Existing shared installation instructions retained. Source checks: five previous links unchanged, external notebook link and icon present, local icon included in launcher shell, external notebook URL excluded from shell. Deployment/device verification separate.
