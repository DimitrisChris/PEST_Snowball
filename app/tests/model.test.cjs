// Run from the app folder:  node --test
// Validates the model against values published in Christopoulos, Jose & Campi (2026).
const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("../js/model.js");

test("sample-size benchmark reproduces Section 2.6 (34, 50, 66, 78)", () => {
  const n = [50, 100, 200, 400].map((N) => M.srsSampleSize({ N, z: 1.96, E: 0.1, p: 0.5 }).n);
  assert.deepEqual(n, [34, 50, 66, 78]);
  assert.equal(M.srsSampleSize({ N: 1e9, z: 1.96, E: 0.1, p: 0.5 }).nUncorrected, 97);
});

test("the method's benchmark has no design effect and never exceeds N", () => {
  assert.equal(M.srsSampleSize({ N: 50, z: 1.96, E: 0.05, p: 0.5 }).n, 45);
  // A design effect passed by mistake is ignored: the published method uses none.
  assert.equal(M.srsSampleSize({ N: 200, z: 1.96, E: 0.1, p: 0.5, deff: 2 }).n, 66);
});

test("R-style rounding (half to even), as in the paper's R routine", () => {
  assert.deepEqual([0.5, 1.5, 2.5, 3.5, 1.8, 2.1].map(M.roundHalfEven), [0, 2, 2, 4, 2, 2]);
});

test("coverage saturation rule gives the paper's waves for Table 4 (5, 5, 4, 5)", () => {
  const rows = [
    [0.098, 0.287, 0.629, 0.922, 0.992, 0.997],
    [0.099, 0.299, 0.675, 0.933, 0.989, 0.994],
    [0.095, 0.335, 0.763, 0.985, 1, 1],
    [0.095, 0.245, 0.53, 0.845, 0.986, 1.0],
  ];
  assert.deepEqual(rows.map((r) => M.coverageSaturationWave(r, 0.05)), [5, 5, 4, 5]);
  assert.equal(M.coverageSaturationWave([0.1, 0.3, 0.6], 0.05), null);
});

const TABLE4 = {
  "erdos-renyi": [0.098, 0.287, 0.629, 0.922, 0.992, 0.997],
  "power-law": [0.099, 0.299, 0.675, 0.933, 0.989, 0.994],
  "scale-free": [0.095, 0.335, 0.763, 0.985, 1.0, 1.0],
  "small-world": [0.095, 0.245, 0.53, 0.845, 0.986, 1.0],
};
const TABLE5_D03 = {
  "erdos-renyi": [0.035, 0.072, 0.144, 0.277, 0.48, 0.713],
  "power-law": [0.036, 0.085, 0.19, 0.38, 0.629, 0.848],
  "scale-free": [0.035, 0.096, 0.247, 0.518, 0.815, 0.964],
  "small-world": [0.036, 0.073, 0.136, 0.241, 0.406, 0.623],
};
// Tolerance: the paper's own Monte Carlo s.e. is up to ~0.02 and independent network
// sets differ by up to 3.8 points (Section 3.5); 0.035 allows for both.
for (const [name, table, N, delta] of [["Table 4", TABLE4, 200, 0.5], ["Table 5 (delta 0.3)", TABLE5_D03, 400, 0.3]]) {
  for (const family of M.FAMILIES) {
    test(`${name}: ${family} coverage within 0.035 of the paper`, () => {
      const r = M.simulateCoverage({ N, meanDegree: 6, family, delta, seeds: 5, waves: 6, networks: 40, runs: 5, seed: 11 });
      r.coverage.forEach((v, i) => assert.ok(Math.abs(v - table[family][i]) < 0.035, `wave ${i + 1}: ${v.toFixed(3)} vs ${table[family][i]}`));
    });
  }
}

test("worked example (Section 4.1): referral accounting within 5% of the paper", () => {
  const r = M.simulateCoverage({ N: 200, meanDegree: 6, family: "power-law", delta: 0.5, seeds: 5, waves: 3, networks: 40, runs: 25, seed: 5 });
  const close = (a, b) => Math.abs(a - b) / b < 0.05;
  [14.9, 57.2, 218.7].forEach((v, i) => assert.ok(close(r.events[i], v), `events wave ${i + 1}`));
  [14.1, 38.4, 70.6].forEach((v, i) => assert.ok(close(r.newRecruits[i], v), `new wave ${i + 1}`));
});

