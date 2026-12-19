// Design effect supplement (not part of the published method).
const test = require("node:test");
const assert = require("node:assert/strict");
const DE = require("../js/design_effect.js");

test("D = 1 reproduces the published benchmark; D is applied before the finite population correction", () => {
  const n = (N, d) => DE.correctedSampleSize({ N, z: 1.96, E: 0.1, p: 0.5, deff: d }).n;
  assert.deepEqual([50, 100, 200, 400].map((N) => n(N, 1)), [34, 50, 66, 78]);
  assert.deepEqual([100, 200, 400].map((N) => n(N, 2)), [66, 99, 130]);
  assert.equal(n(200, 2.5), 110);
  assert.equal(DE.correctedSampleSize({ N: 200, deff: 2 }).nMethod, 66);
  assert.ok(n(30, 10) <= 30);
});

test("margin of error, effective sample and largest tolerable design effect", () => {
  const e = DE.marginOfError({ N: 200, n: 66, z: 1.96, p: 0.5, deff: 1 });
  assert.ok(e <= 0.1 && e > 0.098);
  const e2 = DE.marginOfError({ N: 200, n: 66, z: 1.96, p: 0.5, deff: 2 });
  assert.ok(Math.abs(e2 / e - Math.SQRT2) < 1e-12);
  assert.equal(DE.effectiveSampleSize(80, 2), 40);
  const dMax = DE.maxDesignEffect({ N: 200, n: 99, z: 1.96, E: 0.1, p: 0.5 });
  assert.ok(dMax >= 2 && dMax < 2.05);
  assert.ok(Math.abs(DE.marginOfError({ N: 200, n: 99, deff: dMax }) - 0.1) < 1e-12);
});

test("Kish components", () => {
  assert.equal(DE.weightingDeff([1, 1, 1, 1]).deff, 1);
  // weights 1, 1/2, 1/4: n*sum(w^2)/(sum w)^2 = 3*(1+1/4+1/16)/(7/4)^2
  const w = DE.weightingDeffFromDegrees([1, 2, 4, 0]);
  assert.ok(Math.abs(w.deff - (3 * (21 / 16)) / (49 / 16)) < 1e-12);
  assert.equal(w.excluded, 1);
  assert.equal(DE.clusteringDeff(3, 0.1), 1.2);
  assert.equal(DE.clusteringDeff(1, 0.5), 1);
  assert.ok(Math.abs(DE.combinedDeff(1.5, 1.2) - 1.8) < 1e-12);
  assert.equal(DE.combinedDeff(NaN, 1.2), 1.2);
});
