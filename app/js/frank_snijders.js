/*
 * Frank & Snijders (1994) population-size estimators for a one-wave snowball
 * sample: v1, v3, v4, v5 with jackknife standard errors.
 *
 * Line-by-line port of SNOWBALL.PAS by Tom A. B. Snijders (distributed with
 * Frank O, Snijders TAB. Estimating the size of hidden populations using
 * snowball sampling. Journal of Official Statistics 1994;10:53-67). Checked
 * against the original program's output (SNOWBALL.OUT for SN1.DAT).
 * The estimators assume the initial sample is a Bernoulli (random) sample.
 *
 * Exposes window.PESTFrankSnijders in the browser; module.exports in Node.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.PESTFrankSnijders = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function fsStats(out) {
    const s0 = [...out.keys()];
    const inS0 = new Set(s0);
    const b0 = new Map();
    for (const i of s0) for (const j of out.get(i)) b0.set(j, (b0.get(j) || 0) + 1);
    const outside = new Set();
    for (const i of s0) for (const j of out.get(i)) if (!inS0.has(j)) outside.add(j);
    const a0 = new Map(), kk = new Map(), d0 = new Map(), d1 = new Map();
    let r = 0, t = 0, k = 0;
    for (const i of s0) {
      const nominees = out.get(i);
      const a = nominees.filter((j) => inS0.has(j)).length;
      a0.set(i, a);
      const named = (b0.get(i) || 0) >= 1 ? 1 : 0;
      kk.set(i, named);
      k += named;
      d0.set(i, nominees.filter((j) => b0.get(j) <= 1 && inS0.has(j)).length);
      d1.set(i, nominees.filter((j) => b0.get(j) <= 1 && !inS0.has(j)).length);
      r += a;
      t += nominees.length;
    }
    return { s0, n: s0.length, m: outside.size, k, r, s: t - r, t, a0, b0, kk, d0, d1 };
  }

  function fsVhats(n, m, k, s, r) {
    const vmin = n + m;
    const t = r + s;
    const tmm = t - 0.1 < m ? 1 : t - m;
    return {
      v1: Math.max(n + ((n - 1) * s) / Math.max(r, 1), vmin),
      v4: Math.max(n + (n * m) / Math.max(k, 1), vmin),
      v5: Math.max(n + ((n - 1) * m) / Math.max(k, 1), vmin),
      v33: Math.max(n + (m * (2 * n + t - 2)) / (2 * tmm), vmin),
    };
  }

  function fsV3(n, m, t, v00 = 0) {
    const vmin = n + m + 1;
    if (t - 0.1 < m) return vmin;
    const fv5 = () => {
      const tmm = t - 0.1 < m ? 1 : t - m;
      const ff = n + (m * (2 * n + t - 2)) / (2 * tmm) - (m * m) / (2 * (2 * n + m - 2));
      return Math.max(ff, vmin);
    };
    const find = (vv) => {
      let conv = true;
      for (let iter = 0; iter < 10000; iter++) {
        let vvold = vv;
        const f = n * Math.log(1 - t / (n * (vv - 1))) - Math.log(1 - m / (vv - n));
        const fp = (n * t) / ((vv - 1) * (n * (vv - 1) - t)) - m / ((vv - n) * (vv - n - m));
        if (Math.abs(fp) < 1e-12) { vv = fv5(); vvold = vv; conv = false; }
        else vv = vv - f / fp;
        vv = Math.max(vv, vmin);
        if (Math.abs(vv - vvold) < 0.1) return [vv, conv];
      }
      return [vv, false];
    };
    let vv = v00 < vmin ? fv5() : v00;
    let [res, conv] = find(Math.max(vv, vmin));
    if (!conv) [res] = find(vmin);
    return res;
  }

  function fsJackSE(values) {
    const n = values.length;
    const m0 = values.reduce((a, b) => a + b, 0) / n;
    const s0 = values.reduce((a, b) => a + b * b, 0) / n;
    const v = (n / 2 - 1) * (s0 - m0 * m0); // as in SNOWBALL.PAS
    return v > 1e-20 ? Math.sqrt(v) : 0;
  }

  function frankSnijders(nominations) {
      const out = nominations instanceof Map ? nominations : new Map(Object.entries(nominations));
    const st = fsStats(out);
    const { n, m, k, r, s, t } = st;
    const est = fsVhats(n, m, k, s, r);
    est.v3 = fsV3(n, m, t);
    const jk = { v1: [], v3: [], v4: [], v5: [] };
    for (const i of st.s0) {
      const nj = n - 1;
      const mj = m + st.kk.get(i) - st.d1.get(i);
      const kj = k - st.kk.get(i) - st.d0.get(i);
      const rj = r - st.a0.get(i) - (st.b0.get(i) || 0);
      const sj = s - out.get(i).length + st.a0.get(i) + (st.b0.get(i) || 0);
      const vj = fsVhats(nj, mj, kj, sj, rj);
      jk.v1.push(vj.v1); jk.v4.push(vj.v4); jk.v5.push(vj.v5);
      jk.v3.push(fsV3(nj, mj, sj + rj, est.v3));
    }
    return {
      stats: { n, m, k, r, s, t },
      estimates: { v1: est.v1, v3: est.v3, v4: est.v4, v5: est.v5 },
      jackknifeSE: Object.fromEntries(Object.entries(jk).map(([key, v]) => [key, fsJackSE(v)])),
    };
  }

  // Keep only the initial-sample respondents (and their nominations).
  function restrictToInitialSample(nominations, initialIds) {
    if (!initialIds || !initialIds.length) return new Map(nominations);
    const keep = new Set(initialIds.map(String));
    const out = new Map();
    for (const [id, list] of nominations) if (keep.has(String(id))) out.set(id, list);
    return out;
  }

  return { frankSnijders, restrictToInitialSample };
});
