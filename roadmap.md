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
# Security follow-up (Nov–Dec 2026)
- [x] Forged initial duel winners/scores blocked; normal pending duel creation still works (rollback-only live test re-run Dec 5).
- [x] Own-task completion dates validated server-side (future, out-of-range, invalid and unscheduled dates rejected; valid date accepted). Real-world honesty remains self-reported.
- [x] Photos load through per-request authorization; unauthenticated, anon-key and forged-token loads return 401.
- [x] Glob/Minimatch, cross-spawn and react-router advisories cleared within supported ranges; no overrides.
- [ ] node-tar advisories via @capacitor/cli: every released CLI (8.x, 9.x) pins tar ^7 and the fix is tar 8 — waits on an upstream Capacitor release. Build-time tool only, not shipped in the app.
- [x] Secured MCP revision published and verified with a real OAuth client (list_tasks, get_progress); unauthenticated, forged and anon-key calls return 401.
- [ ] Pending friend requests still unlock the recipient's stats (deep-scan warning) — outside the approved scope; waits on the user's approval.
- [x] 25 unit tests, build, quick database scan and dependency scan re-run after the changes.
- [x] Custom per-user AI rate limits remain explicitly declined; input bounds stay unchanged.

# AI coach monitoring (Dec 2026)
- [x] Reproduce rejected existing coach modes and 51-message histories against the live function.
- [x] Restore all existing modes and validate/window long histories without deleting stored messages.
- [x] Deploy and verify all four modes with 101 messages (HTTP 200 and completed reply streams), plus a real UI mode click with over 100 saved messages; 25 regression tests and automatic build passed.
