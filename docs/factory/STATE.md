# Factory state · vec/shorts

## Run log
- 2026-12-07 04:3x UTC · station 04 · issue #1 claimed, then released (claim flow works) · PLAN.md written.
- 2026-12-07 interactive · owner approved the plan (scope cut, harness direction) · H1–H4 done: agent registry, judge, task runner, background-worker hook · 10 unit tests pass (`node --test harness/harness.test.js`).

- 2026-12-07 17:0x UTC · station 04 · issue #1 claimed · S1 caption timing done (captions/timing.js, 7 tests pass) · no stubs · review done inline.

## Needs the owner
- Nothing open. Next: S2 (voice-over through the real device text-to-speech engine). Per the owner's rule, if the real engine can't be reached from the web app, stop and ask; no stub.
