// Dream Reel agent harness: small agents that load on demand, a judge that picks
// the best candidate, and a task runner with a call cap and timeouts.
// Plain script (no build). Works in the service worker (importScripts) and in Node (require).
(function (root) {
  "use strict";

  function clamp01(x) {
    x = Number(x);
    return Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0;
  }

  function withTimeout(p, ms) {
    var timer;
    var limit = new Promise(function (_, reject) {
      timer = setTimeout(function () { reject(new Error("timeout after " + ms + " ms")); }, ms);
    });
    return Promise.race([p, limit]).then(
      function (v) { clearTimeout(timer); return v; },
      function (e) { clearTimeout(timer); throw e; }
    );
  }

  // Registry: agents are registered by name with a loader. A loader runs on first use,
  // and sweep() drops agents that have been idle longer than idleMs. Nothing polls.
  function Registry(opts) {
    this.idleMs = (opts && opts.idleMs) || 30000;
    this.specs = Object.create(null);
    this.live = Object.create(null);
  }

  Registry.prototype.register = function (name, load) {
    if (typeof load !== "function") throw new TypeError("agent loader must be a function");
    this.specs[name] = load;
  };

  Registry.prototype.get = function (name) {
    var self = this;
    var load = this.specs[name];
    if (!load) return Promise.reject(new Error("unknown agent: " + name));
    var entry = this.live[name];
    if (!entry) {
      entry = this.live[name] = { p: Promise.resolve().then(load), last: 0 };
      entry.p.catch(function () { if (self.live[name] === entry) delete self.live[name]; });
    }
    entry.last = Date.now();
    return entry.p;
  };

  Registry.prototype.sweep = function () {
    var t = Date.now(), dropped = 0;
    for (var name in this.live) {
      if (t - this.live[name].last > this.idleMs) { delete this.live[name]; dropped++; }
    }
    return dropped;
  };

  Registry.prototype.loaded = function () { return Object.keys(this.live); };

  // Default rubric for short text prompts (Local Dream reads about 75 tokens; 60 words is a safe proxy).
  var DEFAULT_RUBRIC = [
    { name: "nonEmpty", weight: 2, score: function (s) { return typeof s === "string" && s.trim() ? 1 : 0; } },
    { name: "fitsPrompt", weight: 1, score: function (s) {
        var n = String(s).trim().split(/\s+/).length;
        return n <= 60 ? 1 : 60 / n;
      } }
  ];

  // judge: score every valid candidate with the rubric and pick the best.
  // Errored candidates are skipped. Ties keep the earlier candidate.
  function judge(candidates, rubric) {
    rubric = rubric || DEFAULT_RUBRIC;
    var scored = [];
    candidates.forEach(function (c, index) {
      if (!c || c.error || c.output === undefined) return;
      var total = 0, weight = 0, parts = {};
      rubric.forEach(function (r) {
        var s;
        try { s = clamp01(r.score(c.output)); } catch (e) { s = 0; }
        parts[r.name] = s;
        total += s * r.weight;
        weight += r.weight;
      });
      scored.push({ id: c.id, index: index, score: weight ? total / weight : 0, parts: parts });
    });
    if (!scored.length) return { winner: null, reason: "no valid candidate", scores: [] };
    scored.sort(function (a, b) { return (b.score - a.score) || (a.index - b.index); });
    var best = scored[0];
    var detail = Object.keys(best.parts).map(function (k) { return k + " " + best.parts[k].toFixed(2); }).join(", ");
    return {
      winner: best.id,
      reason: "score " + best.score.toFixed(2) + " (" + detail + ")",
      scores: scored
    };
  }

  // runTask: run up to maxCalls agents (at most `concurrency` at once, each with a timeout),
  // then let the judge pick. A failing or slow agent is recorded and does not stop the task.
  async function runTask(task, opts) {
    var reg = opts.registry;
    var names = (opts.agents || []).slice(0, opts.maxCalls || 3);
    var cap = Math.max(1, opts.concurrency || 2);
    var timeoutMs = opts.timeoutMs || 5000;
    var candidates = new Array(names.length);
    var next = 0;

    async function lane() {
      while (next < names.length) {
        var idx = next++;
        var name = names[idx];
        try {
          var fn = await reg.get(name);
          var out = await withTimeout(Promise.resolve().then(function () { return fn(task.input, task); }), timeoutMs);
          candidates[idx] = { id: name, output: out };
        } catch (err) {
          candidates[idx] = { id: name, error: String((err && err.message) || err) };
        }
      }
    }

    var lanes = [];
    for (var k = 0; k < Math.min(cap, names.length); k++) lanes.push(lane());
    await Promise.all(lanes);

    var result = judge(candidates, opts.rubric || DEFAULT_RUBRIC);
    result.calls = candidates.length;
    result.failed = candidates.filter(function (c) { return c.error; }).map(function (c) { return c.id; });
    return result;
  }

  var api = {
    Registry: Registry,
    judge: judge,
    runTask: runTask,
    DEFAULT_RUBRIC: DEFAULT_RUBRIC,
    clamp01: clamp01
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.DreamHarness = api;
})(typeof self !== "undefined" ? self : globalThis);