test("generators realise the intended mean degree", () => {
  const rng = M.makeRng(3);
  for (const f of M.FAMILIES) {
    const g = M.makeNetwork(f, 400, 6, rng);
    const k = (2 * g.m) / g.n;
    assert.ok(Math.abs(k - 6) < 0.1, `${f}: ${k}`);
  }
});

test("Volz–Heckathorn uses harmonic-mean degrees", () => {
  const r = M.volzHeckathorn([{ degree: 2, outcome: 1 }, { degree: 10, outcome: 1 }, { degree: 6, outcome: 0 }, { degree: 6, outcome: 0 }]);
  assert.equal(r.raw, 0.5);
  assert.ok(Math.abs(r.vh - 0.642857) < 1e-5);
});

test("Beta quantiles match scipy", () => {
  assert.ok(Math.abs(M.betaQuantile(0.975, 2, 3) - 0.8058795503) < 1e-6);
  assert.ok(Math.abs(M.betaQuantile(0.025, 25.6667, 38.7778) - 0.2830905) < 1e-5);
});

test("KS distance and Monte Carlo reference are calibrated for random subsets", () => {
  assert.equal(M.ksDistance([1, 2, 3], [1, 2, 3, 4]), 0.25);
  const rng = M.makeRng(11);
  let small = 0;
  const reps = 120;
  for (let t = 0; t < reps; t++) {
    const pop = Array.from({ length: 150 }, () => rng());
    const s = M.chooseSeeds({ n: 150, deg: new Int32Array(150), adj: [] }, 60, "random", rng).map((i) => pop[i]);
    if (M.ksMonteCarlo(s, pop, 300, rng).p <= 0.05) small++;
  }
  assert.ok(small / reps < 0.12, `share p<=.05 = ${small / reps}`);
});

test("nomination parser accepts the three formats and drops self-nominations", () => {
  const { nominations, warnings } = M.parseNominations("A: B, C\nB C D\nC,A,C\n# comment\nD D E");
  assert.deepEqual(nominations.get("A"), ["B", "C"]);
  assert.deepEqual(nominations.get("B"), ["C", "D"]);
  assert.deepEqual(nominations.get("C"), ["A"]);
  assert.deepEqual(nominations.get("D"), ["E"]);
  assert.equal(warnings.length, 2); // "C,A,C" and "D D E" both contain a self-nomination
});

// Table 7 (wave 3, N = 200, mean degree 6, delta 0.5, 5 seeds): coverage / KS
const TABLE7 = {
  random: { cov: [0.605, 0.637, 0.784, 0.528], ks: [0.051, 0.046, 0.033, 0.055] },
  degree: { cov: [0.825, 0.864, 0.984, 0.68], ks: [0.027, 0.023, 0.007, 0.038] },
};
test("seed comparison reproduces Table 7 for random and degree-maximal seeds", () => {
  M.FAMILIES.forEach((family, i) => {
    const r = M.compareSeedStrategies({ N: 200, meanDegree: 6, family, delta: 0.5, seeds: 5, waves: 3, networks: 30, runs: 6, seed: 21, rho: 0 });
    for (const s of ["random", "degree"]) {
      const x = r.strategies[s];
      assert.ok(Math.abs(x.finalCoverage.mean - TABLE7[s].cov[i]) < 0.035, `${family} ${s} coverage ${x.finalCoverage.mean.toFixed(3)}`);
      assert.ok(Math.abs(x.ks.mean - TABLE7[s].ks[i]) < 0.01, `${family} ${s} KS ${x.ks.mean.toFixed(3)}`);
    }
    // with expertise independent of degree, no strategy distorts beyond sample size
    for (const s of M.STRATEGIES) assert.ok(Math.abs(r.strategies[s].excessKs.mean) < 0.01, `${family} ${s} excess D`);
  });
});

