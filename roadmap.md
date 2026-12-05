# Authentication sweep
- [x] Inspect main login, native Apple/Google, web OAuth, admin login, agent consent, signup, recovery, session hydration, rescue function and MCP verification.
- [x] Normalize service-outage handling across interactive authentication flows and test it (3 passing tests).
- [x] Verify simulated 504 responses in main login, admin login and agent consent; each reports an outage and releases its submit button.
- [ ] Verify real Apple/Google login and outage recovery — requires an interactive provider session/native iOS device and recovery of the external key-fetch service.
# Database pressure (Nov 2026)
- [x] Diagnose: 5-second email-queue background job filled its run history (~3.4 GB) and drained the Tiny disk I/O budget.
- [x] Cleared background-job history (3.39 GB → 18 MB) and scheduled a nightly purge.
- [x] Compute upgraded Tiny → Mini.
- [x] Leaderboard tables restricted to owner/friends; rankings served via name-and-score-only functions.
# Account deletion (Nov 2026)
- [x] Deletion removes every table the account owns plus its private photo files, and still deletes the account if one table fails.
- [x] Verified in the running app: confirm dialog, "החשבון נמחק", login screen shown, local session cleared, no rows left for the account.
# Radar labels (Nov 2026)
- [x] Performance-profile radar: RTL page flipped Recharts' start/end tick anchors, pulling long labels inside the chart; custom tick renderer now places every label outside the grid. Verified in the running app.
# Comprehensive security audit (Nov 2026)
- [x] Run quick and deep scans; review all seven deep findings.
- [x] Fix verified auth, ownership, friendship, challenge, report, upload, AI-input and logging weaknesses.
- [x] Remove every known critical/high production dependency vulnerability; two moderate Capacitor CLI transitives remain upstream.
- [x] Run 11 unit tests, typecheck, build checks, signed-in attack probes and rollback-only database authorization tests.
- [x] Produce the final severity, fixes, verification and open-issues report.
# Security follow-up (Nov 2026)
- [ ] Fix and verify forged initial duel winners/scores; user authorized this scope extension on Dec 5.
- [ ] Validate own-task completion dates server-side without changing normal completion flows; real-world honesty remains self-reported.
- [ ] Replace browser-signed photo URLs with per-load authorization and preserve private upload, display, comparison and deletion.
- [x] Resolve Capacitor CLI's Glob/Minimatch advisories through its supported Rimraf range; no version override.
- [ ] Publish and verify the secured MCP revision with a real OAuth MCP client.
- [ ] Run unit tests, typecheck, build/security checks and produce a verified follow-up report.
- [x] Custom per-user AI rate limits remain explicitly declined; input bounds stay unchanged.

# AI coach monitoring (Dec 2026)
- [x] Reproduce rejected existing coach modes and 51-message histories against the live function.
- [x] Restore all existing modes and validate/window long histories without deleting stored messages.
- [x] Deploy and verify all four modes with 101 messages (HTTP 200 and completed reply streams), plus a real UI mode click with over 100 saved messages; 25 regression tests and automatic build passed.
