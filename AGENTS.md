# Architecture rules
- Use the shared auth error classifier and request wrapper across authentication screens so service outages are not reported as bad credentials and thrown transport errors release busy states; never automatically retry identity or password mutations.- Read other users' names and scores only through the ranking/search database functions (see src/lib/leaderboard.ts); profile, stats and season tables stay owner-or-friend readable so full records are never exposed to every signed-in user.
- Every pg_cron job must have a retention purge for cron.job_run_details and net._http_response; unpurged run history from high-frequency jobs exhausted the database disk I/O budget.
- Shared-file storage reads must bind the file to its uploader (owner folder = the sharing row's user_id) and honor user blocks; matching only on a client-written URL lets anyone unlock others' private files.
- iOS Info.plist must not set FacebookAppID unless FacebookClientToken is also set (Facebook auto-init stays off otherwise); the Facebook SDK bundled with the social-login plugin crashes TestFlight/App Store builds at launch without a client token.
- The iOS app must use the UIScene life cycle (SceneDelegate creates the window and forwards URLs to Capacitor's SceneDelegateProxy; AppDelegate creates no window); apps built with the iOS 27 SDK without it crash immediately at launch.
- Render progress photos via caller-authorized, no-store image loads and keep storage metadata separate from local blob URLs; each new load must recheck sharing and blocks.
- Resolve comparison photo inputs against caller-owned rows, including legacy installed-app URLs; never forward caller-chosen storage URLs directly to the image model.
- Enforce completion date integrity and initial duel outcomes in database policies, not just UI or MCP validation, so direct API calls follow the same rules.

- Keep AI coach validation in its pure shared module and window validated history instead of rejecting long conversations; installed clients can send full histories and all existing mode IDs must remain supported.
