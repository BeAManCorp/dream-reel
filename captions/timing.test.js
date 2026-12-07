// Run with: node --test captions/timing.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const { wordTimings } = require("./timing.js");

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test("words in one scene share its duration by length and end exactly on time", () => {
  const w = wordTimings([{ text: "a bb", seconds: 3 }]);
  assert.equal(w.length, 2);
  close(w[0].start, 0); close(w[0].end, 1);   // "a" = 1/3 of 3s
  close(w[1].start, 1); close(w[1].end, 3);   // "bb" = 2/3 of 3s
});

test("scenes run back to back and keep their index", () => {
  const w = wordTimings([{ text: "hi there", seconds: 2 }, { text: "bye", seconds: 1 }]);
  assert.deepEqual(w.map((x) => x.scene), [0, 0, 1]);
  close(w[2].start, 2); close(w[2].end, 3);
});

test("empty or whitespace-only text adds time but no words", () => {
  const w = wordTimings([{ text: "  ", seconds: 2 }, { text: "go", seconds: 1 }]);
  assert.equal(w.length, 1);
  close(w[0].start, 2);
});

test("a very long word takes its proportional share without breaking the others", () => {
  const long = "x".repeat(50);
  const w = wordTimings([{ text: `a ${long}`, seconds: 5.1 }]);
  close(w[1].end, 5.1);
  assert.ok(w[1].end - w[1].start > w[0].end - w[0].start);
});

test("zero-length scene gives zero-length word spans", () => {
  const w = wordTimings([{ text: "now", seconds: 0 }]);
  close(w[0].start, 0); close(w[0].end, 0);
});

test("bad input is rejected", () => {
  assert.throws(() => wordTimings("nope"), TypeError);
  assert.throws(() => wordTimings([{ text: "x", seconds: -1 }]), RangeError);
  assert.throws(() => wordTimings([{ text: "x", seconds: NaN }]), RangeError);
});

test("no scenes gives no captions", () => {
  assert.deepEqual(wordTimings([]), []);
});
