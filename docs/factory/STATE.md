# Factory state · vec/shorts

## Run log
- 2026-12-07 04:3x UTC · station 04 · issue #1 claimed, then released (claim flow works) · PLAN.md written.
- 2026-12-07 interactive · owner approved the plan (scope cut, harness direction) · H1–H4 done: agent registry, judge, task runner, background-worker hook · 10 unit tests pass (`node --test harness/harness.test.js`).

- 2026-12-07 17:0x UTC · station 04 · issue #1 claimed · S1 caption timing done (captions/timing.js, 7 tests pass) · no stubs · review done inline.

- 2026-12-08 05:0x UTC · station 04 · issue #1 claimed · S2 (device text-to-speech into the MP4) blocked: needs a real Android device and an approach decision; no stub shipped.

- 2026-12-11 S2 build: TtsRequest parser + tests done (android/bridge). Android SDK install was blocked by the auto-mode classifier, so the Android app is not built or device-tested.

## Needs the owner
- 2026-12-11 owner chose S2 approach (b): Android bridge to native TTS. Test device: Samsung Galaxy S23 Ultra. Browsers: Chrome and in-app browsers. All S2 decisions made; S2 is todo. Building the Android bridge needs an Android build and a device test, which this container cannot run.
- Nothing open. S2 was blocked (now resolved, see above). Decision needed: how to capture device speech into the MP4 audio track. Options: (a) Web Speech API in the page plus tab-audio capture, which only works if the browser can record speech output; (b) a small Android bridge to the native TTS engine that writes a WAV for the page to mux. Owner to choose (a) or (b), or say which device and browser to test on.
