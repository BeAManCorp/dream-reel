Approved: no

# Dream Reel · Shorts renderer plan (branch vec/shorts)

Mission: make Dream Reel the offline Shorts renderer for the Zero apps: guide/script → scenes → frames (Local Dream) → voice-over (device text-to-speech) → burned-in captions → 9:16 MP4 → share to the YouTube app. Ship a small module other apps can call. Zero cost, offline. Label realistic AI content when posted.

ID | status | after | task | done when | issue
---|---|---|---|---|---
T1 | todo | - | Define the scene model (JSON: scenes, text, duration, frame prompt) in a zero-dependency module | module exists, unit test passes | #1
T2 | todo | T1 | Script → scenes splitter (pure function) | test with a sample script passes | #1
T3 | todo | T1 | Caption timing generator (word-level timestamps from scene durations) | test covers edge cases (empty text, long words) | #1
T4 | todo | T2 | Frame-generation adapter interface for Local Dream (stub + contract) | stub returns placeholder frames; contract documented | #1
T5 | todo | T2 | Voice-over adapter interface for device text-to-speech (stub + contract) | stub returns silent track of correct length | #1
T6 | todo | T3,T4,T5 | 9:16 export plan: frame size, fps, codec notes (no encoder yet) | document in docs/factory/ | #1
T7 | todo | T6 | Share-to-YouTube hand-off (Android share intent contract) | contract doc + stub | #1
T8 | todo | T6 | Small public API surface for other Zero apps (render(script, options)) | API doc with example | #1

Owner decisions needed before approval: confirm the scope above, and confirm that the stubs (T4, T5, T7) are acceptable before real engines are added.
