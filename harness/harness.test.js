// Run with: node --test harness/
const test = require("node:test");
const assert = require("node:assert/strict");
const H = require("./harness.js");

test("judge picks the highest score and ignores errored candidates", () => {
  const r = H.judge([
    { id: "a", output: "short scene" },
    { id: "b", error: "boom" },
    { id: "c", output: "" },
    { id: "d", output: "a fine scene with a red fox" }
  ]);
  assert.equal(r.winner, "a");
  assert.equal(r.scores.length, 3);
});

test("judge keeps the earlier candidate on a tie", () => {
  const r = H.judge([{ id: "x", output: "same" }, { id: "y", output: "same" }]);
  assert.equal(r.winner, "x");
});

test("judge returns no winner when nothing is valid", () => {
  const r = H.judge([{ id: "x", error: "fail" }]);
  assert.equal(r.winner, null);
  assert.equal(r.reason, "no valid candidate");
});

test("default rubric penalises overlong prompts", () => {
  const long = Array(120).fill("word").join(" ");
  const r = H.judge([{ id: "long", output: long }, { id: "short", output: "one two three" }]);
  assert.equal(r.winner, "short");
});

test("a throwing rubric entry scores zero instead of crashing", () => {
  const rubric = [{ name: "bad", weight: 1, score: () => { throw new Error("x"); } }];
  const r = H.judge([{ id: "a", output: 1 }], rubric);
  assert.equal(r.winner, "a");
  assert.equal(r.scores[0].score, 0);
});

test("registry loads an agent once even under concurrent use", async () => {
  const reg = new H.Registry();
  let loads = 0;
  reg.register("echo", async () => { loads++; return (x) => x; });
  const [a, b] = await Promise.all([reg.get("echo"), reg.get("echo")]);
  assert.equal(loads, 1);
  assert.equal(a, b);
});

test("registry rejects unknown agents", async () => {
  const reg = new H.Registry();
  await assert.rejects(reg.get("nope"), /unknown agent/);
});

test("sweep unloads agents idle longer than idleMs", async () => {
  const reg = new H.Registry({ idleMs: 1000 });
  reg.register("a", () => () => "ok");
  await reg.get("a");
  assert.deepEqual(reg.loaded(), ["a"]);
  reg.live.a.last = Date.now() - 5000; // simulate idle time
  assert.equal(reg.sweep(), 1);
  assert.deepEqual(reg.loaded(), []);
});

test("runTask judges agent outputs, records failures, and respects maxCalls", async () => {
  const reg = new H.Registry();
  let calls = 0;
  reg.register("good", () => () => { calls++; return "a red fox runs"; });
  reg.register("bad", () => () => { calls++; throw new Error("engine down"); });
  reg.register("extra", () => () => { calls++; return "never"; });
  const r = await H.runTask({ input: "fox" }, { registry: reg, agents: ["bad", "good", "extra"], maxCalls: 2 });
  assert.equal(calls, 2);
  assert.equal(r.winner, "good");
  assert.deepEqual(r.failed, ["bad"]);
  assert.equal(r.calls, 2);
});

test("runTask times out a slow agent and still returns a winner", async () => {
  const reg = new H.Registry();
  reg.register("slow", () => () => new Promise((res) => setTimeout(() => res("late"), 200)));
  reg.register("fast", () => () => "on time");
  const r = await H.runTask({ input: "" }, { registry: reg, agents: ["slow", "fast"], timeoutMs: 20 });
  assert.equal(r.winner, "fast");
  assert.deepEqual(r.failed, ["slow"]);
});
