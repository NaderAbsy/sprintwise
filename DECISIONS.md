# Decisions

One entry per decision: date, decision, options considered, reason. Newest first.

## 2026-12-28 — v2.38: the link preview shows a scored story

The old card said what Sprintwise is in thin type with four numbers, and couldn't be read at the size a phone shows it. The user asked for a new LinkedIn thumbnail and left the choice to the designer. The new one asks "Is your story ready for the sprint?" beside the home page's own vague example and its real score.

- **Options considered:** the story card on a light background (blends into the feed), a four-row backlog (names too small on a phone), a bold headline with three bands (doesn't show the product). The choice joins the first and the last.
- **A PNG drawn by `pnpm og-image`,** not `next/og`, which only has Geist in one weight. A test fails if that example's score stops being 25.
- **The address is now `/opengraph-image.png`;** the old one redirects, so posts already shared keep a picture.

## 2026-12-22 — v2.37: the switched-off AI rewrites are removed

R-4 (rewrites) and R-5 (test scenarios) were built in October and never switched on for the live site, because every suggestion costs money and Sprintwise has no paid services. The code still needed looking after: the Anthropic SDK was due a major version (#91), and its settings and test flag had to be guarded in every deploy.

- **Decision:** remove the panel, the action, the prompt, the SDK, the `AI_*` and `ANTHROPIC_*` settings and their tests. The code stays in the git history (last in v2.36) if a free or paid way to run it ever makes sense.
- **Kept on purpose:** the `ai_usage` table and `readiness_results.aiSuggestion` column, marked unused in the schema. Dropping them deletes data and needs a migration for no gain.
- **Privacy and About** say there are no AI features, instead of "switched off".
- **Options considered:** keep it switched off (upkeep for code nobody can use); upgrade the SDK (the same upkeep, plus a major version to test with no real calls).

## 2026-12-22 — v2.36: the home checker's title gets its line back

v2.34 put Type beside the title. In the two-column card that left the title box 133px wide on a desktop and 67px at 1024px, for an example title that needs 187px; phones cut it by a few pixels too. The tests checked that the page didn't scroll sideways, not that the title could be read. The title now takes the full width and Type sits on the line below, with its label beside it, so the card grows by one short line. At 1024px a full-width title was still 12px short, so between 1024px and 1279px the gap between the headline and the card is smaller and the card takes the space (a wider card alone pushed the headline onto a fifth line). The card's side padding is 4px tighter there too: Windows and Linux scroll bars take about 15px of the page, which CI caught and a Mac doesn't show. Options considered: a narrower Type box (still too little room at 1024px, even with Type gone the old column barely fits), or a narrower result column (wraps the nine checks). A test now measures all three example titles at seven widths from 320px to 1440px.

## 2026-12-22 — v2.35: security updates

GitHub showed 40 open Dependabot alerts across 8 packages, up from none in mid-November. `pnpm audit` is clean after this.

- **What reached the live site.** Only papaparse (5.7.1): a crafted CSV with one quoted column and no commas took quadratic time. The sprint upload parses on the server, for signed-in users, with a 1 MB cap; at that size it took about 3.5 seconds on a laptop. The Next.js advisories need `use cache`, Edge routes or self-hosting, none of which apply, but Next is the framework, so it goes to 16.4.6 anyway. The critical Vite one needs a Vite development server open to the network: Vite only runs the unit tests here and is not part of the deployed site.
- **How.** Dependabot's two grouped updates (#101 production, #102 development) are merged into one branch and tested together; they contain #99 (next), #103 (vite) and #104 (papaparse). Dependabot couldn't fix the indirect ones by itself, so they are overrides in `pnpm-workspace.yaml`: mysql2, effect and cross-spawn (the Prisma CLI, and ESLint for the last), minimatch (ESLint), and tar 8 (a major version, but only the install script of the demo video's voice library uses it, and that script isn't allowed to run). minimatch 3 stays for ESLint 9: the advisories start at 7.4. semver was fixed by refreshing the lockfile.
- **Left open:** #91, the AI SDK's major version (no alert), and #100, the CI actions (no alert).

## 2026-11-12 — v2.34: the home checker's type, and the nightly sync's first night

Two items left open after v2.33; the user said "do both".

- **The home page's live checker** has the Type choice too (the shared Story / Bug / Task list), shows the type note and the reason a story is held back, and lists "Worth a second look" under the card when a pasted draft has any. v2.33 left it out as a design question: it is a small three-field card. The type sits beside the title, and the notes only appear for a draft that has them, so the card looks the same for the three examples. Picking an example puts the type back to Story.
- **Nightly Jira sync, the run at a sprint's start.** The job synced projects with a sprint whose start date was on or before UTC's today. Sprint dates are the owner's own calendar days, and the job runs at 22:00 UTC, which is already the next day east of UTC+2: the run that falls in the first hours of a sprint's first day there was skipped, so the sprint began with statuses from the last manual sync. Changes made during day one were always picked up by the following run; this adds the one at the start, it doesn't make anything arrive a day sooner (the review before the PR caught the first wording claiming that). The end of a sprint already had a day of grace for owners behind UTC; the start now has one too (`runningSprintWindow`). West of UTC the grace means a run on the evening before the sprint starts. It does what pressing Sync that evening would: refreshes the backlog and, if the baseline is already locked, records what changed in Jira since. Accepted: a locked baseline is the commitment, whenever the calendar says day one begins. Left as it is: the refinement page's own "which sprint is running" check uses UTC's day without grace, so for a few hours at either end of a sprint its stories can show under "Not ready yet"; widening it would hide a finished sprint's leftovers from refinement for a day. Found because the end-to-end test for the nightly sync fails on a machine in UTC+3 between midnight and 03:00; it passes at any hour now.
- The home page said "Jira projects sync each night"; it's "a Jira project syncs each night while its sprint is running", which is what the job does (a connected project with no running sprint keeps its last manual sync).

## 2026-11-12 — v2.33: four confirmed fixes from an end-to-end evaluation (rules v10)

An evaluation as a first-time Product Owner walked the live site signed out and a whole sprint on a local copy with an invented backlog. It left a list of confirmed problems and a list of ideas that need real users; the user asked for the four confirmed, small ones.

- **The public checker has a Type choice** (Story by default, Bug, Task) and uses the scorer's own handling of types, so a bug gets the same result there as in a project. Before, the same bug scored 40 on the demo page, with "Doesn't follow As a … I want … so that …", and 65 in a project: a visitor's first test of a bug showed behaviour the product doesn't have. A select, not the app's free-text field: three choices are enough to show the behaviour.
- **The public checker shows "Worth a second look".** A draft with chat leftovers was told 'See "Worth a second look"' and the notes weren't on the page.
- **Placeholders in any case.** The bracket pattern was case-sensitive, so "[Add criteria here]" and "[Insert acceptance criteria]" weren't flagged and the story stayed Ready, while "[add criteria here]" was caught. A pasted draft's placeholders usually start with a capital. "TBD" and "TODO" on their own still count only in capitals: "todo" is also a plain word ("a todo list"). The review before the PR found the first version too broad, and since a placeholder holds a story below Ready it now errs towards not finding one: a bracket isn't a placeholder when it's a link ("[Add a card|https://…]", "[Your account](https://…)") or names something on screen ("Clicking [Add to basket]", "the [Your orders] tab"), and angle brackets still count only in small letters, so "<Shift Tab>" isn't one. "[Add to basket] is disabled" with no such word around it would still be flagged; that was already true in lower case. A placeholder holds a story below Ready, so stored bands can change: rules v10, every project re-scored once. Scores don't change; some bands go from Ready to Needs work, which is the point.
- **"Weakest first" is by band, then score** (`byWeakest`), in the backlog, the shared backlog and the demo. A story held at Needs work with a score of 100 (chat leftovers, not estimated, too big) listed after every Ready story, where a PO scanning the top for what to fix would miss it. Ties still fall back to priority.
- **The home badge names the newest release.** It showed the latest release flagged `feature`, and nobody flagged one after v2.26, so it announced "our own address" for six releases. It now shows the newest changelog entry's version and date with "see what's new"; the `feature` flag is gone. Not replaced by another hand-picked message, which would go stale the same way.

Not done here, because they need real users first: accepting job stories; scoring a CSV on the demo page without sign-in; flagging criteria that fit any ticket ("All tests pass").

## 2026-11-11 — v2.32: using the site at work is fine; the old address redirects with a 301

- **Work use.** The product-owner review (2026-11-03) found that a PO at a company couldn't tell whether using Sprintwise for work was allowed: the Terms said the code is PolyForm Noncommercial and "commercial use needs permission", and the home FAQ said "The code's license allows noncommercial use only". Both are about the code, but read as if they were about the site. Sprintwise is built for other POs and teams (see the 2026-10-10 goal), so the Terms now say plainly that using the free site for work, alone or with a team at a company, is fine, and that the license covers the code: running your own copy in a business, or selling it, needs permission. The FAQ question became "Is it free? Can I use it at work? Can I see the code?". Terms "Last updated" moved to 11 November; this changelog entry is the notice the Terms promise for a big change. Options considered: leave it (keeps the doubt that stops team adoption); change the code license (not needed: the question was about the site, not the code).
- **301 instead of 308.** Google Search Console's Change of Address tool failed three times with "301-redirect from homepage: Couldn't fetch the page", although URL Inspection's live test fetched the old home page and found the new canonical. The redirect was `"permanent": true` (Vercel sends 308); it is now `"statusCode": 301`. Both are permanent and Google treats them the same in normal crawling; the tool's check is the only reason for the change. It can only be verified on the live old host (preview deployments don't match the host condition). If the tool still fails with a 301, the cause is elsewhere and the redirect stays.

## 2026-11-11 — v2.31.1: a review of v2.31 found a regression in it (rules v9)

A code review of v2.31 on the day it shipped, and a first check against two real exports from the personal Jira test site, found:

- **A regression (fixed).** v2.31 read "Background", "Examples", "Rules", "Test cases" and "Cases" as labels inside the criteria, like "Scenario 1:". Those are also the names of whole sections that follow the criteria, so a "h3. Background" after the criteria no longer ended them: its text was counted as criteria (a score fell from 100 to 85 on a vague word there, against the release note's "scores can only go up"), and because sending criteria to Jira rewrites exactly what was read as criteria, a Send would have replaced that section in the Jira issue. Now only "Scenario" / "Scenario Outline" lines are read through. Rules v9, so anything scored in the hours v8 was live is scored again. Lesson recorded: a change to what counts as the criteria section is also a change to what a Send overwrites; test both.
- **Short headings stay strict.** v2.31 also let "- AC", "(AC)" and "A/C:" start the section. A bullet "- AC" is more likely a list item, and the first heading wins, so a false one hides the real one. "AC" and "ACs" count only as a line of their own (with bold or a colon); the written-out forms keep the looser match ("Acceptance Criteria (AC):", "+Acceptance Criteria+", "- Acceptance criteria").
- **Export steps.** Checked on the real site: the export is under the ⋯ menu of Filters → Search work items, and the option is "CSV - all fields". "CSV - my defaults" has no Description or story points column (both of v2.31's warnings fire on it, as intended). The page and guide now say so.
- **Smaller.** A file that isn't clean UTF-8 is read as Windows Western European only when nothing in it decoded as UTF-8 beyond plain ASCII; one damaged character no longer garbles every accent. "A User task", "A UX review" (not "An"). The phone move arrows use aria-disabled so focus isn't dropped at the ends of the list. One `fitText` helper instead of two copies.
- **Left as they are:** a second, different want split between title and description passes C8 (the v2.31 trade-off); a cut-short description can end inside a code block (the Jira connection has always done the same).

What held up against the real exports (12 invented issues, 51 columns): columns matched, points read from "Custom field (Story point estimate)", epic from Parent summary, a 5,000+ character description cut short with its criteria kept, Arabic and emoji titles, epic and sub-task left unticked. Re-scoring from v7 was checked on 6,085 local test stories: none changed, so none fell (they don't contain the patterns v8 reads differently).

## 2026-11-11 — v2.31: a brand-new user's own Jira export, also on a phone (rules v8)

A fifth QA round took the one path the product-owner review couldn't test: a new account importing a real-shaped Jira export (100-odd columns in spirit: repeated headers, wiki markup, two points columns, epics and sub-tasks mixed in), then using the backlog on a phone. A read-only code review ran alongside; every finding was reproduced by hand before it was reported, and the ones only suspected (older Jira Server epic columns, bold markup around the role) were left out. The user said "do the recommendation": all eight bugs and four tweaks as one release.

Scoring (rules v8, every project re-scored once on its next visit; scores can only rise):
- **Criteria in the description, more headings.** "ACs:", "A/C:", "Acceptance Criteria (AC):", "+Acceptance Criteria+" and "Acceptance criterion" now start the section. The import page already promised "if your team writes acceptance criteria inside the description, nothing needs to change"; these lost 35 points with "No acceptance criteria".
- **Scenario labels.** "Scenario 1:" or "*Scenario: card declined*" under the heading used to end the section at once (a capitalised line ending in a colon reads as the next heading), leaving no criteria. They are now read through and not counted as criteria. "Rule: …" and "Example: …" with text after them stay criteria; only "Example 2:" style labels are skipped. Not done: treating any heading straight after the criteria heading as a sub-heading, since an empty criteria section followed by "Notes:" would then swallow the notes.
- **One want said twice.** "I want" is counted in the title and the description apiece, not across both: a Jira summary often repeats the sentence that opens the description. Two wants inside the description still fail. A second, different want split between title and description now passes; that is rarer than the repeat.
- **Web addresses.** Vague words inside a web address (bare or a Jira link's target) don't count.
- Left alone: one Given/When/Then scenario counts as three criteria. Tightening it would lower existing scores.

Import:
- **Two points columns.** The fuller of "Story Points" and "Story point estimate" is still the main one, but a row with nothing there reads the other (a site with both kinds of project fills one per project). A column the person picked is used as it is.
- **No points column** gets a warning like the ones for description and criteria; every story would otherwise lose 20 points and be held below Ready with only the collapsed column summary as a clue.
- **Long text is cut short, not refused**, as the Jira connection already did: over 5,000 characters ends with "… [cut short here; the full text is in your file]", and criteria past the cut move to their own field first. Both notes start the same way, and a field carrying either is never sent back to Jira over the full text.
- **Excel's plain CSV.** A file that isn't valid UTF-8 is read as Windows Western European instead of turning "é" into "�".

Phone backlog: the title had about 55px beside a 160px status list. Each row is now a small grid on phones (tick box and score on the left; title, band and points, then the status and move arrows under it). The status list is not rendered twice (the tests and screen readers find it by its label), so the table itself is laid out as blocks, with the table roles written out so it is still read as a table. Phones had no way to reorder (a touch on a drag handle scrolls the page): up and down arrows move a story one step.

Tweaks: "An Epic doesn't need…"; the import page and guide say how to export from Jira; the import preview shows the band on phones; the empty-backlog new-sprint message links to Import and Score a story.

## 2026-11-03 — v2.30: three wording fixes from a product-owner review

A skeptical product-owner review of the live site and a second opinion on it left three low-risk, certain findings, all about what the product says, not how it scores. Nothing in the rules, weights, thresholds or settings changed (`RULES_VERSION` stays 7), so no existing score moves.

- **A full score says what it means.** "Every check passed" next to a 100 invited reading it as "this story is clear". The score card (story page, refinement, editor, home and demo checkers) now adds one line: 100 means all nine checks passed, not that the story is clear or ready for the team. The rules read wording; they can't see whether a team understands the story.
- **The report shows its sums.** Added 3, removed 5 and net +18.8% only reconcile through re-estimates, which sat in small print. The metrics panel and the report now print, from the same figures as the tiles, how added, removed and re-estimated points make the net change, what churn adds up (re-estimates count whether up or down), and that completion is divided by the day-one baseline, so work added later isn't counted even when it's done (the burn-up chart does show it).
- **The benefit message no longer overclaims.** Only "so that …" counts as a benefit (C4). A story saying "because …", "in order to …" or "so I can …" was told "no benefit is stated". It now says it gives a reason but Sprintwise counts a benefit only when written as "so that …". The score is unchanged.

- **The one-page report, re-measured.** Adding the sums first pushed the printed report's footer onto a second page, and measuring showed the promise was already thinner than it looked: with a goal, reasons and the readiness comparison all present, the sample report fitted 6 scope-change rows and spilled at 7, so the cap of 10 rows was only safe for a sparse report. Rows and section gaps are now tighter on paper (print only), the report lists 8 rows (the sample fits 10, and a worst case of 80-character names, a 300-character goal, reasons and an unestimated-story note fits 8), and the printed sums leave out the churn line. A test prints the sample report with a full log.
- **Old saved explanations need no refresh.** A story's saved result keeps the explanation text it was scored with, but nothing reads it back: the story, refinement and shared pages score live, the backlog list reads only the rule ids, and the CSV export carries only the check names. Checked by planting the old wording in a saved result and looking at each page and the export.

Considered and not done: counting "because" or "so I can" as a benefit, or accepting job-story wording. That changes every project's scores and needs a rules version; it waits for evidence of how many real backlogs write stories that way. Also left alone: exempting small tickets from criteria, per-rule switches, and scoring a CSV on the demo page without sign-in.

## 2026-10-30 — v2.29: a security review, and the gaps it found

The user asked for 27 security measures "so hackers can't get into my vibe-coded app". Most already existed, so the work was an audit: prove each measure's status (live probes against sprintwise.app that read only and create nothing, plus three read-only code reviews: access control, injection and uploads, supply chain and secrets), fix only confirmed gaps, then test every protection. Result: no way found for one user or a visitor to reach someone else's data or the owner's page; no real secret in the code, history or the browser bundle (GitHub secret scanning: 0 alerts); `pnpm audit` clean.

Fixed:
- **Test-only settings on a real server.** `ENABLE_TEST_SIGN_IN`, `JIRA_FAKE` and `AI_FAKE_RESPONSES` were refused only on Vercel. The repo is public and licensed for noncommercial self-hosting, so a Docker or VPS deploy with one set would have had open email sign-up (limiter off), a fake Jira and an open cron. They now also need `BETTER_AUTH_URL` to be localhost (`local-server.ts`), and the cron routes without `CRON_SECRET` run only on a local server. `NODE_ENV` couldn't be used: the end-to-end tests and the demo recording run a production build.
- **Unused library endpoints closed** (update-user, change-email, change-password, set-password, delete-user, list-accounts, unlink-account, list-sessions, revoke-*). A user could set their own name or image to anything.
- **Rate limits and caps.** Saving, moving and deleting stories had none (an `edit` limit of 600 per 10 minutes now; over it, forms say so and button actions do nothing). One account is capped at 5,000 stories (it was 10 projects of 1,000, about 100 MB of text per account on a small free database). The count is taken without a cross-project lock, so parallel saves can overshoot a little; each project's own cap stays exact. Making a project or report public now checks the session against the database.
- **Input.** A NUL character in pasted or imported text made Postgres reject the whole save with the "offline or signed out" message; it is removed from pasted text and reported clearly for imports. The import size is checked on the server too (the browser's check could be skipped). Jira link labels now always show the real host (a label like "Reset your password" could hide a phishing address in text written by another Jira user, shown to anonymous viewers of share links). The left-out list of deleted Jira keys is de-duplicated and capped at 5,000.
- **Logs.** Three error logs could carry story text through Prisma's messages; they now log the error's name and code (`log.ts`).
- **Monitoring (counts only).** A `security_counts` table holds a count per day for four kinds: account limits hit, sign-in refused for too many requests, sign-in refused for a foreign origin or address, nightly job called without its secret. Shown on Insights; deleted after 90 days; no IP, user or detail, so Privacy only gained one line. No third-party monitoring: it would add a data processor. Counts are written immediately and awaited (a first version held them for 10 seconds and under-reported bursts; found by testing a flood). Anonymous usage counts older than about six months are now pruned too.
- **Other.** better-auth 1.7.7 → 1.7.14 (cookie attributes, database rate limiter, OAuth callback checks); unused `@types/pg` removed; HSTS `includeSubDomains` and `Cross-Origin-Opener-Policy: same-origin`; the production build now stops with a named problem (never a value) if a required setting is missing, weak or a test-only flag is set; the local database is bound to 127.0.0.1; the database and end-to-end tests refuse a database that isn't on this machine.

Accepted, not changed: `script-src 'unsafe-inline'` (a per-request nonce would make every public page dynamic again, undoing v2.28; there is no injection sink and no user HTML); GitHub-only sign-in means no passwords, password resets or payments exist, so those checklist items don't apply; no CORS headers at all (the API is same-origin only, verified).

Yours, not Claude's: nothing was found to revoke or replace. Rotating any key, and any Neon, Vercel, GitHub or Atlassian console setting, is the user's (see the security review note in the hub). Rate limits for public share pages need a Vercel firewall rule.

## 2026-10-26 — v2.28: the public site, through a first-time Product Owner's eyes

A fourth QA round looked only at the public site, as a PO arriving from Google or LinkedIn would: clarity, trust, the path to sign-in, phones, speed and search after the move to sprintwise.app. The user said "do them all, in your order", including three wording decisions offered for a yes or no.

- **Speed.** Every public page was rendered per visit (`no-store`, never cached) only because the shared header read the session on the server to choose between "Sign in" and "Open app". That choice now happens in the browser (Better Auth's `useSession`), so the public pages are static and served from Vercel's CDN; `revalidate` on the home page and demo, which rebuilds the date-relative sample sprint daily, now takes effect. Until the browser knows, the button shows sign-in. Side effect found by the tests: locally, `next start` sends these pages with `stale-while-revalidate`, so background prefetch refreshes never let the network go idle; one test now waits for its heading instead of "networkidle". Vercel sends browsers `max-age=0, must-revalidate`, so visitors aren't affected.
- **Next steps.** The demo ended without a way to sign up, and on phones the header's sign-in sits in the menu; it now ends with a sign-in block. The home page's closing call to action offered "Read the code" (for developers), now sign-in. Both add one line for POs without GitHub; GitHub-only sign-in itself stays (decided 2026-10-10).
- **Accuracy.** The home page still said sprints are tracked by uploading snapshots; since the backlog-picked sprint (and v2.17's nightly sync) that's the CSV path only. Wording now matches Product and Guide.
- **Trust (user's yes).** Privacy says data is stored in the EU (Vercel fra1, Neon eu-central-1, Frankfurt). The Terms replace "may shut down without notice" with a promise of 30 days' notice and a CSV export. The About page drops CV-style lines ("I wrote the requirements…", "18 v1 stories") and "to avoid running costs" for wording about how the product is run and that no story text goes to an AI.
- **Repetition.** "Nine fixed rules" appeared about eight times on the home page; it stays in the stats, the rules section and the Definition of Ready answer.
- **Smaller:** an eyebrow says who it's for; the "Two questions" heading now states them; the hero badge points at the new address (v2.26 marked as a feature); demo tabs shortened to fit 375px; a scroll shadow on sideways-scrolling tables; larger footer tap targets; the 404 page offers Home and the demo, and "Your projects" only when signed in; `/demo/report` gets its own description and a sitemap entry; only the changelog carries a sitemap date, since the others don't change per release; the demo video re-recorded with the new address.

## 2026-10-25 — v2.27: security updates

GitHub showed six Dependabot alerts, all for Vite (a dev-server library Vitest pulls in, never run in production). `pnpm audit` found more that GitHub hadn't flagged yet: two critical Next.js advisories (remote code execution through the Image Optimization API and through `use cache`) and a denial-of-service one, fixed in 16.4.1, plus a Zod memory-exhaustion advisory (fixed in 4.6.6) and four for the Prisma CLI's fast-uri. Sprintwise uses neither `next/image` nor `use cache`, but Next serves the image endpoint on every site, so the upgrade was treated as urgent. Next and eslint-config-next go to 16.4.3, Zod to 4.6.7, fast-uri gets an override like the other Prisma CLI fixes. Vite is now a direct dev dependency (^8.3.5): Vitest takes it as a peer, and pnpm overrides don't reach auto-installed peers. Audit clean; all unit, database and end-to-end tests pass. Lesson: run `pnpm audit` alongside reading Dependabot, which can lag.

## 2026-10-25 — v2.26: the site moves to sprintwise.app

The user bought sprintwise.app at Dynadot ($8 the first year, $14.50 a year after). Options compared: .app or .dev at Dynadot, .net or .app at GoDaddy (cheaper the first year, about twice the price after), and cheap-first-year endings like .live (over $30 a year after). .app says what Sprintwise is and costs least over three years. The bare address is the main one; www redirects to it. The old vercel.app address sends every page to the same path on the new one with a permanent redirect (vercel.json), so shared links and search results keep working. Two paths are left alone: the nightly jobs (`/api/cron/*`), since Vercel Cron may call the old address and doesn't follow redirects, and the Search Console ownership file, which keeps the old property verified for Google's change-of-address tool. Sessions don't move between addresses, so people sign in once more. The demo video still says the old address; it redirects, so re-recording is optional.

## 2026-10-20 — v2.25: page titles in the words people search for

A Google search for "sprintwise" (2026-10-20) put our site 6th on page one, below sprintwise.ai (an unrelated sprint services company with the exact-match domain) and several social pages; the GitHub repo was 3rd. TMview found no "Sprintwise" trademark in the US, EU, UK or WIPO registers, so the name stays. Being first for the name alone is unlikely, so titles and descriptions now also target what Product Owners search for: "user story readiness checker", "Definition of Ready", "acceptance criteria", "scope creep", "sprint planning". The user approved the list and asked that it not be repetitive, so each phrase appears once per page's title and description and different pages use different phrases. The home headline is unchanged. A new FAQ answer covers the Definition of Ready. "Open source" became "code you can read on GitHub", since PolyForm Noncommercial isn't an open-source license.

## 2026-10-19 — v2.24: the code's license changes from MIT to PolyForm Noncommercial

The user asked whether the public code could be taken. Under MIT, anyone may copy, change and sell it. Options: make the repository private (stops access, but recruiters can't read the code, and GitHub's free CodeQL scanning and secret scanning are paid for private repositories); change the license and stay public; or both. Chosen: PolyForm Noncommercial 1.0.0 (text from SPDX), so the code stays readable and GitHub's free security checks keep running, while use in a product or business needs permission. Copies taken before the change keep MIT; GitHub showed 0 forks. The product itself stays free to use. Not legal advice: if Sprintwise earns money, a lawyer should check the license and a trademark on the name.

Also: the public footer now says "Made by Nader Absy", linking to naderabsy.com. This reverses the 2026-10-10 choice of no name. The user's name was already public (license, GitHub, the Atlassian app's vendor field), and a named person makes a tool that connects to a company's Jira easier to trust. No email or phone: feedback stays on the GitHub form.

Also: so a Google search for "Sprintwise" finds the site (on 2026-10-19 it wasn't indexed; nothing well known shares the name), the home page carries schema.org JSON-LD (WebSite, SoftwareApplication with a free offer and the author, FAQPage), and the layout can carry Google Search Console's ownership meta tag (`GOOGLE_SITE_VERIFICATION` in site.ts, filled once the user creates the property). Title, canonical, sitemap and robots were already in place (v2.20).

## 2026-10-16 — v2.23: screens, scoring and upkeep, from the code review

The second half of the review (see v2.22).

1. **Scoring, rules v7:** `splitCriteria` strips a list number only when a space follows ("2.5 MB" keeps its "2.") and drops lines with no letter or digit (empty bullets, rules). When criteria come from the description, that section is left out of the story text (`withoutCriteriaSection`), so a vague word there fails C3 only, and "I want" in the criteria doesn't fail C8. An "Acceptance criteria" heading (bold, "##") isn't an AI leftover. Caps are named in one order everywhere: not estimated, too big, team checks, then a re-read.
2. **Trends:** the "more Ready, more done" line needs the two halves to differ by 5+ points in readiness.
3. **Imports:** the points column with the most values wins when a file has two; points must be digits with an optional decimal; a row with extra cells gets a warning; the export's guard apostrophe before a tab is removed on re-import.
4. **Screens:** Enter in the import Search box doesn't submit (in the JQL box it previews); change-log rows are keyed by change id; `/refine` always redirects to `?story=`; `SprintDay` uses `useSyncExternalStore` (suppressHydrationWarning kept the server's text); QuickField no longer re-mounts its form after a save, and saving controls use `aria-disabled`, so focus stays; ConfirmButton, ShareLink, the nightly toggle and the two plain forms (`ActionButton`) use `attempt`.
5. **Back button:** rather than an extra history entry (which fights Next's router state), the editor keeps unsaved typing in `sessionStorage` (`useStoryDraft`) and offers it back while the story is unchanged; saving or Cancel drops it.
6. **Phones:** the band and cap note are written under the title when the Band column is hidden.
7. **Sprint page:** stories are sent with their criteria as the list the score reads, on both sides of the snapshot preview's comparison (descriptions stay on the server). Sending criteria only for stories without a saved band was considered, but the snapshot preview compares criteria and would have shown false changes.
8. **Upkeep:** `engines.node` is `24.x`; database tests (`pnpm test:db`, `*.db.test.ts`) run against Postgres locally and in CI, with a `migrate diff --exit-code` check that the migrations build the schema; shared `JQL_MAX`, `wantedByDefault` (import ticks and Sync), and sample stories saved through `saveStories`; SECURITY.md, README and `.env.example` updated; the repo's CLAUDE.md states the real ownership rule. Not done: splitting `actions.ts` (large, but each action is short and covered by e2e tests; a split is churn without a user benefit now) and sharing the tracked-sprint filter with the nightly sync (they differ on purpose: the nightly sync only runs for sprints that have started).

## 2026-10-16 — v2.22.1: the token lock

v2.22's token lock used `$queryRaw` for `pg_advisory_xact_lock`, which returns `void`, a column Prisma can't read. The error was caught as "The Jira connection has expired", so every Jira action failed on the live site; local e2e tests use the pretend Jira, which never takes the lock. Found within the hour by the planned live check on the real Jira site. Fix: `$executeRaw` (in `lockToken`), and the catch now logs the real error. v2.23 adds a database test that takes the lock.

## 2026-10-16 — v2.22: data safety and Jira, from a full code review

The user asked for a review of the whole codebase. Six read-only reviewers looked at security, data integrity, scoring logic, Jira, pages and upkeep; every finding was checked (several reproduced) before reporting. No way was found for one account to see or change another's data. The user asked for all fixes, in two releases: this one for anything that can lose or overwrite text, v2.23 for screens, scoring and upkeep.

1. **Re-import with fewer columns:** a column missing from the file used to blank that field on existing stories (and log fake re-estimates). The form now sends which columns the file had (`fields`), and `saveStories` keeps the saved value of every field the file lacks. Options: warn only (rejected: the default ticks would still overwrite), or skip existing stories (rejected: re-importing to refresh statuses is common).
2. **Jira base (`stories.jiraBase`):** each story remembers its title, description, criteria and points as Jira last gave them. Send reads the issue first and writes only fields edited here (`planSend`); a field changed in Jira too since that read is a conflict and isn't sent (the PO copies it by hand, then Mark as copied). Sync merges an edited story field by field (`mergeEdited`): Jira's changes to fields not edited here come in, edits stay, status/epic/type always follow Jira. Stories from before v2.22 have no base and keep the old behaviour until their next sync or import. Options: compare Jira's `updated` timestamp and refuse any send after a Jira change (rejected: blocks every send whenever anyone touches the issue, even a status change); always overwrite (the bug).
3. **Criteria into the description:** reading and writing share one section rule (`criteriaSection`): it ends at a heading, a code/panel/table/rule, or a paragraph after a blank line once the section has list items. Criteria go into Jira's current description, not Sprintwise's copy. The read side changed, so **RULES_VERSION 6**.
4. **Finished issues:** the suggested search leaves Done out, so Sync now looks up, by key (`key in (…)`, 100 a request, up to 500), the project's unfinished stories the search didn't return, limited to the Jira prefixes seen. Tested on the real site: missing keys and unknown project keys are simply absent, not an error. Keys Jira no longer has are reported.
5. **Points field:** Send asks Jira which fields the issue can edit (`expand=editmeta`) and writes points to the field that holds the estimate, else the first editable one. Fields Jira won't take keep the story edited (it used to be cleared, so the next Sync undid the edit). Titles over Jira's 255 characters aren't sent.
6. **Left out on purpose (`projects.jiraLeftOut`):** a Jira import stores the keys it showed but didn't tick, and deleting a story adds its key; Sync adds any other new issue, including older ones that join the search later (e.g. pulled into the sprint). Projects imported before keep the "created after the last sync" rule.
7. **Change log:** criteria are compared as the score reads them (`criteriaOf`), so moving them between the description and the field isn't a change, and edits inside the description are.
8. **Nightly sync:** each project in its own try/catch with `console.error` of the reason; `updateMany` so a deleted project can't stop the run; each project's Jira paging stops after 90 s (`deadline`), so 2 min + 90 s + one request + the save fits Vercel's 300 s.
9. **Snapshots:** a "snapshot" action limit (40 per 10 min), and the room check moved inside the saving transaction after locking the owner, with a 50 MB text cap besides the 100,000-copy cap. Undo baseline locks the sprint like every snapshot save.
10. **Jira connection:** linking an Atlassian account deletes the user's other Atlassian rows (`databaseHooks.account.create.after`); `jiraAccount` takes the newest. Token use is serialised per account with a Postgres advisory lock, because Atlassian rotates refresh tokens and two refreshes at once would leave one holding a dead token; a token with under 2 minutes left is refreshed first.
11. **Scores:** `saveStories` reads the rule settings under the project lock; `rescoreProject` and `refreshStaleScores` lock the project and read stories under it, and write scores 500 rows a statement (`writeScores`) instead of one statement per story, which could pass Prisma's 5-second transaction limit.

Also: the pretend Jira moved to `jira-fake.ts`, with state per user (tests in parallel no longer share issues) and a test-only `/api/test/jira` route for "a teammate's change in Jira", both refused on Vercel. The local `node_modules` was behind the lockfile; reinstalled.

## 2026-10-13 — v2.21: tested against a real Jira site

The pretend Jira can't show what Jira Cloud really sends, so the user signed in to their personal Atlassian account (site sprintwise-test, a team-managed project with Feature/Task/Epic/Subtask types and an Idea status) and I added 12 issues labelled `sprintwise-qa`: a table and info panel, nested bullets and inline/blocked code, a description over 10,000 characters with criteria at the end, Arabic text, a checklist, criteria under a bold label as a numbered list, criteria in an expand, a 0.5-point story, an epic with two children, a sub-task and a Done issue. Then a new live project "Real Jira QA": preview, import, edit and Send to Jira, change status and points in Jira and add an issue, Sync. Connection, import (8 issues in about 4 s), unticking, Send (criteria into the description, as the site has no field) and Sync (status, points, new issue) all worked. Fixed:

1. **Numbered lists as AI leftovers:** Jira writes ordered lists as "# item", which the Markdown-heading leftover check matched, capping those stories at Needs work. A "#" line now counts only when it stands alone (`markdownHeading`).
2. **Braces in inline code:** v2.20 barred "{" inside {{…}} to stop a brace flood being slow; now only another "{{" is barred, which is as quick and keeps {{GET /cards/{id}}}.
3. **Code as a criterion:** a criteria section ends at a {code}, {noformat}, panel, table or rule.
4. **Panels:** {panel}, {info}, {note}, {tip}, {warning}, {quote} and {expand} become a box block parsed recursively; the same tag closes it, so nesting is shallow.
5. **Checklists:** Jira's wiki for a ticked task item is "-text-" (strikethrough), now shown struck; text with "* " bullets counts as Jira markup.
6. **Long descriptions:** before cutting a description over 5,000 characters, an "Acceptance criteria" section is moved to the empty criteria column.
7. **Sub-task parents:** the parent of a sub-task is a story, so it isn't used as the epic (Jira search and CSV export alike).
8. **Statuses in Jira projects:** Send doesn't write statuses and Sync restores Jira's, so the Jira bar and the sprint page say statuses come from Jira.

Also: the edit page's tab shows the story key.

## 2026-10-13 — v2.20: a third round, from new angles

Rounds one and two walked the happy path on a local build. This round changed who, when and what goes wrong: a hostile second account and hostile text, things failing mid-task, a year's worth of data and other time zones, and a first-time visitor (search results, link previews). Two read-only code reviews ran alongside; their findings were checked before acting. What held up: another account gets "not found" everywhere; shared links leak no email, Jira site or search; double clicks don't duplicate; Arabic and emoji store and export correctly; with about 670 stories and 20 sprints every page was ready in under 0.6 s locally and a full re-score took under 1 s; a cold live database answered in 1.4 s, then about 0.3 s.

Changes (the user asked for all of them):

1. **Failed saves:** every form's action is wrapped (`guarded`, `src/lib/safe-action.ts`), so a request that fails returns "Couldn't save… what you typed is still here" into the form instead of React handing the error to Next's bare global error page, which lost the typing. Buttons that call actions directly use `attempt`; a failed reorder puts the row back, a failed reason tag says "Not saved". Signed-out saves: `proxy.ts` answers server-action posts without a cookie with 401, and `requireUser` throws (not redirects) inside an action, so the page stays put. Branded `error.tsx` for projects and account, and a `global-error.tsx`, catch anything left.
2. **Jira site:** `previewFromJira` saves nothing; `importStories` saves the site and search after checking the site against the user's sites again. A project already linked to one site refuses another (`otherSite`), because Send updates issues by key and could overwrite another team's issue.
3. **Formula bypass:** "- word" stays unescaped only when the cell has none of `( ) & ! | =`.
4. **Long words:** `overflow-wrap: anywhere` on text elements; plain story text also `break-words`.
5. **Keys:** `normalizeKey` NFC-normalizes and strips format characters (`\p{Cf}`: zero-width, bidi marks). `nextStoryKey` counts only `STORY-` plus up to nine digits.
6. **Day count:** `SprintDay` is a client component using the viewer's date; the server's UTC day said "Starts in 1 day" on day one east of UTC.
7. **Limits under concurrency:** `withinLimit` locks the owner row (`FOR UPDATE`) and re-counts inside the transaction for projects, stories and sprints; `saveStories` does the same with `maxStories`.
8. **Abuse limits:** at most 100,000 story copies across an account's snapshots (a busy team stores about 20,000 a year); per-account windows (`action_limits` table, one atomic upsert) of 40 Jira requests, 30 imports and 30 rule changes per 10 minutes. The `{{code}}` pattern no longer scans 500 characters per brace, which made a hostile shared backlog cost seconds of CPU per view.
9. **Jira failures:** a Reconnect Jira button next to "Connect Jira again" messages; timeouts and network errors say Jira was slow, not the user's connection; 429 stops a Send (with Retry-After); Send fetches the token and field ids once and stops after 40 s with "Not sent yet: …"; a database error while saving a Sync says nothing changed. The nightly budget is 2 minutes (a slow Jira can take 3 for one project), and a job records "Started, but didn't finish" before running, so a run stopped at the platform limit shows on Insights. Database connections time out after 15 s.
10. **Display:** `cutText` cuts at grapheme boundaries (no "�" from split emoji); Jira bullet indents stop at depth 6; a link whose label is an address on another host shows the real host.
11. **First impressions:** `pageMeta` gives each public page its own title, description, canonical address and preview (the image must be named again, since a page's openGraph replaces the inherited one); the home title carries the tagline. `robots.txt` keeps signed-in pages and share links out; `sitemap.xml` lists the public pages; an `apple-icon`. The FAQ says the rules read English.

Not done: Vercel Skew Protection (a deploy while a form is open) is a paid-plan setting; fix 1 covers it with a message.

## 2026-10-13 — v2.19: a second full user cycle, and a code review

A second run as a new PO on a local build (sign up, import a Jira-style CSV with duplicate Sprint and Labels columns, a BOM, CRLF, sub-tasks, a 0.5 and a 200-point story; fix a story; plan, lock, re-estimate, add mid-sprint; report, share signed out on a phone, trends, settings, refinement, account), a live speed check, and a read-only code review whose findings were each checked before acting. The public site was already fast (home about 330 KB, LCP under 1 s, no layout shift). The user asked for all of it:

1. **Long Jira text:** issues whose description, criteria or title are over Sprintwise's limits used to fail the row checks, so Sync silently stopped updating them, status included. `issuesAsCsv` now cuts them to fit and ends them with `JIRA_CUT`; an estimate over 1,000 is left blank. Send to Jira refuses a story holding `JIRA_CUT`, so the full text in Jira is never overwritten with the cut copy.
2. **Edits racing a sync or a send:** `saveStories` is now one interactive transaction that locks the project's stories (`FOR UPDATE`) and, for Sync (`keepEdited`), re-checks `editedAt` under the lock. An edit saved meanwhile either waits or is seen and kept. After each Send, `editedAt` is cleared only if it hasn't changed since the read.
3. **Issues created between Preview and Import:** the time saved as `jiraSyncedAt` is the search's, not the import's (the preview hands it to the form; the server accepts it only if within the last day). Sync does the same.
4. **Key reuse:** `nextStoryKey` also counts STORY-n keys in sprint snapshots, so deleting STORY-5 and adding a story can't give the new one STORY-5, which sprints would treat as the old story.
5. **Concurrent snapshots:** `uploadSnapshot` locks the sprint and checks the latest snapshot is still the one it diffed against; otherwise it asks the user to check and save again. Adding a story with a key saved a moment ago in another tab shows a field error instead of the error page.
6. **Decimal comma:** `parsePoints` reads `1,5` as 1.5 (only digits, one comma); most European phone keypads offer no point.
7. **Float leftovers:** `sumPoints` rounds sums to six places; used by metrics, the burn-up, reasons, trends and the sprint forms. `formatPoints` rounds too, and the burn-up's axis ticks are de-duplicated.
8. **Speed:** the Sprints page loads only key, points and status for each sprint's baseline and latest snapshot, instead of every item of every snapshot. The sprint page sends the backlog's saved bands instead of descriptions, and loads in parallel. `createManyAndReturn` adds new stories in two statements. Indexes on `changes.fromSnapshotId` and `toSnapshotId`, which the automatic tracking's replace and every cascade delete use.
9. **Sub-tasks:** unticked at import with a note and not added by Sync (`isSubtask`), like epics.
10. **Criteria warning:** with a Description column but no Acceptance criteria column, the import says stories score low unless their criteria are in the description, instead of "every story will score low".
11. **Capped stories in lists:** `capNote` adds "Too big", "Not estimated", "Team check" or "Needs a re-read" under the band when a score of 80+ is held below Ready, in the backlog and the demo.
12. **Sprint dates:** `sprintStatus` shows "Day 3 of 14 · 11 days left", "Last day" or "Starts in 2 days" on the sprint page and the Sprints list. A new sprint suggests the next name (`nextSprintName`) and starts the day after the last one ends (or today, if later), as long as the last one.
13. **Refinement:** "Not ready yet" leaves out stories in a running sprint's latest snapshot, and says how many; "All unfinished" still shows them.
14. **Report wording:** a running sprint's headline reads "So far: … is done"; "CSV snapshots show when…" is now "Snapshots…", since many sprints follow the backlog.
15. **Shared pages:** a "Made with Sprintwise" card with Try the demo under shared reports and backlogs (not printed). Viewers are the people most likely to try it next.
16. **Small copy:** the home badge shows the newest release that adds something (`Release.feature`), not a fixes release; the account page no longer says "all 1 of your projects"; the project name example is "Mobile app backlog"; story tabs show the key.

## 2026-10-12 — v2.18: fixes from a full user cycle

A run through everything a new PO does (sign up, import a messy Jira export, fix and add stories, refinement, settings, plan, lock, change, report, share, trends, export, phone, dark mode, bad files) on a local build with test sign-in and the pretend Jira. No crashes or console errors; ten fixes:

1. **Long names on a phone:** the projects grid items and the breadcrumb couldn't shrink (`min-w-0`), so a long name widened the page.
2. **Epics:** left unticked at import with a note, like finished work, and Sync doesn't add new ones (`isEpic`). Epics group stories and aren't planned into a sprint; an epic ticked in at import keeps syncing.
3. **Small samples:** the readiness finding needs at least 3 changed and 3 unchanged stories (`MIN_TO_COMPARE`); below that it says so instead of stating a gap one story decides. The demo has 3 and 5.
4. **Re-estimates:** "Re-estimates: +3 pts" under Net change (`reestimateNote`), in grey, since a sprint that grew only through re-estimates showed 0 added and 0 removed.
5. **Keys, changed from the first proposal:** suggesting the project's own prefix (MOB-108) was rejected, because Send to Jira updates the issue with that key and could overwrite an unrelated real issue. Instead the Key field explains STORY-n and says to use the Jira key when the story already exists.
6. **Jira from an empty project:** "Import stories" instead of "Import CSV" (it couldn't be just "Import", which is also a tab), and the empty state and Getting started mention Jira.
7. **Export:** `type` and `epic` columns, names the importer already reads.
8. **Demo dates:** the sample sprint is the last finished Monday-to-Friday fortnight before today (`demoSprintDates`), the history dated from it, and the home and demo pages revalidate daily.
9. **Phone details:** the status select is wider, and the burn-up draws a 360-wide version on phones so its labels aren't shrunk to about 6px.
10. **Label:** the first project's name field has a visible "Project name" label.

## 2026-10-10 — v2.17: nightly Jira sync

**Why:** a sprint built from the backlog records one snapshot a day from the backlog, but a Jira project's backlog only changed when the PO clicked Sync. Skipped days left gaps in the burn-up and dated several days' changes to one.

**Decided (the user took the recommendations):**
- **Which projects:** those with a saved Jira search and a running sprint that follows the backlog (started on or before today, ending today or yesterday at the latest). Others have nothing to record, so they cost no Jira calls.
- **On by default,** with "Turn off nightly sync" in the project's Settings (`Project.nightlySync`).
- **When:** `0 22 * * *` UTC. Hobby crons start within the hour, so 22:00–23:00 UTC: late enough that the day's work lands on that UTC date for Europe, the Middle East and the Americas.
- **Whose connection:** the project owner's own. `accessToken` now asks Better Auth by user id rather than the browser session (as the Atlassian report already did); Better Auth refreshes and stores Atlassian's rotating refresh token. Nightly use keeps it alive past Atlassian's 90-day inactivity limit; it still ends on disconnect, revoke or an Atlassian password change.
- **Same rules as Sync:** the core moved to `syncProjectFromJira` (used by the button and the cron), so edited-here stories stay put and finished new issues aren't added.
- **Failures:** one project's error doesn't stop the others. The reason is stored (`jiraSyncError`) and shown on the backlog until a sync works; no emails. Projects that waited longest go first, and after four of the function's five minutes the rest wait for the next night.
- **Shown:** "last synced 10 Oct automatically" (`jiraAutoSynced`).
- **Privacy page:** says the search also runs once a night while a sprint is running, and that it can be turned off.

**Nightly jobs box (added the same day).** Vercel's free plan keeps about an hour of logs, so a nightly run couldn't be checked the next morning, and longer logs need Pro. Each job now upserts one row in `job_runs` (when, worked or not, one-line summary), and the owner's Insights page shows it, marked Late after 26 hours. Two small writes a day: no cost.

**Later:** following Jira's own sprint membership, so issues pulled into the Jira sprint count as scope added without the PO adding them here.

## 2026-10-10 — v2.16: link previews and a private insights page

**Link previews.** Shared report and backlog links are how stakeholders first meet Sprintwise, and they showed as bare addresses in Slack and Teams. Next's `opengraph-image` files draw a 1200 × 630 card: the site card for every public page, and for share links the sprint or project name with the numbers the page already shows. The image route checks the token exactly like the page, so turning a link off stops the card (a chat app may keep one it already fetched; the Privacy page says so). `metadataBase` comes from `BETTER_AUTH_URL`, falling back to the live address.

**Insights, for whoever runs the site.** Now that Sprintwise is for other people, the question is where new users stop. Options: per-user event tracking (new data about people, needs a privacy change and maybe consent) or totals counted from what's already stored. Chose totals: no new tracking, no cookies, nothing that says who.
- **Funnel:** signed up → created a project → added stories → locked a baseline → tracked a sprint, each as a count of accounts and a share of the step before. Plus Jira connected, links shared, new accounts per week, and the existing anonymous monthly counts.
- **Who sees it:** `/account/insights`, for GitHub account 147534134 (a public number, not a secret). Everyone else gets "Page not found". The owner's own account is left out of the counts.
- **Testing:** with test sign-in on (never on a deploy), a `site-owner-…@example.test` address counts as the owner, so e2e can check both sides.
- **Privacy page:** "Whoever runs Sprintwise sees totals, such as how many accounts have created a project, never who."

## 2026-10-10 — Team editing: parked, co-owner first if users ask

**Question:** should projects get members who can edit, now that Sprintwise is meant for other people to use?

**Plan considered:** Owner and Member roles, invite links (no email service), "edited by" on stories and changes, a check against two people overwriting the same story, each member sending to Jira with their own connection, ownership handover, then live Planning Poker as a later phase.

**Decided: not now.** Sprintwise is built around the Product Owner's job: check stories are ready, then measure how the sprint changed. The team is the audience, and that's already covered:
- **Viewing** scores, the backlog and reports: share links, no account needed.
- **Status and points during the sprint:** the team updates Jira, and Sprintwise picks it up on sync. Asking them to do it here too is double work.
- **Fixing weak stories** is the PO's job; **refinement** works with the PO driving on a shared screen.

Most of the plan (roles, conflict checks, per-person Jira) solves problems users don't have yet.

**If users ask, build a co-owner first:**
- Invite one or two people by link (expires after 7 days, cancellable).
- Same rights as the owner; no roles.
- Show who made each change ("edited by", a "By" column in the change log).
- Decide what happens to the project if the original owner deletes their account (hand over first).
- Privacy and Terms: co-owners see each other's names and pictures.

It covers the real cases, a second PO or the Scrum Master keeping the sprint numbers, and holiday cover, at about a quarter of the full plan's work. Live Planning Poker stays the only truly team-wide idea, worth it only if POs say they'd use it instead of their current tool.

**Revisit when:** feedback asks for shared projects, or two people are found sharing one login.

## 2026-10-10 — v2.15: written for users, not reviewers

**The goal, from the user:** Sprintwise is mainly for other Product Owners and teams to use, not only a portfolio piece. Copy that called it a "portfolio project" (footer, FAQ, About, Privacy, Terms) told visitors not to rely on it.

**Changed:**
- **Wording:** "a free, independent tool" in Privacy and Terms, "Free to use" in the footer and FAQ, "an independent project" on About. No name in these lines, at the user's request; Terms says "Sprintwise's developer".
- **Video ending:** the recruiter-facing "I owned the requirements, backlog and testing…" over the GitHub repo is replaced by a call to action on the signed-out home page: try the demo, or sign in with GitHub. The browser's cookies are cleared first so the visitor's view is filmed.
- **Changelog** moved from the header to the footer (PR #68): first-time visitors need Product, Guide, Demo and About; the changelog is for returning users. The home page's "New: …" badge still links to it.

**Not now:**
- **Google sign-in.** Most POs the user knows have GitHub; revisit later.
- **Team editing.** One owner per project today. Needs planning; to be discussed.

## 2026-10-09 — v2.14: new headline and a re-recorded demo video

**Headline.** "AI writes the tickets. Sprintwise checks they're ready." read as if Sprintwise had an AI that writes tickets, and left out people who write their own. Options offered: "However your stories are written, Sprintwise checks they're ready", "Ready stories in. Scope changes measured.", and "Know your stories are ready before the sprint starts." The user chose the last. The paragraph under it still says "AI-drafted or not".

**Video.** The old one was from v0.6 (3 October) and said "No Jira setup", which stopped being true in v2.2. The user approved a new 17-line script covering Jira import, the AI-draft check, trends, the burn-up, refinement, sharing and the planning helper.
- **Filmed on a local production build**, not the live site: the signed-in scenes need a test user and the pretend Jira, and filming locally keeps every project, sprint and story invented. The script sets the data up off camera, films the public pages signed out, then adds the test session's cookies to the same browser.
- **The share dialog shows the live address.** The local link would read localhost; the script swaps the origin on screen, which is what the live site shows.
- **Length:** 2:57. The labels now say 3 minutes, and the video heading is "Sprintwise in three minutes".
- **Web copies:** MP4 5.3 MB (`-crf 30`) and WebM 4.8 MB (VP9 `-crf 48`; text stays sharp), both with `preload="metadata"`, so nothing downloads until play.

## 2026-10-09 — v2.13: terms, cookies, honest copy, data clean-up

**Asked for:** fix the database SSL warning; a security check; cookie policy and consent banner; remove unsupported claims; alt text, contrast and keyboard checks; terms of service.

**No cookie banner.** Sprintwise sets only the cookies sign-in needs (`better-auth.session_token`, `session_data`, `state`; `__Secure-` on the live site), keeps the theme choice in local storage, and Vercel Analytics is cookieless. Strictly necessary storage and a preference the visitor chose don't need consent, so a banner would add friction and imply tracking that doesn't exist. Instead the Privacy page lists each cookie, and an end-to-end test fails if sign-in sets a cookie the page doesn't name.

**Terms of use page.** Plain English: free and as is, only add work you're allowed to, don't attack the site, content stays yours, Jira changes only on Send, may change or shut down, liability limited as far as the law allows. Not legal advice; written to set honest expectations for a portfolio project.

**Copy audit (a read-only pass over every public page, README and changelog):** no invented stats, testimonials or "secure/GDPR" claims. Fixed:
- "scores compare across teams" contradicted per-project settings;
- "the same story always gets the same score" is true within a project, so it now says so;
- "which writing tools don't do", "The whole product in two minutes" (the video predates Jira and refinement), "Teams rarely answer either with data", "fully usable by keyboard" softened to what tests show;
- changelog lines: the CSP also allows GitHub avatars; "No more CSV files" → "No CSV needed"; "The first step towards teams" → no teammates feature is planned;
- Privacy page omissions: encrypted GitHub tokens, IP-keyed sign-in attempt counts, the `read:me` scope; the demo saves nothing at all;
- README status and Jira limits were stale.
Left alone: the 2-minute video's narration (baked into the audio, and true in its one-project demo) and "0 tickets sent to an AI" (true while AI is off; revisit if it's ever switched on).

**Data clean-up.** Better Auth's `rate_limits` rows are keyed by IP address and were never deleted, for visitors with or without an account. The daily cron now also deletes attempt counts older than a day, ended sessions (IP and browser type) and expired verifications. Same route, so no new `vercel.json` entry or secret.

**SSL warning.** pg 8 treats `sslmode=require` as `verify-full` but warns that pg 9 will weaken it to libpq's "encrypt, don't verify". `withVerifiedSsl` rewrites require/prefer/verify-ca to `verify-full` before connecting, so behaviour is unchanged today and stays strict after the upgrade. Neon's certificates are publicly trusted.

**Checked, nothing to change:**
- **Accessibility:** a temporary sweep ran axe (WCAG 2.2 AA plus best-practice, every impact level) on 20 public and signed-in pages in light and dark themes: 0 findings. 489 Tab stops, every one with a visible focus ring. Images: no `image-alt` findings.
- **Security:** `pnpm audit --prod` clean; open alerts are the dev-only braces and sprintf-js (no patch exists); no CodeQL or secret-scanning alerts; live headers (CSP, HSTS preload, frame DENY, nosniff) in place; protected routes redirect; token endpoints 404; email sign-up disabled; foreign callback URLs refused.

## 2026-10-09 — v2.12: forms keep what was typed

**Found while testing v2.11 on the live site:**
- **Snapshot tick boxes:** after saving a sprint snapshot, the newly ticked stories showed unticked while the form's state still counted them.
- **Story errors:** a story that failed to save (a duplicate key, say) had everything typed cleared.

**Cause:** React 19 resets a form after its `action` runs. That resets uncontrolled fields to their initial values, and the DOM of controlled checkboxes without telling React.

**Fix:**
- **`keepValuesOnSubmit(action)`:** an `onSubmit` that sends the same `FormData`, including the submitter, to the useActionState action in a transition. That skips the reset.
- **Every action form now uses it.** The `action` stays, so the forms still work before JavaScript loads.
- **Regression tests:** the snapshot ticks, and the story kept after a duplicate-key error. Both failed before the fix.

**Also:**
- **"Why scope changed":** the reason legend gives the number of changes as well as points.
- **Planning helper:** "about 2 points a sprint of unplanned work (2 from bugs)".
- **Chart:** the burn-up's Today label stays inside the chart at the right edge.

## 2026-10-09 — v2.11: unplanned work, without buffers or new scales

**The question:** should Sprintwise add a QA buffer, a bug buffer, or T-shirt sizes?

**Decided against all three:**
- **QA buffer.** Testing is part of each story's estimate, because a story isn't done until it's tested. A separate QA number counts testing twice, or invites "done but untested" stories. Teams with an "In QA" stage are already handled: it isn't a done status unless the project says so.
- **Bug buffer.** Sprintwise's velocity is points of the original commitment that got done, and added work doesn't count. When bugs take time, less planned work gets done and velocity is already lower. Taking a buffer off velocity would count the same thing twice. Bug data is also weak:
  - many bugs live only in Jira;
  - they usually have no points;
  - reasons are tagged by hand;
  - three sprints is a small sample.
- **T-shirt sizes.** They size roadmaps and epics, not sprints, and that's outside Sprintwise's job. A second scale brings mapping debates and has no standard Jira field. A story with only a T-shirt size still isn't ready to plan.

**Built instead, to make the existing numbers honest and explained:**
- **`defaultReasons`:** added work of a bug-like issue type (Bug, Defect, Incident, Hotfix) gets the reason "bug" when nobody chose one. This applies in automatic tracking and CSV snapshots.
- **`addedUnestimated`:** the Scope added tile and the report say "plus N with no estimate".
- **`averageVelocity` returns `unplanned` and `unplannedBugs`:** the average points added mid-sprint, and how many were bugs. The planning helper explains that velocity already allows for them; nothing is subtracted.
- **Copy:** "testing included" in the refinement hint and the Guide's Story points entry.

## 2026-10-08 — v2.10: speed and accessibility check, and a phone pass

**Lighthouse 12:**
- **Live public pages:** 8 pages, phone and desktop presets.
- **Signed-in screens:** 11 screens on a local production build, with the 12 sample stories, a sprint and a baseline.
- **Results:**
  - Accessibility, best practices and SEO: 100 on every page.
  - Speed: 100 on desktop, 91–98 on phone, except the home page on phone at 84.

**Home page on phone:**
- **Cause:**
  - The hero faded in from `opacity: 0`, so the browser didn't count it as the main content; it picked the header logo, with a long render delay.
  - The video poster was a 124 KB JPEG.
- **Fix:**
  - `animate-rise` (transform only) for the hero and page heroes.
  - The poster as WebP (63 KB).
- **Result:** measured locally, the score went from 84 to 94–95 and TBT from 160 to 45 ms. The main content is now the intro paragraph, painted about 0.2 s after the request; Lighthouse's slow-phone simulation estimates 3.0 s.

**Not changed:**
- **bf-cache:** pages are `no-store` because they read the session.
- **"Legacy JavaScript" and "unused JavaScript":** estimated at about 150 ms on a simulated slow phone, inside libraries.
- **The large DOM on the backlog:** one row per story.

**Phone pass of the signed-in screens:** screenshots of every screen at 390 px; nothing is wider than the screen. Two fixes:
- **Project tabs:** they lose their icons and some padding below `sm`, so all five fit.
- **Report metric cards:** two columns on phones, five on paper and wider screens.

**Small fixes:**
- **Empty filters:** they stay out of backlog search addresses. Empty fields are disabled for the moment `next/form` reads them, then switched back on.
- **Demo scorer:** scores as you type once there's a title.
- **README:** the "Known limits" section is up to date.
- **`record-demo`:** it cuts the blank start itself.

## 2026-10-08 — v2.9: fixes from a full click-through of the live site

Every public page at desktop and phone width, light and dark, and every signed-in flow in a "QA test" project with invented stories: add, edit, import, quick edits, filters, refinement, sprint, baseline, report, share link, trends, settings, export, account.

**Bugs, now with regression tests (`e2e/qa-fixes.spec.ts`):**
- **Wrong tab lit after an import:** `ProjectTabs` kept the last click and matched it again when the address came back to where the click started. The click is now forgotten once the address moves on.
- **False "Changed" on untouched criteria:** forms post `\r\n` line breaks, but text boxes hold `\n`. `readStoryForm` now normalises to `\n`, and the comparison normalises stories saved earlier.
- **A new story saved with no status** while its hint said To Do. It now starts as To Do.
- **Second-look and edited counts ignored the band filter,** so a click could show "No stories match". Both now count within the other filters.
- **Burn-up caption:** with a change on the baseline's own day, it said "stayed at 21" (the day's merged point). It now compares with the commitment, and gives done as a count rather than a second percentage beside Completion.
- **Trends counted a running sprint** (velocity "2 pts" on day one). A sprint now counts from its last day; until then the table marks it "in progress". The velocity e2e test's first sprint now ends yesterday.

**Content:**
- **Home badge:** names the latest release.
- **FAQ:** mentions team checks and the MIT license.
- **Product page:** gains "Refinement and Jira", second-look and backlog-tracking text, and WCAG 2.2.
- **Guide:** counts its own steps, and the Jira entry mentions connecting.
- **About:** says v2 shipped the Jira connection.
- **Trend insights:** say "averaged … over the last 3 sprints than before".

**Demo:**
- **Video:** the first 2.32 s were blank white (narration starts later), so both files are re-encoded from there. They're smaller too: MP4 4.2 → 2.4 MB.
- **Video label:** sits under the play button.
- **Phones:** tapping a story scrolls to its details.

**License:** MIT, chosen by the user, because the site called itself open source with no license.

**Not changed:**
- **The demo scorer's Score button:** the form mirrors the real one.
- **Empty filter params in the URL:** cosmetic only.

## 2026-10-08 — v2.8: hardening batch

Follow-ups from the v2.7 review that needed no one's accounts or secrets:
- **CodeQL** as a workflow (`codeql.yml`: JavaScript/TypeScript and the workflows, on pull requests, pushes to main and weekly), instead of switching on default setup in the repo settings.
- **The CI Postgres image** is pinned by digest.
- **`minimumReleaseAge: 1440`** in pnpm, plus a matching Dependabot cooldown: versions under a day old aren't installed or proposed.
- **`requireFreshUser`** reads the session from the database (no cookie cache) for deleting a project or the account, and for Jira send and sync. A session ended elsewhere stops these at once.
- **Account deletion:**
  - revokes the GitHub OAuth grant first (best effort; it never blocks the deletion);
  - then signs out, which clears the cookie cache. Before this, a new e2e test showed the browser still looked signed in for up to five minutes after deletion.
  - Atlassian has no revocation API for 3LO grants; the Privacy page says where to remove the app.
- **Privacy:** sessions keep the browser type and IP address they started from.

## 2026-10-08 — v2.7: security review and fixes

A full review: three parallel code audits (access control; injection and input; auth, secrets and supply chain) plus black-box tests of the live site. No cross-user data access was found: every action, route and page checks ownership through the DAL, and share links are 256-bit tokens. Fixed:

- **Atlassian sign-in into existing accounts (medium):** with account linking on and implicit linking allowed, an Atlassian account with a verified email matching a user's could sign in as them. Now `disableImplicitLinking`, and a `hooks.before` refuses `/sign-in/social` for Atlassian. Linking from Connect Jira still works (it only needs a session).
- **Catastrophic backtracking (high):** the "Acceptance criteria" heading regex had four optional whitespace runs; "AC" plus a few thousand spaces took minutes, reachable from Jira sync and the public share page. Replaced by tidy-and-compare (`isCriteriaHeading`, lines over 200 characters skipped). The Jira markup parser's repeats are bounded and its link pattern can't rescan.
- **CSV formulas (low):** cells whose first non-space character is `= + @`, or `-` not followed by a word, get an apostrophe; the importer strips it. Bullets like "- Full refunds" stay as typed, so `jira.csv` reads the same in Jira.
- **Server action ids (info):** `assertId`/`isId` in the DAL; an object like `{"not": ""}` can no longer reach a Prisma filter. Bulk id lists are filtered by `isId`.
- **Tokens reachable from the browser (info):** `/get-access-token`, `/refresh-token` and `/account-info` are in `disabledPaths`; the server uses `auth.api`, which they don't affect.
- **Sign-in without rate limiting (medium):** the GitHub sign-in server action called `auth.api` directly, skipping Better Auth's limiter. The button now calls the client, through the limited endpoint; the early-click script covers clicks before hydration.
- **Cron route open (low):** on Vercel it refuses every call unless `CRON_SECRET` is set and sent (constant-time compare).
- **Jira request paths (low):** site ids and issue keys are checked (`siteApi`, `isJiraKey`) before a URL is built.
- **AI cap (low):** refused attempts no longer count toward the site-wide total (conditional increment).
- **CSP:** `default-src 'self'` with `connect-src`, `img-src` (plus GitHub avatars), `media-src`, `frame-src 'none'`, `form-action 'self'` and `upgrade-insecure-requests`. `script-src` still allows inline scripts, because nonces would make every page dynamic. An e2e test fails on any CSP violation across the main pages.
- **For the user, outside the code:** set `CRON_SECRET` in Vercel; use a different `BETTER_AUTH_SECRET` for Preview than for Production (a preview build could otherwise mint production sessions while the cookie cache is on); rotate the Neon production password; turn on GitHub code scanning (CodeQL default setup); use two-factor sign-in on GitHub, Vercel, Neon and Atlassian.
- **Accepted:** the 5-minute session cookie cache (sign-out elsewhere takes up to 5 minutes to apply); account deletion doesn't revoke grants at GitHub or Atlassian (users can revoke them there).

## 2026-10-08 — v2.6: Atlassian personal data reporting

- **Why:** before the Jira connection can be shared with other companies, Atlassian requires apps that store account IDs to report them through the personal data reporting API, and to erase data for accounts Atlassian says were closed.
- **What Sprintwise stores from Atlassian:** the account ID and encrypted tokens in `accounts` (no name, email or profile; linking doesn't copy them).
- **Decision:** a daily Vercel Cron (`/api/cron/atlassian-accounts`, allowed on the Hobby plan) reports each ID when its cycle is up: 7 days, or Atlassian's `Cycle-Period` header. `atlassian_reports` keeps when each ID is next due. It sends batches of 90, using any connected account's token (Atlassian accepts any token issued to the app). On `closed`, the connection is deleted; `updated` needs nothing, as no profile data is kept. On 429 it stops, and the remaining IDs stay due for the next run.
- **Open endpoint:** the route is safe to call without a secret, because each ID is reported at most once per cycle, so extra calls do nothing. `CRON_SECRET`, if set, restricts it to Vercel Cron.
- **Not done:** a lighter backlog page. Measured at 300 stories: 927 KB raw but 53 KB compressed (about 180 bytes a story), and the page is interactive within 0.2 s on a 4× slowed CPU, so it isn't worth changing.

## 2026-10-07 — v2.5: status is picked from a list

- **Why:** the user found the table's status box confusing: it was a text box with suggestions (`<datalist>`), so the text could be edited, and the browser's arrow showed only suggestions matching the current text (nothing useful once a status was set).
- **Decision:** the quick status in the backlog and sprint tables is a `<select>` of `statusChoices`: To Do, In Progress, the statuses the project's stories use (Jira's own, say), then the done statuses, each once ignoring case; a story's own odd status is kept as an option. It saves on change. Typing a new status stays possible on the story's edit page and in the bulk Set status box, which keeps its suggestions.
- **Dropdown arrows:** one CSS chevron (`--chevron`, per theme) replaces the browser's, placed 0.625rem from the right edge with matching padding. Unlayered CSS, so it wins over padding utilities.

## 2026-10-07 — v2.4: clicks before the page is ready

- **Seen while testing Jira on the live site:** a click right after a page loads sometimes did nothing. Measured: the HTML arrives in about 0.2 s warm (1.6 s cold), and React makes buttons work 0.1–0.9 s after they appear (more on a slow connection, and after every deploy, when the scripts aren't cached yet). React only replays clicks once it has started; a click before that is dropped.
- **Decision:** a tiny inline script in `<head>` (`EARLY_CLICK_SCRIPT`) keeps the last button clicked before React starts, shows a busy cursor, and clicks it again once React owns that button (`__reactProps$` on it, `__reactContainer$` on the document). It removes itself on the first click after React starts, so nothing is clicked twice, and gives up after 10 s. Links already work without React.
- **Also:** Sync's "Syncing…" label was set inside the transition, so it only showed once the sync had finished; it's set before the transition now. Set status and Turn off the link show they're working.
- **Rejected:** disabling buttons until React is ready (they'd look broken), and keeping the database awake with a scheduled ping to avoid cold starts (Neon's free compute hours wouldn't cover it).

## 2026-10-07 — Jira tested end to end; two fixes from it

- **Tested on a real Jira Cloud site** (`sprintwise-test.atlassian.net`, invented tickets): connect, import by JQL, edit, Send to Jira (checked in Jira), change in Jira, Sync (checked in Sprintwise). It works.
- **Sync added issues that were left out at import.** Sync now adds only issues created in Jira after the last import or sync (`created` is read with each issue; importing from Jira sets `jiraSyncedAt`). Ones left unticked stay out, and the message says how many.
- **Criteria could be lost on sites with no criteria field.** Criteria typed into Sprintwise's own criteria box had nowhere to go in Jira. Send now writes them into the description's "Acceptance criteria" section (`withCriteriaInDescription` replaces an existing section or adds one), and says so.

## 2026-10-07 — v2.3: criteria in the description, Feature as a story (rules v5)

- **Found while setting up a real Jira test site:** Jira's current Scrum template creates team-managed projects whose work types are Epic, Feature, Task and Subtask (no Story), and which have no acceptance-criteria field. Teams write criteria in the description instead. Sprintwise scored every such story as having no criteria (−35) and treated Feature as "not a story".
- **Decision:** `criteriaOf(story)` uses the story's own criteria, or, when empty, the section under an "Acceptance criteria" heading in the description (`h3.`, `*bold*`, `**bold**`, `##`, or "Acceptance criteria:"; it ends at the next heading). Scoring, second-look hints, the story page, refinement and shared backlogs all use it, and the pages say when criteria came from the description. `Feature` joins `USER_STORY_TYPES`. `RULES_VERSION` 5, so stored scores refresh lazily. `splitCriteria` now also strips Jira's `#` and nested `**` bullets.
- **Not changed:** the stored text. Criteria stay in the description, so Send to Jira writes back exactly what the team wrote, where they wrote it.
- **Rejected:** moving description criteria into the criteria field on import (it would move text around in Jira on the next Send).

## 2026-10-07 — v2.2: connect Jira

- **Why:** CSV exports were the biggest source of friction: hidden columns, Numbers re-saves, row limits and copying edits back by hand. The user's own company may not allow third-party Jira apps yet, but other teams can use the connection, and it can be tested on a free Jira site with invented issues.
- **OAuth:** Better Auth's built-in Atlassian provider, used only to **link** an Atlassian account to a signed-in user (`disableSignUp`, so it can't create accounts). Scopes: `read:jira-work`, `write:jira-work`, plus the provider's defaults (`read:jira-user`, `offline_access` for refresh). Tokens are encrypted (`encryptOAuthTokens`) and refreshed and rotated by `getAccessToken`. `allowDifferentEmails` is on because work Atlassian addresses rarely match GitHub's; linking always needs a signed-in session.
- **API:** REST v2 (`/rest/api/2/search/jql` with `nextPageToken`, `/field`, `/issue/{key}`), because v2 returns text fields as wiki markup, which Sprintwise already renders and sends back unchanged; v3's document format would need converting both ways. Story points and acceptance criteria are found by field name per site. Up to 1,000 issues per search.
- **Reuse:** Jira issues become a CSV with Jira's column names (`issuesAsCsv`) and go through the same preview, checks, filters and ticks as a file. Sync uses the same reader and the shared `saveStories`.
- **Never lose work:** Sync skips stories edited here and not yet sent, and doesn't add new issues that are already finished. Send writes title, description, criteria and points. If an issue type's screen refuses points or criteria (common for bugs), it sends the rest and says so.
- **Off unless configured:** without `ATLASSIAN_CLIENT_ID` and `ATLASSIAN_CLIENT_SECRET`, no Jira UI appears. Tests use `JIRA_FAKE` (refused on Vercel, like the other test switches).
- **Rejected:** a Forge or Connect app (runs inside Jira and needs Marketplace listing; more than a portfolio needs); webhooks for live sync (needs admin setup on each Jira site); API tokens pasted by users (unsafe to store, and they carry the user's full permissions).

## 2026-10-07 — v2.1: refinement mode

- **Why:** estimates belong to the team, and readiness gets fixed in refinement, but Sprintwise had no screen for that meeting. Story points were also the most confusing idea for a first-time product owner.
- **Decision:** `/projects/[id]/refine` shows one story at a time, in priority order. By default it's the unfinished stories that aren't Ready (the story on screen stays in the list after it becomes Ready); "All unfinished" shows every one. Each has its text (Jira formatting), score, what to fix and second-look hints, plus a row of sizes (1, 2, 3, 5, 8, 13) that saves through `quickUpdateStory`. So an estimate re-scores the story, records sprint changes and marks it "Edited here" for Jira, exactly like an inline edit. The screen tells the team how to estimate (show at once, highest and lowest explain, agree) and to split above the project's maximum. Arrow keys move; 1, 2, 3, 5 and 8 record. Edit story returns to the same story and list (`return=refine|refine-all`). The end page summarises Ready and unestimated counts.
- **Rejected for now:** live planning poker with each person voting from their own device (needs teammate accounts, which come next); timers or facilitation scripts (more to learn than they're worth).

## 2026-10-07 — v2.0 starts: a read-only backlog link

- **Why:** refinement is a team meeting, but only the owner could see the scores. Full team accounts come later; a read-only link is the cheapest useful step.
- **Decision:** `projects.shareToken` (32 random bytes, base64url, unique), like sprint report links. `/share/backlog/[token]` shows the project's unfinished stories (finished ones are counted, not listed) in priority order or weakest first. Each opens to its findings, band cap, type note, second-look hints, description and criteria. Scores are computed live with the project's settings. No edit controls, `noindex`, `no-referrer`, and a 404 once the link is off.
- **One Share dialog:** `ShareLink` now serves both reports and backlogs, with the page passing bound server actions and saying exactly what the link shows.
- **Privacy:** a "Share links" section on the Privacy page. Analytics scrubbing now hides the token in `/share/backlog/<token>` too; before this, only `/share/<token>` was covered.
- **Rejected:** a shared link that also shows sprints (more exposure than refinement needs); per-viewer links (accounts are the right tool for that, and come with teammates).

## 2026-10-07 — Home page: positioned for AI-written tickets

- **Why:** most people now let AI write their tickets, so "helps you write better stories" competes with AI tools and loses. Checking is the job that's left, and tracking the sprint is something writing tools don't do.
- **Decision:** the headline becomes "AI writes the tickets. Sprintwise checks they're ready." A new section shows an invented AI draft beside Sprintwise's real verdict on it, computed at render time with `scoreStory` and `secondLook`, so the page can't drift from the product. "0 setup steps" becomes "0 tickets sent to an AI". The FAQ opens with "We write our tickets with AI. Why use this?". The site description, steps, readiness tab and closing call to action follow the same line.
- **Rejected:** keeping "Were we ready, and did we stick to it?" (true, but it doesn't say why to choose this over an AI tool); an "AI-powered" angle (the rules are deliberately not a model, and that's a selling point for company data).

## 2026-10-07 — v1.14: worth a second look (rules v4)

- **Why:** most teams now let AI draft tickets. A pasted draft can pass every rule and score 100 while still opening with "Certainly! Here's a user story", listing "All edge cases are handled" as a criterion, or promising "reduce tickets by 30%". Writing is cheap now; checking is the job, and that's Sprintwise's place next to AI writing tools.
- **Decision:** `secondLook()` (`src/lib/readiness/second-look.ts`) finds five kinds of sign: chat leftovers (including Markdown `**bold**` / `###` that Jira shows as symbols), unfilled placeholders, boilerplate criteria that belong in a Definition of Done, filler words not already in the vague-word list, and outcome claims with a precise percentage. They're shown as "Worth a second look" on the story page, live in the editor, and as a backlog marker and filter.
- **Not scored, with one exception:** these are heuristics, so they ask for a person's look instead of costing points. Chat leftovers and unfilled placeholders are never right in a ticket the team works from, so they cap the band at Needs work (rules v4; stored scores refresh lazily). None of the 12 sample stories trigger anything.
- **Rejected:** an AI detector (guessing authorship is unreliable and beside the point: a careful human-reviewed AI draft is fine); counting boilerplate criteria against C1 (changes every team's scores for a heuristic); checking facts or system names (needs context Sprintwise doesn't have).

## 2026-10-07 — v1.13: reads like Jira

- **Why:** Jira's CSV export writes descriptions in Jira wiki markup (`h3.`, `*bold*`, `{{code}}`, `{noformat}`), which showed as raw symbols. Long descriptions also made the edit page lopsided: the Before box grew while the new-version box scrolled.
- **Display only:** `parseJira` / `parseInline` (`src/lib/stories/jira-markup.ts`) build a small tree that `JiraText` renders as React elements, never as HTML, so imported text can't inject anything. Links are kept only for http(s) URLs and open with `noopener noreferrer nofollow`. Text without markup (`looksLikeJira` false) is shown exactly as typed. Stored text, scoring and Copy for Jira all use the original text.
- **Edit page:** Before shows the formatted text, with "Show as typed" to compare raw markup line by line; the description and criteria boxes grow with their text (`fitHeight` on mount and input).
- **Rejected:** a markdown or wiki-markup library (a dependency for a dozen patterns, and most render via HTML strings); converting markup on import (would change the text that goes back to Jira).
- **Also:** saved column choices keep only picked columns (`rememberedColumns`), so a field set to "Not in this file" for one export is matched by name in the next (PR #37).

## 2026-10-07 — v1.12: honest counts, fair scores, back to Jira

- **Finished stories:** stories whose status is one of the project's done statuses are left out of every readiness count (backlog, band cards, projects list) and hidden from the backlog until "Show N finished". Next to fix skips them. Reordering while they're hidden counts positions among the shown stories only (`moveStory(…, withFinished)`), so a drag lands where it was dropped.
- **Issue types:** `stories.issueType` and `snapshot_items.issueType` (blank = story), read from Jira's Issue Type / Work type column and editable. Types other than Story / User Story skip C2 (story format) and C4 (benefit): they pass, and `Readiness.typeNote` says why. Everything else still applies, so a bug without acceptance criteria or an estimate still scores low. Rejected: unticking non-stories on import (bugs belong in sprints too); a separate rule set per type (more to learn for little gain). `RULES_VERSION` is unchanged, since stories without a type score exactly as before.
- **Back to Jira:** `stories.editedAt` is set when a story's text, estimate or type changes in Sprintwise (not its status, which moves in Jira anyway), and for stories written here. It's cleared by "Mark as copied to Jira" or by re-importing the story. Edited stories show "Edited here", a copy panel on the story page, a backlog filter, and `/projects/[id]/jira.csv` with Jira's column names (Issue key, Summary, Issue Type, Description, Acceptance Criteria, Story Points). A re-import leaves edited stories unticked, with a note. Rejected: writing to Jira directly (needs a Jira connection, kept for v2).
- **Early file picks:** a file chosen before the page's scripts loaded never fired `onChange`; the picker now reads it on mount (found as a flaky e2e test).

## 2026-10-07 — v1.11: before and after

- **Why:** fixing an imported story meant overwriting its text with nothing left to compare against, and a first real import brought in finished stories and no story text, so every score was low with no warning.
- **Editing:** each long field shows the saved text ("Before", read-only) beside the field ("New version"), stacked on phones. Changed fields get a marker and a Restore button; the live score shows the saved score and the change. The saved text is part of each field's accessible description. The edit layout goes side by side from `xl`, so the two columns plus the score panel aren't cramped.
- **Imports:** stories in the project's done statuses start unticked, with a line saying how many and why. If no Description or Acceptance criteria column is matched, a warning explains that every story will score low.
- **Rejected:** a diff view that highlights changed words (harder to read for long text, and the before text stays fully visible anyway).

## 2026-10-07 — v1.10: import any Jira export

- **Why:** a real import hit three walls at once: 318 rows against a 200-row limit, column names Sprintwise didn't know, and a need to keep only one epic's stories, which meant filtering in Excel first.
- **Decisions:**
  - **Pick in the browser, send only the picks.** The file (up to 1,000 rows, 5 MB) is read and scored in the browser. The person filters by text, status, epic or label and ticks stories. Only the ticked stories are sent, as JSON, up to 500 per import. The server repeats every check (`readImportPayload`: shape, lengths, points, duplicate keys), since anything can be sent to a server action. The rest of the file never leaves the computer, which matters for backlogs that are company data.
  - **Column matching** when a required column isn't recognised, or on request: one drop-down per field. The choice is saved on the project (`projects.importColumns`). A remembered column that isn't in a later file falls back to matching by name.
  - **Row-level problems** (empty title, duplicate key, too long) flag that row and leave it unticked; they no longer reject the file. Sprint snapshots stay all-or-nothing (`parseStoriesCsv`), because a snapshot has to be the whole sprint.
  - **Epics:** `stories.epic` is read from Jira's Parent summary, Epic Name, Epic Link or Parent column (best first), shown under the title in the backlog, and filterable. Labels are read for filtering the preview but not stored.
- **Limits:** the server-action body limit went from 1.2 MB to 4 MB (Vercel's cap is 4.5 MB). 500 stories per import stays well inside it, and the project cap of 1,000 stories is unchanged.
- **Rejected:** a live Jira connection (it needs a Jira admin to approve a third-party app; kept for v2); storing labels (no use for them after import yet).

## 2026-10-06 — v1.9: faster clicks

- **Why:** the site felt slow when clicking. Measuring showed the app's functions ran in Vercel's default region, Washington D.C. (`iad1`), while the Neon database is in Frankfurt (`aws-eu-central-1`). Every query crossed the Atlantic, and a page makes several in a row (session, project, then the page's own data). Clicks also gave no feedback until the whole next page had arrived.
- **Decisions:**
  - **Functions run in Frankfurt** (`vercel.json` `"regions": ["fra1"]`), next to the database. Hobby allows one region, which is all that's needed.
  - **Session cookie cache, five minutes** (Better Auth `session.cookieCache`). Every page checks the session; a signed copy in a cookie skips that database read. Trade-off: a session ended elsewhere (signing out on another device) keeps working for up to five minutes. Signing out on the same device clears the cookie at once.
  - **Instant feedback:** a `loading.tsx` placeholder inside each project (and on Account), and the clicked project tab lights up straight away.
- **Kept the 404 for other people's projects:** a placeholder around the whole projects area made the server start a 200 response before checking who owns the project (the e2e ownership test caught it). The placeholder sits inside the project layout instead, after the ownership check. A missing sprint or story inside your own project still shows "not found", but with a 200 status while streaming.
- **Rejected:** moving the database to the US (a migration and new connection strings for no extra gain); making the public pages static (they check sign-in to show "Open app"; with the region fix they're quick enough).

## 2026-10-06 — Deploys wait for a sleeping database

- **What happened:** the v1.6 production deploy failed with Prisma P1001 ("can't reach database server") during `prisma migrate deploy`. Neon had suspended the idle database, and waking it took longer than Prisma's connect timeout. The next deploy, with the same migration, succeeded.
- **Decision:** `scripts/build.mjs` retries the migration step up to 4 times, waiting 5, 10 and then 15 seconds, but only for P1001 and P1002. Any other error, such as a migration that fails, stops the build straight away, as before.
- **Rejected:**
  - A longer `connect_timeout` in `DATABASE_URL`: the URL is a secret held only in Vercel, so it can't be changed from the code.
  - Turning off Neon's auto-suspend: it isn't adjustable on the free plan.

## 2026-10-05 — v1.8: visit counts and feedback

- **Why:** there was no way to tell whether anyone used Sprintwise, or to hear from people who did.
- **Visit counts: Vercel Web Analytics.**
  - It's free on Hobby (50,000 events a month, after which collection pauses with no charge), sets no cookies, and Vercel discards its visitor hash after 24 hours. No consent banner is needed, and no new service or account.
  - Rejected: Google Analytics, because of cookies and a consent banner; self-hosted Plausible or Umami, because they're another service to run.
  - Speed Insights is left for later.
- **Scrubbing (`redactUrl`, pure and tested):**
  - Project, story and sprint ids and share tokens become placeholders, such as `/projects/[project]/sprints/[sprint]/report`.
  - Every query string is dropped, so search terms and filters never leave the browser.
  - API calls aren't counted.
- **Only the live site:** the script renders when `VERCEL_ENV` is `production`. Previews, local runs and tests send nothing.
- **Feedback: a GitHub issue form,** linked as "Send feedback" from the public footer and the app sidebar.
  - App users already sign in with GitHub, so there's no new account and no inbox to run.
  - Issues are public, so the form says so, asks for no work data, and has a required checkbox confirming none is included.
  - Its config points security reports to private vulnerability reporting.
  - Rejected: an in-app form stored in the database, which would need moderation, spam protection and a way to reply.
- **To finish in Vercel:** Web Analytics has to be switched on once in the project's Analytics tab. Until then the script loads but nothing is recorded.

## 2026-10-05 — v1.7: see the sprint move

- **Why:** the sprint page showed totals only, so there was no way to see when scope moved or whether work was being finished. Trends said nothing until four sprints had run, so the first two months showed almost nothing.
- **Burn-up, not burn-down:** a burn-down hides scope changes inside a single line. Sprintwise is about scope change, so the burn-up shows scope and done as separate lines, plus the day-one commitment as a dashed line.
- **What "done" means here:** the points of every story in the sprint with a done status, including work added later. The two lines meet when everything is finished. This differs on purpose from Completion, which counts only the original commitment; the chart's caption says which is which.
- **Drawing:**
  - Step lines: a value holds until the next snapshot, because nothing in between is known. When a day has several snapshots, the last one counts.
  - While the sprint runs, the lines carry on to a "Today" marker.
  - The chart has a text summary for screen readers, which is also the caption.
- **On the report:** a shorter chart, and the scope-change list shows 10 rows instead of 15 so the page still prints on one A4 sheet. The sprint page keeps the full log.
- **Trends from sprint two:**
  - With two or three measured sprints, insights compare the latest with the one before, and say so: "a hint", not a trend.
  - From four sprints, insights compare averages, as before.
  - Differences under 5 points are still left out.

## 2026-10-05 — v1.6: a backlog you can run

- **Why:** ordering the backlog is a Product Owner's main job, but Sprintwise could only sort by score. There was also no search, no status filter, and no way to change more than one story at a time.
- **Priority order:**
  - A fractional `stories.rank`, so a move changes one row. When neighbours get within 1e-6, the backlog is renumbered.
  - Existing backlogs start in key order, comparing numbers as numbers (PROJ-2 before PROJ-10). New stories join the bottom, and imports add new keys in file order.
  - The CSV export follows priority, so importing it into a new project keeps the order.
  - Priority is the default view; weakest first is one select away. Reordering is only offered in priority order with no filters, because moving within a filtered list has no clear meaning.
- **Reordering:**
  - Drag by a handle, so text in the row's fields stays selectable.
  - Or focus the handle and use Up, Down, Home and End. Focus follows the story, and the new position is announced.
  - The table shows "Saving the new order…" then "Order saved.", and leaving mid-save asks first.
  - Not on phones: HTML drag-and-drop doesn't work with touch, so the handle is hidden there.
- **Search and filters:** a GET form, so the view lives in the URL and works without JavaScript. They cover key or title, status (including "no status") and band. Status options come from the statuses actually used.
- **Changing several at once:** tick boxes (including "all shown") to set a status or delete. A status set this way is recorded in sprints that follow the backlog, like any other edit.
- **Next to fix:** a link on the story page to the next story that isn't Ready, in "weakest first" order, wrapping around to the start.
- **Phones:** the table drops band, points and the handle, and the filter cards sit two by two.

## 2026-10-05 — v1.5: sprints that keep themselves up to date

- **Why:** the critique found keeping a sprint current was the most likely reason to stop after one sprint. Marking a story Done meant opening it, editing it, saving it, going to the sprint and saving a snapshot. Nothing reminded you, so a forgotten snapshot meant an empty report.
- **Quick edits:** status and points can be changed in place on the backlog list and on the sprint page. Each saves on Enter or when you leave the field, Escape puts it back, and points re-score the story. On phones only status is shown, so the table fits.
- **Automatic recording:**
  - A sprint "follows the backlog" (`sprints.tracksBacklog`) when its latest snapshot was picked from the backlog. A CSV snapshot turns it off, because the team has switched to exports.
  - Its stories are the latest snapshot's keys. Any story edit (quick edit, story page, CSV import) re-reads those stories from the backlog and records the difference in that day's automatic snapshot (`snapshots.auto`).
  - One automatic snapshot per day: later edits that day update it in place, compared again with the snapshot before it. If the edits are undone, it's deleted. Reasons already tagged are carried over by key and change type.
  - Snapshots saved by hand are never rewritten. Adding or removing stories still goes through "Add or remove stories", because membership is a decision, not an edit.
  - The planner is a pure function (`planTracking`). The write runs in a transaction that locks the sprint row, so two quick edits can't both create the day's snapshot.
- **Dates:** "today" is the UTC day. The snapshot is never dated before the latest one or after the sprint's end, and edits up to a day after the end still count, so users east or west of UTC aren't cut off.
- **At the 30-snapshot cap,** edits stop being recorded rather than overwrite history.
- **Existing sprints:** they start following the backlog the next time a snapshot is saved from it. They weren't switched on silently, because a sprint built from CSVs would suddenly start recording backlog edits.
- **Reminder:** a running sprint that doesn't follow the backlog shows a banner once its latest snapshot is 3 or more days old.
- **Rejected:** a full event log of every edit with timestamps. It would show who changed what and when, but it needs a new model and a new report. The daily snapshot fits the existing metrics, report and trends unchanged.

## 2026-10-05 — v1.4: rules v3, a score that's harder to fool

- **Why:** in the critique walkthrough, "As a user I want a dashboard so that I can see stuff" with the criterion "Then it works" scored 95 and was Ready. A score that can be met by shape alone stops being trusted, and trust is the product. A bare story also showed "7 checks failed" when only four things were missing.
- **Changes (RULES_VERSION 3):**
  - **C2 names the user.** "As a user", "users", "end user", "person", "people", "someone", "somebody", "anyone" and "everyone" fail. Qualified roles such as "logged-in user" pass; the list is fixed, not a setting.
  - **C1 scales with size.** 1 criterion up to 3 points, 2 from 5 points, 3 from 13. Unestimated stories need 1. A fixed count is crude, but it's explainable and it stops one line covering an 8-point story.
  - **19 more default vague words,** such as works, properly, correctly, as expected, better, improve, handle, stuff and things. Each gets a plain-English alternative. "Working" was left out, because "3 working days" is measurable.
  - **Covered rules:** C3 is covered by C1 when there are no criteria, C7 by C6 when there's no estimate, and C4 by C2 when there's no "so that". A covered rule still fails and still loses its points, but it's reported on the covering rule's line with the combined points. The score is unchanged for these cases; only the explanation is shorter. Findings always add up to 100 minus the score.
- **Kept:** nine rules, 100 points, the same weights, and the bands.
- **Existing data:**
  - Projects still on the exact old default word list get the new one, through a SQL migration. Edited lists are left alone.
  - Stored scores with an older rules version are re-scored the next time the projects list, the backlog or the CSV export is opened.
- **Demo:** the two weak samples (TIDY-103, TIDY-110) each gained a second, equally vague criterion. Otherwise the new size rule would have moved their scores and made the recorded demo video's numbers wrong. They still score 50.

## 2026-10-05 — v1.3: more forgiving

- **Why:** a walkthrough as a new Product Owner found places where one slip cost real work, and a critique ranked them first because they're small to fix. The owner agreed the order: forgiving and wording fixes first, then scoring rules, then faster sprint updates, then backlog ordering, then a sprint chart, then usage numbers.
- **Undo a baseline:** allowed only while it's the sprint's only snapshot. Nothing has been measured against it yet, so undoing it can't rewrite any number. After the first later snapshot it's fixed, as before. The delete is one statement that checks the condition, so a snapshot saved at the same moment can't slip in. Rejected: editing a locked baseline (it would make every metric meaningless), and a time window such as 24 hours (the snapshot rule is easier to explain).
- **Unsaved changes:** the story editor asks before leaving once anything has been typed. The browser's own prompt covers reload, close and other sites. A capture-phase click listener covers links inside the app, because Next's router has no "before leave" hook. Saving isn't a link click, so it never asks. The browser Back button isn't covered; that would need a history hack.
- **Done statuses:** a per-project list, default Done, Closed and Resolved, matched ignoring case. They replace the defaults rather than add to them, so a team can drop "Closed" if it means "won't do". They change completion, velocity and trends, but not readiness scores, so saving doesn't re-score. They're kept apart from the rule settings, which are stored with each score.
- **Delete placement:** Delete story and Delete sprint moved from beside Edit and Open report to a section at the foot of the page.
- **Wording:** stale CSV-only copy on the New sprint and Sprints pages, "1 pts", and the empty project and empty projects pages, which showed two "add" prompts each.

## 2026-10-03 — v1.2: features for a Product Owner's week

- **Decision:** the owner picked seven additions from a list built around what a PO does each sprint:
  - trends
  - a planning helper
  - scope-change reasons and a sprint goal
  - a share link
  - CSV export
  - writing helpers
  - team checks
- **Everything stays rule-based:** no AI, no new services, no running costs.
- **Trends:** velocity is the original commitment's points that are Done at the latest snapshot, averaged over the last three measured sprints. Sprints with only a baseline are listed but not counted. Insights need four or more sprints, and a difference of 5 points or more, so noise isn't presented as a finding.
- **Planning helper:** it warns but never blocks. A PO may have good reasons to commit an unready story; the warning makes it a choice rather than an accident.
- **Reasons:** they are tagged per stored change, after the snapshot is saved, because the cause usually isn't known when the CSV is exported. The report weighs each change by the points it moved.
- **Share links:**
  - The token is 32 random bytes, checked for shape before any query.
  - The shared page is excluded from search engines and sends no referrer.
  - Turning sharing off deletes the token, and sharing again creates a new one.
  - The page shows only that one report, with nothing else from the project.
- **Team checks:** pass/fail, capped at 10 per project, checked by plain case-insensitive "contains". They cap the band, not the score, so the score keeps exactly one reason per lost point.
- **Export:** columns follow the import template, so an export re-imports as is. Cells that a spreadsheet would run as formulas are neutralized. A "- " list bullet is left alone, so acceptance criteria survive the round trip.
- **Rejected for now:** teammates on a project, and a live Jira connection. Both are bigger and stay in v2.

## 2026-10-03 — Easier to use without Jira, and a security pass

- **Usability review:** I walked through the app as a new user with no Jira and found four problems.
  - A saved story couldn't be edited, though fixing weak stories is the point of the score. You had to delete it and paste it again.
  - Sprints needed a CSV for the baseline and every snapshot, even when the stories were already in the backlog.
  - A new project gave no sense of the order of steps.
  - Words like baseline, churn and story points weren't explained anywhere.
- **Changes:**
  - **Edit story:** the score updates as you type, using the project's own rule settings, and the "Score a story" page does the same. The key can't change, because sprints match stories by key.
  - **Sprints from the backlog:** "From the backlog" is now the default source for the baseline and for snapshots. A later snapshot starts with the sprint's current stories ticked. CSV upload is still one click away.
  - **New projects:**
    - a four-step "Getting started" checklist that disappears once a sprint has a snapshot
    - a button that loads the 12 invented sample stories
    - a new sprint pre-filled as two weeks from today
  - **A public Guide page:** the steps, what each number means, and a glossary for people new to Scrum or Jira. It's linked from the header, the sidebar and the sprint metrics.
- **Security audit:** read-only, across ownership checks, auth, input limits, injection, headers, secrets, dependencies and CI. It found no critical or high issues. Every page and action already checks ownership.
- **Fixed:**
  - **Server-side limits:**
    - story fields: title 300, description and criteria 5,000, status 50, key 50, points 1,000, in both the form and the CSV parser
    - 1,000 stories per project, 50 sprints per project, 30 snapshots per sprint
    - the server action body limit lowered from 2 MB to 1.2 MB
  - **Test-only flags:** test sign-in and fake AI replies now refuse to start on any Vercel deploy, not only production, because Preview shares the live database.
  - **Security headers:** a CSP limited to framing, base URL, plugins and form targets, plus `X-Frame-Options`, `nosniff`, `Referrer-Policy` and `Permissions-Policy`. The `X-Powered-By` header is removed.
  - **Sign-in rate limiting** now stores its counts in the database (`rate_limits`), so every serverless instance shares them.
  - **GitHub OAuth tokens** are encrypted at rest. The app never uses them after sign-in.
  - **A site-wide daily AI ceiling** (`AI_SITE_DAILY_LIMIT`, default 200), on top of the per-user cap.
  - **Dependencies:** patched versions of the Prisma CLI's `deepmerge-ts` and `mysql2` are pinned through pnpm overrides, so `pnpm audit --prod` is clean.
  - **CI:** a read-only token, and actions pinned to commit SHAs.
- **Since done:** Preview has its own database, Dependabot alerts and security updates are on, and `main` requires CI to pass before a merge.
- **Not done:** a `script-src` CSP. Next's inline bootstrap scripts would need a per-request nonce, which makes every page dynamic. There's no user-supplied HTML on the site, so the risk it covers is small.

## 2026-10-03 — A real home page and public site

- **Decision:** the landing page became a home page, and the public site gained Product, Changelog and About tabs, with a menu on phones. The demo video is on the home page, served from the app itself.
- **What's on it:**
  - A live readiness check in the hero: the same rules as the app run in the browser on every keystroke.
  - The video with a poster, a play button and a transcript.
  - Feature tabs using the ARIA tabs pattern, with previews built from the sample data.
  - Counters, the nine rules, how it works, an FAQ and a closing call to action.
- **Ideas taken from:**
  - Linear and Vercel: the release pill above the headline, gradient type, and a soft grid.
  - Stripe: an interactive product demo in the hero instead of a static picture.
  - Raycast: cards that glow under the pointer.
- **Kept honest:**
  - No logos, testimonials or user counts: Sprintwise has none. Every number on the page is a fact about the product or comes from the invented sample sprint.
  - Motion stops under `prefers-reduced-motion`, and content that fades in on scroll is visible without JavaScript.
  - The video transcript is read from the same file as the recorder's captions, so the two can't drift apart.
- **Rejected:** an animation library such as Framer Motion. CSS and one IntersectionObserver do the job without extra JavaScript.

## 2026-10-03 — v1.0: shipped without a written case study

- **Decision:** v1 is done and tagged v1.0. The written case study, part of L-1's packaging and Gate 6, is dropped, and its draft is removed from the repo.
- **Why:** the owner's call. The README already carries the problem, the screenshots, the product decisions and a link to the demo video. With this file, the reasoning lives in one place instead of two.
- **What v1 shipped:** 17 of 18 v1 stories Done; F-5 is Done too, apart from the AI-consent notice, which only applies once AI is switched on (R-4 and R-5 are in v2).

## 2026-10-03 — Demo voice-over uses Kokoro, an open-source neural voice

- **Decision:** `pnpm record-demo --voice` narrates with Kokoro-82M, an Apache-2.0 open model, run locally through `kokoro-js`. The default voice is `af_heart`. Every line is generated before recording starts, and each scene lasts as long as its line.
- **Options:**
  - (a) macOS text-to-speech: tried first, rejected as too robotic.
  - (b) A cloud service such as ElevenLabs: needs an account, an API key and, beyond the free tier, payment.
  - (c) Kokoro: natural-sounding, free, offline after a one-time ~300 MB model download, and no keys.
- **Notes:** `kokoro-js` is a dev dependency only, so it never ships with the app. Numbers and web addresses get a separate spoken version, so the captions stay exact and the speech sounds natural.

## 2026-10-03 — Keyboard pass (L-2)

- **Method:** I went through every page with only Tab, Shift+Tab, Enter, Space, the arrow keys and Escape, logging where focus landed, whether it was on screen, and whether a focus ring showed.
- **Found and fixed:**
  - The closed phone menu sat off-screen, but its 11 links were still in the Tab order. It's now `inert` while closed on small screens.
  - Opening the menu now moves focus into it, and Escape closes it and returns focus to the menu button.
  - The theme switch was announced as a radio group but had three Tab stops. It now has one Tab stop, and the arrow keys change the option (roving tabindex), as the ARIA radio-group pattern expects.
- **Already fine:** a skip link first on every page, visible focus rings everywhere, and logical order. The native `<dialog>` confirmations move focus to Cancel, close on Escape and return focus to the trigger.
- **Kept honest:** `e2e/keyboard.spec.ts` repeats the pass on every CI run, so a regression fails the build.

## 2026-10-03 — Rule settings re-score the whole project at once

- **Decision:** R-6 lets each project set its max story points (a whole number from 1 to 100) and its vague-word list (up to 100 words). Saving re-scores every story in the project in the same database transaction as the settings change. "Reset to defaults" restores 8 points and the default list.
- **Why one transaction:** a backlog where some scores use the old settings and some use the new would quietly mislead. Each score also stores `settings_used`, so an old score stays explainable.
- **What it doesn't touch:** sprint snapshots are frozen copies. Their readiness comparison in the report is scored with the project's *current* settings at the time the report is viewed.

## 2026-10-02 — Interface redesign: app shell, project tabs, light and dark themes

- **Navigation:**
  - Signed-in pages use a sidebar that lists every project. On phones it becomes a drawer.
  - Each project keeps its name and four tabs in view: Backlog, Sprints, Import and Settings. Sprints and Settings became their own pages instead of sections at the bottom of the backlog.
  - Public pages (landing, demo, privacy) use a slim top bar.
- **Themes:** Light, Dark or System.
  - An inline script sets `data-theme` before first paint, so there's no flash.
  - The choice is stored in `localStorage` and is a per-browser convenience only.
  - Without JavaScript, the system setting applies through `prefers-color-scheme`.
  - Printing always uses the light palette.
- **Visual language:**
  - Neutral greys with one indigo accent.
  - Readiness shown as a score ring coloured by band.
  - Band badges with a coloured dot, so colour is never the only signal.
  - Empty states with a single next step.
- **Accessibility:** colour tokens were checked to WCAG 2.1 AA in both themes. The axe scans caught the first "subtle" grey at about 3.4:1, and it was darkened to pass.
- **Why:** the first interface worked but read as a prototype. Projects with sprints needed real navigation, and dark mode was a user request.

## 2026-10-02 — AI suggestions move to v2; the live site runs without them

- **Decision:** No `ANTHROPIC_API_KEY` is set on the live site. R-4 (AI rewrite) and R-5 (Given / When / Then scenarios) move from the v1 backlog to the v2 list. When no key is set, the story page doesn't show the AI panel at all, and the privacy page says no story text is sent to any AI service.
- **Options:**
  - (a) Pay for the Claude API: a few dollars a month at expected use.
  - (b) Keep a visible "AI isn't set up" message.
  - (c) Keep the tested code, switch it off, and hide it.
- **Reason for (c):** It's a portfolio project with no budget. A permanently disabled button looks unfinished, while the code and its tests still show the work. Turning it on later needs only the API key and a redeploy.

## 2026-10-02 — AI suggestions: Claude Opus 5.5 at low effort, with server-side fallback

- **Decision:** R-4 and R-5 call the Claude API from a server action using structured outputs (`betaZodOutputFormat`), so the reply must match the fixed JSON shape. The settings:
  - model `claude-opus-5-5`, overridable with `ANTHROPIC_MODEL`
  - `effort: "low"`
  - a 15-second timeout and one retry
  - `fallbacks: "default"`, so a safety-classifier decline is re-run on Anthropic's recommended fallback model
- **Changes to the requirements doc:** it suggested "the cheapest model that gives usable rewrites". The Claude API guidance is to default to the current top model and leave a cheaper choice to the owner, so the model is one environment variable.
  - At $4 / $20 per million tokens, a typical suggestion of about 1,500 tokens in and 800 out costs roughly two US cents.
  - At the cap of 20 a day, that's at most about $0.40 per user per day.
- **Safety:** the story is sent as escaped data inside `<story>` tags and the prompt says to treat it as data. The reply is parsed against a Zod schema, which drops unknown fields, and length limits are checked again on the server. A refusal, a cut-off or malformed reply, a timeout or a rate limit shows a plain message, and the rule results still stand. Logs record only the HTTP status, never story text.
- **Cap:** `ai_usage` counts *attempts* per user per UTC day, so failed calls can't be used to get around the limit (default 20, `AI_DAILY_LIMIT`).
- **Tests:** `AI_FAKE_RESPONSES=true` returns a deterministic reply for end-to-end tests and refuses to start in production. Unit tests drive the wrapper with a fake client covering success, refusal, malformed reply, rate limit and timeout.

## 2026-10-02 — Database migrations run only for production deploys

- **Decision:** Vercel's build command is `pnpm build`, which runs `scripts/build.mjs`. That script runs `prisma migrate deploy` only when `VERCEL_ENV=production`, and preview builds skip it.
- **Why:** `DATABASE_URL` is still shared by Production and Preview. Under the old build command, a pull request's preview build would have applied unmerged migrations to the live database.
- **Done 2026-10-03:** Preview has its own `DATABASE_URL` (the Neon `preview` branch), so preview builds now migrate that branch, and preview deploys never touch the live database.

## 2026-10-02 — Sign-in is a server action

- **Decision:** "Sign in with GitHub" is a form that posts to a server action. The action calls Better Auth's `signInSocial` and redirects to GitHub.
- **Why:** The client-only button ignored clicks made before the page's JavaScript loaded. On a cold start, the first click often did nothing. A form works from the first click, even without JavaScript.

## 2026-10-02 — The demo includes a sample sprint

- **Decision:** `/demo` shows an invented three-snapshot sprint (Sprint 12, Tidyhome) and links to its one-page report at `/demo/report`. Both reuse the real report component.
- **Why:** F-2 asks for a sample backlog *and* sprint. The sample data was chosen to show the product's main finding: the stories that changed mid-sprint averaged 55 at the baseline, against 95 for the rest. A unit test pins these numbers.

## 2026-10-01 — What the sprint report counts as a change

- **Decision:**
  - The report's change log lists only scope changes: added, removed, re-estimated, and criteria changed.
  - Status changes and renames are counted in a note but not listed. Status changes are normal progress, and a rename doesn't change the work.
  - The full log stays on the sprint page.
- **Readiness comparison:**
  - A baseline story "changed scope" if it was removed, re-estimated or had its criteria edited between the baseline and the latest snapshot.
  - Each story is scored as it stood in the baseline.
  - Stories added later are in neither group.
- **One page:** the report shows at most the 18 most recent scope changes and prints in smaller type. An end-to-end test prints it to PDF and checks that it has one page, including with 25 changes.
- **Options:** (a) list every change; (b) cap and summarise; (c) shrink type until it fits.
- **Reason:** S-5 requires one A4 page. A long list of status changes would push out the numbers a stakeholder actually reads.

## 2026-10-01 — Rules v2: unestimated or oversized stories can't be Ready

- **Decision:** A story that fails C6 (not estimated) or C7 (above the max points) has its band capped at Needs work. Its score is unchanged, and the screen says why it's capped. `RULES_VERSION` is now 2.
- **Why:** Under v1, C6 and C7 were worth only 20 points between them. So a story with no estimate scored exactly 80 (Ready), and a 13-point story with two "I want" parts scored 85 (Ready). A team can't commit to a story it hasn't sized, or to one that needs splitting.
- **Options:**
  - (a) Keep the v1 weights.
  - (b) Reweight C6 and C7, which shifts every other score.
  - (c) Cap the band and leave the score alone.
- **Reason for (c):** Every point lost still has exactly one reason, and the 100-point table in the requirements doc stays valid.

## 2026-10-01 — GitHub-only sign-in for v1

- **Decision:** Keep GitHub as the only sign-in provider in v1. Google goes on the v2 list.
- **Reason:**
  - Demo mode already covers visitors who won't sign up.
  - Adding a second provider is new scope, and v1 scope is frozen.
  - Better Auth makes adding Google later a configuration change, not a rewrite.

## 2026-10-01 — Baseline is uploaded and locked in one step

- **Decision:** The baseline CSV is previewed in the browser (story count and total points). It is then locked through a confirmation dialog in the same step, so there's no unlocked draft baseline.
- **Reason:** The preview does the job a draft would. Fewer states means nothing to forget to lock. To redo a wrong baseline, delete the sprint (S-6).

## 2026-10-01 — A snapshot's date may equal the previous one's

- **Decision:** A later snapshot's "as of" date must be within the sprint and not *before* the previous snapshot. The same day is allowed.
- **Reason:** A team may re-plan twice in one day. Snapshots on the same date are ordered by upload time.

## 2026-10-01 — Demo visitors can score their own story (rules only)

- **Decision:** The demo page includes a paste box that runs the rules in the browser. There is no AI call, no request, and nothing is saved.
- **Options:** (a) sample data only; (b) rules-only paste box; (c) paste box with AI.
- **Reason:** It answers the doc's open question cheaply. The rules are pure functions, so nothing leaves the browser, there is no cost and there is no data risk.

## 2026-10-01 — Test-only email sign-in for end-to-end tests

- **Decision:** Better Auth's email sign-in is enabled only when `ENABLE_TEST_SIGN_IN=true`. Playwright sets this flag for its own server.
- **Safeguard:** The app refuses to start if the flag is set and `VERCEL_ENV=production`.
- **Options:** (a) mock GitHub OAuth; (b) seed sessions directly in the database; (c) test-only email sign-in.
- **Reason:** It's the least code, and it exercises the real session and cookie path. Real users only ever see GitHub sign-in, so no passwords are stored.

## 2026-10-01 — One current readiness result per story

- **Decision:** `readiness_results` has one row per story, which is replaced when the story is re-imported or re-scored.
- **What's kept:** `rules_version` and `settings_used` stay on the row.
- **Options:** (a) keep every scoring run as history; (b) keep the current result only.
- **Reason:** v1 never shows score history. The story page always recalculates from the rules, so the stored row only drives sorting and the summary.

## 2026-10-01 — One baseline per sprint, enforced by the database

- **Decision:** A partial unique index on `snapshots(sprintId) WHERE isBaseline` enforces one baseline per sprint. It's added by hand in the init migration.
- **Reason:** Prisma can't express partial indexes in the schema. Enforcing it in the database means a bug in app code can't create two baselines.

## 2026-10-01 — Rule IDs are C1–C9

- **Decision:** Readiness rules are C1–C9 (C for check); backlog stories keep F-/R-/S-/L- IDs.
- **Reason:** "R6" (a rule) and "R-6" (a story) were easy to confuse.

## 2026-10-01 — Better Auth instead of Auth.js

- **Decision:** Sign-in uses Better Auth 1.7 with GitHub as the only provider. The tech-stack table in the requirements doc says Auth.js.
- **Options:** (a) Auth.js (`next-auth` v5); (b) Better Auth.
- **Reason:**
  - `next-auth` v5 is still in beta (5.0.0-beta.32), and its Prisma adapter supports Prisma only up to v6.
  - Better Auth is stable, supports Next.js 16 and Prisma 7, and Auth.js now points new projects to it.
  - The doc's reason, "no passwords to store", still holds.

## 2026-10-01 — Node 24 LTS, Prisma 7.10, Next.js 16.3

- **Decision:** Node 24 (pinned in `.nvmrc`), Prisma 7.10.0, Next.js 16.3.8, Vitest 5.
- **Reason:**
  - Node 20 reached end of life in April 2026, and Vitest 5 needs Node 22 or later.
  - npm's `latest` tag for Prisma points at an 8.0 release candidate, so the build uses 7.10.0, the newest stable release.

## 2026-10-01 — CSV template frozen

- **Decision:** The template columns are `key, title, description, acceptance_criteria, story_points, status`. Only `key` and `title` are required.
- **Header aliases:** Jira export headers are accepted: Issue key, Summary, Story Points, and Story point estimate.
- **Reason:** Week 1 gate: freeze the template and the rules before building on them. Changing the template means changing `src/lib/csv`, the downloadable template and the tests together.
