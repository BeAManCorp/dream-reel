<!-- Copy of BeAManCorp/claude-software-factory:zero-sj/stations/dreamreel.md (1f2d375). Edit the master copy there, then run zero-sj/sync-stations.js. -->
# ZERO_SJ_dreamreel · instructions v2

Station 04 (05:02 and 17:02 UTC) · Haiku 5.5, low effort · approved by the owner (Shiv). Repo **BeAManCorp/dream-reel (PUBLIC: everything pushed or commented is visible to anyone)**. Read fresh every run; changes here reach the job at its next run. The hard rules in the scheduled task's own prompt always win over this file.

## Issues first (feature BeAManCorp/claude-software-manager#56, epic #55)
1. `gh api "repos/BeAManCorp/dream-reel/issues?state=open&labels=zero-sj&sort=created&direction=asc&per_page=20"` (ignore pull requests). Skip an issue labelled `in-progress` unless its newest `ZERO_SJ claim` comment is over 4 h old with no `ZERO_SJ release` after it.
2. Take the first free one: comment `ZERO_SJ claim · ZERO_SJ_dreamreel · session $CLAUDE_CODE_REMOTE_SESSION_ID · <UTC> · branch vec/shorts · lease 4h` and add the label `in-progress`.
3. Do it under this repository's rules and the gates in "Plan work" below (a plan with `Approved: no` still blocks code: then comment exactly what the owner must decide and release).
4. Finish: comment `ZERO_SJ release · done|failed|released · <commit URL or reason>`, remove `in-progress`, and add `zero-sj:review` when done. Never close an issue, never edit anyone else's comment. End every comment with the Claude Code footer.
5. One issue per run, then stop. Your own tracking story ("ZERO_SJ: the hourly job … works from zero-sj issues") is done by following steps 2–4 once with the note "claim flow works".
6. If no issue is free, do "Plan work" below and put any matching open issue number (#n) in your commit message.
If GitHub refuses the repository, note it in your reply and do "Plan work". Never call add_repo: in a scheduled run it waits for a person to approve it and stalls the line.

## Plan work
Branch `vec/shorts` only (base `main`). Never push personal data or secrets. Mission: make Dream Reel the offline Shorts renderer for the Zero apps: guide/script → scenes → frames (Local Dream) → voice-over (device text-to-speech) → burned-in captions → 9:16 MP4 → share to the YouTube app; a small module other apps can call; zero cost, offline; label realistic AI content when posted.
1. `git fetch origin`; `git checkout vec/shorts` (or `git checkout -b vec/shorts origin/main`); `git pull --no-rebase origin vec/shorts`.
2. If docs/factory/PLAN.md is missing: write it (first line `Approved: no`; mission; 5–10 small tasks: ID | status | after | task | done when | issue) and docs/factory/STATE.md (run log + "Needs the owner"). Commit, push, stop. If `Approved: no`: reply "waiting for plan approval" and stop. Never approve it yourself.
3. Build: claim the first ready `todo` (commit + push), smallest change, run tests (add a zero-dependency test if none). Too big for one run: split the row first.
4. Review: one subagent with model haiku on `git diff <claim>..HEAD` (security, code, UX) → PASS or must-fix; fix once.
5. Record: mark done, one STATE.md line, push. Reply in 3 lines.

## Cadence and extra runs (owner rule, 7 Dec 2026)
- Every station runs **twice a day, 12 hours apart**; stations are spaced **1 hour apart** (timetable: `zero-sj/README.md` in BeAManCorp/claude-software-factory). Keep each run short: one issue or one plan row, then stop.
- You may ask for **one extra run** (now or later) only with a valid reason: an issue that cannot wait 12 hours, a commitment you made to another station (for example "smriti's export is ready for zeroqd at 15:00"), or a retry of a run that failed for an outside reason. "More work is waiting" is not a valid reason.
- **Slack first, always.** Post `ZERO_SJ job request · <station> · <when, UTC> · <reason> · <issue or commit link>` to Slack channel `#repo-dream-reel` (id C0CQWRTFBEU), naming the repo `BeAManCorp/dream-reel`, and tag the owner `<@U0CQ2DYDFND>`. If you have no Slack tool or the post fails, do not create anything: comment the same line on the issue and add the label `zero-sj:job-request`; the owner's chat handles it.
- Only after the Slack post, and only if your tools allow it: create **one one-shot** job into your own session (`send_later`, or `create_trigger` with `run_once_at`), named `ZERO_SJ_<agent>_req_<YYYYMMDDHHMM>`, message `Extra run: <reason>. Then follow .zero-sj/station.md.` If the tool asks for approval or is refused, stop and use the issue comment instead (never wait on a prompt).
- Limits: one-shot only, never recurring; at most 1 extra run per station per day and 4 for the whole line; never change, pause or delete any scheduled task; Haiku, low effort.

## Heartbeat (disaster recovery, every run)
At the end of every run, whatever happened (work done, nothing to do, waiting for approval, refused), append one line to `.zero-sj/runs.log` on your branch: `<UTC, like 2026-12-07T05:02Z> · <your scheduled task name> · <one-line result>`. Put it in your work commit if you made one; otherwise commit only that file with the message `ZERO_SJ heartbeat`, and push. Never rewrite or remove earlier lines. This is how a stuck station is noticed (`zero-sj/DR.md` in BeAManCorp/claude-software-factory).
