// Run from the app folder:  node --test
// Checks the Frank–Snijders port against SNOWBALL.OUT (Snijders' program) for SN1.DAT.
const test = require("node:test");
const assert = require("node:assert/strict");
const { frankSnijders, restrictToInitialSample } = require("../js/frank_snijders.js");

const SN1 = new Map([["1", ["3", "5"]], ["2", ["4"]], ["3", []], ["4", ["8"]], ["5", ["2", "6"]]]);
const r1 = (x) => Math.round(x * 10) / 10;

test("SN1 statistics match SNOWBALL.OUT", () => {
  assert.deepEqual(frankSnijders(SN1).stats, { n: 5, m: 2, k: 4, r: 4, s: 2, t: 6 });
});
test("SN1 estimates match SNOWBALL.OUT (v1 7.0, v3 8.4, v4 7.5, v5 7.0)", () => {
  const e = frankSnijders(SN1).estimates;
  assert.deepEqual([r1(e.v1), r1(e.v3), r1(e.v4), r1(e.v5)], [7.0, 8.4, 7.5, 7.0]);
});
test("SN1 jackknife standard errors match SNOWBALL.OUT", () => {
  const s = frankSnijders(SN1).jackknifeSE;
  assert.deepEqual([r1(s.v1), r1(s.v3), r1(s.v4), r1(s.v5)], [1.0, 1.7, 1.3, 1.0]);
});
test("restricting to the initial sample keeps only those respondents", () => {
  const S0 = restrictToInitialSample(SN1, ["1", "2"]);
  assert.deepEqual([...S0.keys()], ["1", "2"]);
});
