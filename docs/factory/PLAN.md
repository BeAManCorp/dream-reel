Approved: yes (owner, Shiv, 7 Dec 2026: "approve the plan, we only take what we really need, most work in the forked branch")

# Dream Reel · Shorts renderer plan (branch vec/shorts)

Mission: make Dream Reel the offline Shorts renderer for the Zero apps: script → scenes → frames (Local Dream) → voice-over (device text-to-speech) → burned-in captions → 9:16 MP4 → share to the YouTube app. A small module other apps can call. Zero cost, offline. Label realistic AI content when posted.

Direction (owner): many small agents, loaded in the background with little to no usage; a judge (decision maker) lives in the app's background worker (sw.js). Light weight. Modern harness pattern: agents propose, judge scores and picks, the runner caps calls and time.

What already exists: index.html already turns scenes into frames and an MP4. The new work is the harness plus the four missing pieces below. Nothing else is in scope.

ID | status | after | task | done when | issue
---|---|---|---|---|---
H1 | done | - | Agent registry: lazy load, idle unload, no polling | tests pass (harness/harness.test.js) | #1
H2 | done | H1 | Judge: rubric scoring, stable pick, reasons, errors skipped | tests pass | #1
H3 | done | H2 | Task runner: call cap, concurrency lanes, per-agent timeout | tests pass | #1
H4 | done | H3 | Background worker hook: sw.js loads the judge, answers `harness.judge` messages | sw.js syntax checked; cache v8 lists harness file | #1
S1 | done | H4 | Caption timing (pure function: scene text → word timestamps) | zero-dependency test passes (captions/timing.test.js) | #1
S2 | todo | S1 | Voice-over through the device text-to-speech engine (real engine, no stub) | a scene's text is spoken and recorded into the MP4 audio track on a real device; test covers the timing math | #1
S3 | todo | S2 | Share-to-YouTube hand-off through the real Android share intent (no stub) | the finished MP4 opens in the YouTube app's upload screen on a real device | #1
S4 | todo | S3 | Public call surface `render(scenes, options)` reusing the existing frame→MP4 path | one example in README | #1

Owner decisions: S2 approach = (b) Android bridge to native text-to-speech, writing a WAV that the page muxes into the MP4 (owner, 11 Dec 2026). Test device: Samsung Galaxy S23 Ultra. Test browsers: Chrome and in-app browsers (owner, 11 Dec 2026). All S2 decisions are now made.

No placeholders (owner, 7 Dec 2026, 05:36 UTC): S2 and S3 connect the real engines, not stubs. If a real engine cannot be reached from the web app, stop and ask the owner; do not ship a stub. Dropped from the earlier draft as not needed: separate scene model and splitter (index.html already has scenes), and a separate 9:16 export plan (the existing MP4 path covers it).
