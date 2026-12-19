/* Design effect (supplement). NOT part of the published method.
 *
 * Christopoulos, Jose & Campi (2026) use the simple-random-sample benchmark
 * without a design effect (Section 2.6), and no other page of the calculator
 * uses anything in this file. These functions show how the benchmark and the
 * precision of an achieved sample change under an assumed design effect D,
 * the ratio of the variance under the actual design to the variance under a
 * simple random sample of the same size (Kish 1965).
 *
 * Works in the browser (window.PESTDesignEffect) and in Node (module.exports).
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.PESTDesignEffect = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // Values reported in the respondent-driven sampling literature, for the
  // presets on the page. Expert networks have not been studied.
  const PRESETS = [
    { value: 1, label: "1", source: "the published method (simple random sample)" },
    { value: 2, label: "2", source: "Salganik (2006): recommended for RDS planning" },
    { value: 2.33, label: "2.33", source: "Johnston et al. (2013): mean across nine RDS studies (range 1.2–5.9)" },
    { value: 4, label: "4", source: "Wejnert et al. (2012): suggested when 2 is too low" },
  ];

  const clampD = (d) => (Number.isFinite(d) && d >= 1 ? d : 1);

  // Required completed responses for a proportion p within ±E at critical
  // value z, with design effect D applied to n0 BEFORE the finite population
  // correction (Kish 1965; Cochran 1977), capped at N. D = 1 gives the paper's
  // benchmark.
  function correctedSampleSize({ N, z = 1.96, E = 0.1, p = 0.5, deff = 1 }) {
    const D = clampD(deff);
    const n0 = (z * z * p * (1 - p)) / (E * E);
    const fpc = (m) => (N > 0 ? m / (1 + (m - 1) / N) : m);
    const cap = (x) => Math.min(Math.max(1, Math.round(N)), Math.ceil(x - 1e-9));
    return { n0, n0D: n0 * D, nMethod: cap(fpc(n0)), n: cap(fpc(n0 * D)), deff: D };
  }

  // Margin of error achieved by n completed responses out of N, under
  // design effect D: z * sqrt(D * p(1-p)/n * (N-n)/(N-1)).
  function marginOfError({ N, n, z = 1.96, p = 0.5, deff = 1 }) {
    if (!(n > 0)) return NaN;
    const fpc = N > 1 ? Math.max(0, (N - n) / (N - 1)) : 1;
    return z * Math.sqrt((clampD(deff) * p * (1 - p) * fpc) / n);
  }

  // Effective sample size n / D (Kish 1965).
  const effectiveSampleSize = (n, deff) => n / clampD(deff);

  // The largest design effect at which n responses still give ±E.
  function maxDesignEffect({ N, n, z = 1.96, E = 0.1, p = 0.5 }) {
    if (!(n > 0)) return NaN;
    const fpc = N > 1 ? (N - n) / (N - 1) : 1;
    if (fpc <= 0) return Infinity;
    return (E * E * n) / (z * z * p * (1 - p) * fpc);
  }

  // Kish's design effect due to unequal weights: n * sum(w^2) / (sum w)^2,
  // i.e. 1 + relative variance of the weights (Kish 1965, 1992).
  function weightingDeff(weights) {
    const w = weights.filter((x) => Number.isFinite(x) && x > 0);
    const n = w.length;
    if (n < 2) return { deff: NaN, n };
    let s = 0;
    let s2 = 0;
    for (const x of w) {
      s += x;
      s2 += x * x;
    }
    return { deff: (n * s2) / (s * s), n };
  }

  // With Volz–Heckathorn weights 1/degree; degrees <= 0 are left out.
  function weightingDeffFromDegrees(degrees) {
    const d = degrees.filter((x) => Number.isFinite(x) && x > 0);
    return { ...weightingDeff(d.map((x) => 1 / x)), excluded: degrees.length - d.length };
  }

  // Kish's design effect due to clustering, 1 + (b - 1) * rho, where b is the
  // mean number of respondents per cluster (here: respondents recruited by the
  // same recruiter) and rho the intraclass correlation of the outcome within
  // clusters (Kish 1965).
  function clusteringDeff(meanClusterSize, rho) {
    const b = Math.max(1, meanClusterSize);
    return 1 + (b - 1) * rho;
  }

  // Kish's combined formula, deff_w * deff_c; a conservative value under the
  // model of Gabler, Häder & Lahiri (1999).
  const combinedDeff = (dw, dc) => (Number.isFinite(dw) ? dw : 1) * (Number.isFinite(dc) ? dc : 1);

  return {
    PRESETS,
    correctedSampleSize,
    marginOfError,
    effectiveSampleSize,
    maxDesignEffect,
    weightingDeff,
    weightingDeffFromDegrees,
    clusteringDeff,
    combinedDeff,
  };
});
