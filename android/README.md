# Android TTS bridge (S2), status

Done here: `bridge/.../TtsRequest.java` parses `/tts?text=&lang=&rate=` and rejects bad input. Its test passes (`javac` + `java`, no Android needed).

Not done: the Android app itself. The Android SDK install was blocked, so nothing was compiled for Android and nothing has run on the Samsung Galaxy S23 Ultra.

Planned design: a small Android app runs a localhost HTTP server (127.0.0.1, like Local Dream) and calls `TextToSpeech.synthesizeToFile` to return WAV audio. Chrome and in-app browsers reach it with `fetch`, so the page needs `connect-src` allowing 127.0.0.1.
