// Caption timing: turns scenes (text + seconds) into word timestamps for burned-in captions.
// Each scene's duration is shared between its words in proportion to word length,
// so longer words stay on screen longer. Pure function, no dependencies.
(function (root) {
  "use strict";

  function wordTimings(scenes) {
    if (!Array.isArray(scenes)) throw new TypeError("scenes must be an array");
    var out = [];
    var t = 0;
    scenes.forEach(function (scene, sceneIndex) {
      var seconds = scene && scene.seconds;
      if (typeof seconds !== "number" || !Number.isFinite(seconds) || seconds < 0) {
        throw new RangeError("scene " + sceneIndex + " needs a finite, non-negative seconds value");
      }
      var words = String((scene && scene.text) || "").trim().split(/\s+/).filter(Boolean);
      if (words.length) {
        var total = words.reduce(function (n, w) { return n + w.length; }, 0);
        var cursor = t;
        words.forEach(function (word, i) {
          var share = (seconds * word.length) / total;
          var end = i === words.length - 1 ? t + seconds : cursor + share;
          out.push({ word: word, start: cursor, end: end, scene: sceneIndex });
          cursor = end;
        });
      }
      t += seconds;
    });
    return out;
  }

  var api = { wordTimings: wordTimings };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.DreamCaptions = api;
})(typeof self !== "undefined" ? self : globalThis);
