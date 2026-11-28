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
- [x] Run the quick database scan: no basic findings; start the deep code scan.
- [ ] Audit authentication, admin authorization, forms, storage, payments, MCP and edge functions; fix only confirmed vulnerabilities.
- [ ] Remediate vulnerable production dependencies and re-scan the lockfile.
- [ ] Run controlled authorization/input tests without modifying real user data.
- [ ] Produce the final severity, fixes, verification and open-issues report.
- [ ] Review deep-scan findings when the background scan completes.