test("distance-minimised seeds are closer together than random, distance-maximised farther apart", () => {
  const r = M.compareSeedStrategies({ N: 300, meanDegree: 6, family: "erdos-renyi", delta: 0.5, seeds: 6, waves: 2, networks: 10, runs: 4, seed: 3 });
  const d = (s) => r.strategies[s].seedDistance.mean;
  assert.ok(d("distance-min") < d("random") && d("random") < d("distance"), `${d("distance-min")} ${d("random")} ${d("distance")}`);
});

test("expertise correlated with degree shifts the recruited sample upwards", () => {
  const r = M.compareSeedStrategies({ N: 200, meanDegree: 6, family: "power-law", delta: 0.5, seeds: 5, waves: 3, networks: 15, runs: 4, seed: 4, rho: 0.5 });
  for (const s of M.STRATEGIES) assert.ok(r.strategies[s].expertiseShift.mean > 0.03, s);
});

// Interim analysis: architecture, calibrated size and wave plan, on the example
// shipped in index.html (synthetic wave-2 data from a power-law network of 250).
const fs = require("node:fs");
const path = require("node:path");
function shippedExample() {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const unesc = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, "&");
  const noms = unesc(html.match(/<textarea id="iNoms"[^>]*>([\s\S]*?)<\/textarea>/)[1]);
  const seeds = unesc(html.match(/<input id="iInitial"[^>]*value="([^"]*)"/)[1]).split(/[\s,;]+/).filter(Boolean);
  return { noms: M.parseNominations(noms).nominations, seeds };
}

test("interim statistics on a small hand-checked example", () => {
  const noms = new Map([["A", ["B", "C", "D"]], ["B", ["A", "C"]], ["C", ["E"]]]);
  const s = M.interimStats(noms);
  assert.equal(s.respondents, 3);
  assert.equal(s.distinctPeople, 5); // A, B, C + D, E
  assert.ok(Math.abs(s.meanNoms - 2) < 1e-12);
  assert.ok(Math.abs(s.withinShare - 4 / 6) < 1e-12); // B, C, A, C name respondents
  assert.ok(Math.abs(s.repeatShare - (1 - 5 / 6)) < 1e-12); // C named twice
});

test("interim analysis recovers the example's architecture and size", () => {
  const { noms, seeds } = shippedExample();
  const obs = M.interimStats(noms);
  const pri = M.architecturePriors(obs);
  const abc = M.createArchitectureABC({ observed: obs, respondents: obs.respondents, seeds: seeds.length, delta: 0.5, seedRule: "random", ...pri, sims: 2000, seed: 1 });
  while (abc.step());
  const r = abc.result();
  assert.ok(r.ok);
  assert.equal(r.top, "power-law");
  assert.ok(r.N.lo <= 250 && 250 <= r.N.hi, `N interval ${r.N.lo}-${r.N.hi}`);
  assert.ok(r.reliability.accuracy > 0.7);
  // calibrated size is much closer to the truth than Frank–Snijders on all respondents
  assert.ok(Math.abs(r.N.med - 250) < Math.abs(obs.v5All - 250));
  const plan = M.createWavePlan({ accepted: r.accepted, seeds: seeds.length, delta: 0.5, waves: 10, runs: 3, target: 0.5, seed: 2 });
  while (plan.step());
  const pl = plan.result();
  assert.ok(pl.wavesFor80 >= 3 && pl.wavesFor80 <= 5, `waves ${pl.wavesFor80}`);
  for (let w = 1; w < pl.mean.length; w++) assert.ok(pl.mean[w] >= pl.mean[w - 1] - 1e-9);
});

test("threshold saturation and coverage saturation are different criteria", () => {
  // Coverage that crawls: coverage saturation at once, threshold never reached.
  const slow = [0.03, 0.05, 0.07, 0.09, 0.11, 0.13];
  assert.equal(M.coverageSaturationWave(slow), 1);
  assert.equal(M.thresholdSaturationWave(slow), null);
  // Coverage still climbing steeply: threshold reached, no coverage saturation.
  const steep = [0.1, 0.25, 0.45, 0.62, 0.71, 0.8];
  assert.equal(M.thresholdSaturationWave(steep), 4);
  assert.equal(M.coverageSaturationWave(steep), null);
  assert.equal(M.coverageSaturationWave(steep, 0.1), 4);
});
