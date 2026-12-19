/*
 * PEST Snowball — Sampling Design Calculator: model layer (no DOM).
 *
 * Implements the simulation design of
 *   Christopoulos D, Jose A, Campi M (2026). Optimizing snowball referrals in
 *   expert surveys. PLOS One. https://doi.org/10.1371/journal.pone.0344430
 *
 * Loaded by the browser as a classic script (exposes window.PESTModel) and by
 * Node tests via require(). MIT licence — see LICENSE. No warranty.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.PESTModel = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const VERSION = "2.5.0";
  const FAMILIES = ["erdos-renyi", "power-law", "scale-free", "small-world"];
  const FAMILY_LABELS = {
    "erdos-renyi": "Erdős–Rényi",
    "power-law": "Power law",
    "scale-free": "Scale-free",
    "small-world": "Small-world",
  };

  /* ------------------------------------------------------------------ */
  /* Random numbers and small helpers                                    */
  /* ------------------------------------------------------------------ */

  // mulberry32: small, fast, seedable PRNG so every result is reproducible.
  function makeRng(seed) {
    let a = (seed >>> 0) || 0x9e3779b9;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const randInt = (rng, n) => Math.floor(rng() * n);

  // R's round(): halves go to the even integer (round(2.5) == 2). The paper's
  // recruitment rule m_v = round(k_v * delta) was computed in R.
  function roundHalfEven(x) {
    const f = Math.floor(x);
    const d = x - f;
    if (Math.abs(d - 0.5) < 1e-9) return f % 2 === 0 ? f : f + 1;
    return Math.round(x);
  }

  function mean(a) {
    if (!a.length) return NaN;
    let s = 0;
    for (const x of a) s += x;
    return s / a.length;
  }
  function sd(a) {
    if (a.length < 2) return NaN;
    const m = mean(a);
    let s = 0;
    for (const x of a) s += (x - m) * (x - m);
    return Math.sqrt(s / (a.length - 1));
  }
  function quantile(a, q) {
    if (!a.length) return NaN;
    const s = [...a].sort((x, y) => x - y);
    const pos = (s.length - 1) * q;
    const lo = Math.floor(pos);
    const hi = Math.ceil(pos);
    return s[lo] + (s[hi] - s[lo]) * (pos - lo);
  }

  function binomial(n, p, rng) {
    if (p <= 0 || n <= 0) return 0;
    if (p >= 1) return n;
    if (n < 40) {
      let x = 0;
      for (let i = 0; i < n; i++) if (rng() < p) x++;
      return x;
    }
    const np = n * p;
    if (np < 25) {
      // waiting-time method
      const lq = Math.log(1 - p);
      let x = 0;
      let sum = 0;
      for (;;) {
        sum += Math.floor(Math.log(1 - rng()) / lq) + 1;
        if (sum > n) return x;
        x++;
      }
    }
    // normal approximation for large n*p (only affects how many times an
    // already-reached expert is re-nominated, never whether they are reached)
    const u1 = Math.max(rng(), 1e-12);
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * rng());
    return Math.min(n, Math.max(0, Math.round(np + z * Math.sqrt(np * (1 - p)))));
  }

  /* ------------------------------------------------------------------ */
  /* Network families (parameterised as in Table 2 of the paper)         */
  /* ------------------------------------------------------------------ */

  function buildGraph(n, I, J) {
    const deg = new Int32Array(n);
    for (let e = 0; e < I.length; e++) {
      deg[I[e]]++;
      deg[J[e]]++;
    }
    const adj = Array.from({ length: n }, (_, v) => new Int32Array(deg[v]));
    const fill = new Int32Array(n);
    for (let e = 0; e < I.length; e++) {
      adj[I[e]][fill[I[e]]++] = J[e];
      adj[J[e]][fill[J[e]]++] = I[e];
    }
    return { n, m: I.length, adj, deg };
  }

  // Erdős–Rényi G(N, M): M distinct edges drawn uniformly (igraph "gnm").
  function erdosRenyi(n, m, rng) {
    const maxM = (n * (n - 1)) / 2;
    m = Math.min(Math.round(m), maxM);
    const seen = new Set();
    const I = [];
    const J = [];
    while (I.length < m) {
      const i = randInt(rng, n);
      const j = randInt(rng, n);
      if (i === j) continue;
      const key = i < j ? i * n + j : j * n + i;
      if (seen.has(key)) continue;
      seen.add(key);
      I.push(i);
      J.push(j);
    }
    return buildGraph(n, I, J);
  }

  // Static model with power-law degree distribution P(k) ~ k^-gamma (Goh, Kahng
  // & Kim 2001), as igraph::sample_fitness_pl(): node i has fitness i^(-alpha),
  // alpha = 1/(gamma-1); edge endpoints are drawn in proportion to fitness,
  // rejecting loops and multiple edges. The optional finite-size correction of
  // Cho et al. (2009) shifts the ranks by i0.
  function powerLaw(n, m, gamma, rng, finiteSizeCorrection) {
    const alpha = 1 / (gamma - 1);
    let i0 = 0;
    if (finiteSizeCorrection && alpha > 0.5) {
      i0 = Math.pow(n, 1 - 1 / (2 * alpha)) *
        Math.pow(10 * Math.SQRT2 * (1 - alpha), 1 / alpha) - 1;
      i0 = Math.max(0, i0);
    }
    const cum = new Float64Array(n);
    let total = 0;
    for (let i = 0; i < n; i++) {
      total += Math.pow(i + 1 + i0, -alpha);
      cum[i] = total;
    }
    const pick = () => {
      const u = rng() * total;
      let lo = 0;
      let hi = n - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (cum[mid] < u) lo = mid + 1;
        else hi = mid;
      }
      return lo;
    };
    const maxM = (n * (n - 1)) / 2;
    m = Math.min(Math.round(m), maxM);
    const seen = new Set();
    const I = [];
    const J = [];
    let guard = 0;
    while (I.length < m && guard++ < m * 2000) {
      const i = pick();
      const j = pick();
      if (i === j) continue;
      const key = i < j ? i * n + j : j * n + i;
      if (seen.has(key)) continue;
      seen.add(key);
      I.push(i);
      J.push(j);
    }
    return buildGraph(n, I, J);
  }

  // Fenwick tree for weighted sampling (preferential attachment).
  function fenwick(n) {
    const t = new Float64Array(n + 1);
    let total = 0;
    return {
      add(i, v) {
        total += v;
        for (let x = i + 1; x <= n; x += x & -x) t[x] += v;
      },
      total: () => total,
      find(u) {
        let pos = 0;
        let step = 1;
        while (step * 2 <= n) step *= 2;
        for (; step > 0; step >>= 1) {
          const nx = pos + step;
          if (nx <= n && t[nx] <= u) {
            pos = nx;
            u -= t[nx];
          }
        }
        return Math.min(pos, n - 1);
      },
    };
  }

  // Barabási–Albert preferential attachment, as igraph::barabasi.game(n, m,
  // power = 1, zero.appeal = 1, directed = FALSE): each new node attaches to
  // min(m, existing) distinct nodes with probability proportional to degree + 1.
  function barabasiAlbert(n, m, rng) {
    m = Math.max(1, Math.round(m));
    const deg = new Float64Array(n);
    const tree = fenwick(n);
    const I = [];
    const J = [];
    tree.add(0, 1);
    for (let t = 1; t < n; t++) {
      const k = Math.min(m, t);
      const chosen = [];
      for (let c = 0; c < k; c++) {
        const j = tree.find(rng() * tree.total());
        chosen.push(j);
        tree.add(j, -(deg[j] + 1));
      }
      for (const j of chosen) tree.add(j, deg[j] + 1);
      for (const j of chosen) {
        I.push(t);
        J.push(j);
        deg[j] += 1;
        tree.add(j, 1);
      }
      deg[t] = k;
      tree.add(t, k + 1);
    }
    return buildGraph(n, I, J);
  }

  // Watts–Strogatz variant used by igraph::sample_smallworld(dim = 1, size = n,
  // nei, p): ring lattice with `nei` neighbours on each side (mean degree
  // 2*nei), then BOTH endpoints of every edge are rewired, each with
  // probability p, to uniformly chosen nodes, avoiding loops and multiple edges.
  function wattsStrogatz(n, nei, p, rng) {
    nei = Math.max(1, Math.min(Math.round(nei), Math.floor((n - 1) / 2)));
    const nb = Array.from({ length: n }, () => new Set());
    const E = [];
    for (let i = 0; i < n; i++) {
      for (let k = 1; k <= nei; k++) {
        const j = (i + k) % n;
        nb[i].add(j);
        nb[j].add(i);
        E.push([i, j]);
      }
    }
    for (const e of E) {
      for (let end = 0; end < 2; end++) {
        if (rng() >= p) continue;
        const keep = e[1 - end];
        const old = e[end];
        if (nb[keep].size >= n - 1) continue;
        let nw;
        do nw = randInt(rng, n);
        while (nw === keep || nb[keep].has(nw));
        nb[keep].delete(old);
        nb[old].delete(keep);
        nb[keep].add(nw);
        nb[nw].add(keep);
        e[end] = nw;
      }
    }
    return buildGraph(n, E.map((e) => e[0]), E.map((e) => e[1]));
  }

  // Table 2 mapping: mean degree k gives M = N*k/2 edges (ER, power law),
  // m = k/2 edges per new node (scale-free), nei = k/2 neighbours per side
  // (small-world, beta = 0.2). Power-law exponent gamma = 2.5.
  function makeNetwork(family, n, meanDegree, rng, opts = {}) {
    const gamma = opts.gamma ?? 2.5;
    const beta = opts.beta ?? 0.2;
    const corr = opts.finiteSizeCorrection ?? true;
    switch (family) {
      case "erdos-renyi":
        return erdosRenyi(n, (n * meanDegree) / 2, rng);
      case "power-law":
        return powerLaw(n, (n * meanDegree) / 2, gamma, rng, corr);
      case "scale-free":
        return barabasiAlbert(n, meanDegree / 2, rng);
      case "small-world":
        return wattsStrogatz(n, meanDegree / 2, beta, rng);
      default:
        throw new Error("Unknown network family: " + family);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Seed selection (Section 2.4)                                        */
  /* ------------------------------------------------------------------ */

  function bfsDistances(g, src) {
    const dist = new Int32Array(g.n).fill(-1);
    const q = new Int32Array(g.n);
    let h = 0;
    let t = 0;
    dist[src] = 0;
    q[t++] = src;
    while (h < t) {
      const v = q[h++];
      for (const w of g.adj[v]) {
        if (dist[w] < 0) {
          dist[w] = dist[v] + 1;
          q[t++] = w;
        }
      }
    }
    return dist;
  }

  function largestComponent(g) {
    const comp = new Int32Array(g.n).fill(-1);
    let best = -1;
    let bestSize = 0;
    for (let s = 0, k = 0; s < g.n; s++) {
      if (comp[s] >= 0) continue;
      const stack = [s];
      comp[s] = k;
      let size = 0;
      while (stack.length) {
        const v = stack.pop();
        size++;
        for (const w of g.adj[v]) {
          if (comp[w] < 0) {
            comp[w] = k;
            stack.push(w);
          }
        }
      }
      if (size > bestSize) {
        bestSize = size;
        best = k;
      }
      k++;
    }
    const nodes = [];
    for (let v = 0; v < g.n; v++) if (comp[v] === best) nodes.push(v);
    return { nodes, size: bestSize };
  }

  function chooseSeeds(g, s, rule, rng) {
    const n = g.n;
    s = Math.max(1, Math.min(Math.round(s), n));
    if (rule === "degree") {
      const order = Array.from({ length: n }, (_, i) => i);
      const tie = Float64Array.from({ length: n }, () => rng());
      order.sort((a, b) => g.deg[b] - g.deg[a] || tie[a] - tie[b]);
      return order.slice(0, s);
    }
    if (rule === "distance") {
      // Greedy max-min distance within the largest connected component, from
      // a random first seed. Approximates the paper's distance-maximised rule
      // (whose code is not published): it reproduces Table 7 for Erdős–Rényi
      // and small-world networks but not exactly for the heavy-tailed ones.
      const comp = largestComponent(g);
      const pool = comp.nodes;
      s = Math.min(s, pool.length);
      const seeds = [pool[randInt(rng, pool.length)]];
      const minDist = new Float64Array(n).fill(Infinity);
      const update = (src) => {
        const d = bfsDistances(g, src);
        for (const v of pool) if (d[v] < minDist[v]) minDist[v] = d[v];
      };
      update(seeds[0]);
      while (seeds.length < s) {
        let best = -1;
        let bestD = -1;
        let ties = 0;
        for (const v of pool) {
          const dv = minDist[v];
          if (dv === 0) continue;
          if (dv > bestD) {
            bestD = dv;
            best = v;
            ties = 1;
          } else if (dv === bestD && rng() < 1 / ++ties) {
            best = v;
          }
        }
        if (best < 0) break;
        seeds.push(best);
        update(best);
      }
      return seeds;
    }
    if (rule === "distance-min") {
      // Most concentrated seeds: grow a connected cluster from a random first
      // seed, each time adding a random node at the smallest distance from the
      // seeds already chosen (the "start from one's own circle" case).
      const pool = largestComponent(g).nodes;
      s = Math.min(s, pool.length);
      const seeds = [pool[randInt(rng, pool.length)]];
      const dist = new Int32Array(n);
      const q = new Int32Array(n);
      while (seeds.length < s) {
        dist.fill(-1);
        let h = 0;
        let t = 0;
        for (const x of seeds) {
          dist[x] = 0;
          q[t++] = x;
        }
        let bestD = Infinity;
        let best = -1;
        let ties = 0;
        while (h < t) {
          const v = q[h++];
          if (dist[v] > bestD) break;
          if (dist[v] > 0) {
            if (dist[v] < bestD) {
              bestD = dist[v];
              best = v;
              ties = 1;
            } else if (rng() < 1 / ++ties) {
              best = v;
            }
          }
          for (const w of g.adj[v]) {
            if (dist[w] < 0) {
              dist[w] = dist[v] + 1;
              q[t++] = w;
            }
          }
        }
        if (best < 0) break;
        seeds.push(best);
      }
      return seeds;
    }
    // random: partial Fisher–Yates
    const idx = Int32Array.from({ length: n }, (_, i) => i);
    for (let i = 0; i < s; i++) {
      const j = i + randInt(rng, n - i);
      const tmp = idx[i];
      idx[i] = idx[j];
      idx[j] = tmp;
    }
    return Array.from(idx.subarray(0, s));
  }

  /* ------------------------------------------------------------------ */
  /* Recruitment (Section 2.2; the routine in the repository's R code)   */
  /* ------------------------------------------------------------------ */
  //
  // Each recruiter v nominates its k_v neighbours; m_v = round(k_v * delta) of
  // them are recruited, drawn uniformly without replacement. Every recruitment
  // event of wave t recruits at wave t+1 — including repeat nominations of
  // experts already in the sample — which is how the published R routine
  // (my_snowball_fun) proceeds. Coverage is the cumulative unique sample / N.

  function runSnowball(g, seeds, waves, delta, rng, opts = {}) {
    const n = g.n;
    const inSample = new Uint8Array(n);
    let covered = 0;
    const order = opts.trackOrder ? [] : null;
    let recruiters = new Map();
    for (const s of seeds) {
      if (!inSample[s]) {
        inSample[s] = 1;
        covered++;
        if (order) order.push(s);
      }
      recruiters.set(s, (recruiters.get(s) || 0) + 1);
    }
    const res = {
      sample: null,
      seedCoverage: covered / n,
      coverage: [],
      nominations: [],
      events: [],
      newRecruits: [],
      order,
    };
    let scratch = new Int32Array(64);
    const stopAt = opts.stopWhenOrderReaches || Infinity;
    for (let w = 1; w <= waves; w++) {
      const next = new Map();
      let events = 0;
      let fresh = 0;
      let noms = 0;
      const add = (j, x) => {
        next.set(j, (next.get(j) || 0) + x);
        events += x;
        if (!inSample[j]) {
          inSample[j] = 1;
          covered++;
          fresh++;
          if (order) order.push(j);
        }
      };
      for (const [v, c] of recruiters) {
        const k = g.deg[v];
        if (!k) continue;
        noms += c * k;
        const mv = Math.min(k, roundHalfEven(k * delta));
        if (!mv) continue;
        const nb = g.adj[v];
        if (mv === k) {
          for (let i = 0; i < k; i++) add(nb[i], c);
        } else if (c * mv <= 240) {
          if (scratch.length < k) scratch = new Int32Array(k * 2);
          for (let copy = 0; copy < c; copy++) {
            for (let i = 0; i < k; i++) scratch[i] = nb[i];
            for (let i = 0; i < mv; i++) {
              const j = i + randInt(rng, k - i);
              const tmp = scratch[i];
              scratch[i] = scratch[j];
              scratch[j] = tmp;
              add(scratch[i], 1);
            }
          }
        } else {
          // c copies each recruit mv of k neighbours: each neighbour is picked
          // Binomial(c, mv/k) times (exact marginal distribution).
          const p = mv / k;
          for (let i = 0; i < k; i++) {
            const x = binomial(c, p, rng);
            if (x) add(nb[i], x);
          }
        }
      }
      res.coverage.push(covered / n);
      res.nominations.push(noms);
      res.events.push(events);
      res.newRecruits.push(fresh);
      recruiters = next;
      if (order && order.length >= stopAt) break;
      if (!next.size) {
        // process died out: carry coverage forward
        for (let r = w + 1; r <= waves; r++) {
          res.coverage.push(covered / n);
          res.nominations.push(0);
          res.events.push(0);
          res.newRecruits.push(0);
        }
        break;
      }
    }
    if (opts.returnSample) res.sample = inSample;
    return res;
  }

  // Coverage by wave averaged over `networks` simulated networks with `runs`
  // recruitment runs on each. Standard errors are computed across networks
  // from the per-network mean, as in the paper.
  // Incremental form: step() simulates one network (with all its runs), so a
  // user interface can stay responsive and show progress.
  function createCoverageSimulation(p) {
    const N = Math.round(p.N);
    const waves = Math.round(p.waves);
    const networks = Math.max(1, Math.round(p.networks ?? 10));
    const runs = Math.max(1, Math.round(p.runs ?? 3));
    const rng = makeRng(p.seed ?? 1);
    const perNet = [];
    const evAcc = new Float64Array(waves);
    const newAcc = new Float64Array(waves);
    const nomAcc = new Float64Array(waves);
    let seedCovAcc = 0;
    let degAcc = 0;
    let done = 0;
    let runInNet = 0;
    let g = null;
    let acc = null;
    return {
      total: networks * runs,
      get done() {
        return done;
      },
      // One run per call; a new network is generated before each network's
      // first run. Returns true while work remains.
      step() {
        if (done >= networks) return false;
        if (runInNet === 0) {
          g = makeNetwork(p.family, N, p.meanDegree, rng, p);
          degAcc += (2 * g.m) / g.n;
          acc = new Float64Array(waves);
        }
        const seeds = chooseSeeds(g, p.seeds, p.seedRule || "random", rng);
        const out = runSnowball(g, seeds, waves, p.delta, rng);
        seedCovAcc += out.seedCoverage;
        for (let w = 0; w < waves; w++) {
          acc[w] += out.coverage[w];
          evAcc[w] += out.events[w];
          newAcc[w] += out.newRecruits[w];
          nomAcc[w] += out.nominations[w];
        }
        runInNet++;
        if (runInNet === runs) {
          perNet.push(Array.from(acc, (x) => x / runs));
          done++;
          runInNet = 0;
        }
        return done < networks;
      },
      result() {
        const total = Math.max(1, done * runs);  // completed networks only
        const coverage = [];
        const se = [];
        for (let w = 0; w < waves; w++) {
          const col = perNet.map((r) => r[w]);
          coverage.push(mean(col));
          se.push(done > 1 ? sd(col) / Math.sqrt(done) : NaN);
        }
        return {
          family: p.family,
          N,
          waves,
          coverage,
          se,
          seedCoverage: seedCovAcc / total,
          events: Array.from(evAcc, (x) => x / total),
          newRecruits: Array.from(newAcc, (x) => x / total),
          nominations: Array.from(nomAcc, (x) => x / total),
          realisedMeanDegree: degAcc / Math.max(1, done),
          networks: done,
          runs,
        };
      },
    };
  }

  function simulateCoverage(p) {
    const sim = createCoverageSimulation(p);
    while (sim.step());
    return sim.result();
  }

  /* ------------------------------------------------------------------ */
  /* Seed-selection strategies compared on the same networks (Sec. 3.5)  */
  /* ------------------------------------------------------------------ */

  const STRATEGIES = ["random", "degree", "distance", "distance-min"];
  const STRATEGY_LABELS = {
    random: "Random",
    degree: "Degree-maximal (most connected)",
    distance: "Distance-maximised (most dispersed)",
    "distance-min": "Distance-minimised (most concentrated)",
  };

  function normal(rng) {
    const u = Math.max(rng(), 1e-12);
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
  }

  // Expertise ~ N(0,1). With rho = 0 it is independent of network position, as
  // in the paper; rho != 0 correlates it with standardised log(1 + degree), the
  // case the paper names as the natural next study.
  function assignExpertise(g, rho, rng) {
    const x = Float64Array.from(g.deg, (d) => Math.log(1 + d));
    const mx = mean(x);
    let v = 0;
    for (const xi of x) v += (xi - mx) * (xi - mx);
    const s = Math.sqrt(v / x.length) || 1;
    const r = Math.max(-0.99, Math.min(0.99, rho || 0));
    const c = Math.sqrt(1 - r * r);
    return Float64Array.from(x, (xi) => r * ((xi - mx) / s) + c * normal(rng));
  }

  function meanSeedDistance(g, seeds) {
    if (seeds.length < 2) return NaN;
    let sum = 0;
    let cnt = 0;
    for (let i = 0; i < seeds.length; i++) {
      const d = bfsDistances(g, seeds[i]);
      for (let j = i + 1; j < seeds.length; j++) {
        if (d[seeds[j]] >= 0) {
          sum += d[seeds[j]];
          cnt++;
        }
      }
    }
    return cnt ? sum / cnt : NaN;
  }

  // Paired comparison: each simulated network is used for every strategy.
  // Reported at the final wave: coverage, KS distance between the expertise of
  // the recruited and of the whole population, the same distance for a random
  // subset of equal size (so "excess D" separates distortion from sample size),
  // degree bias, reach into the low-degree periphery and seed dispersion.
  function createSeedComparison(p) {
    const N = Math.round(p.N);
    const waves = Math.round(p.waves);
    const networks = Math.max(1, Math.round(p.networks ?? 10));
    const runs = Math.max(1, Math.round(p.runs ?? 5));
    const strategies = p.strategies || STRATEGIES;
    const rng = makeRng(p.seed ?? 1);
    const METRICS = ["ks", "ksRandom", "excessKs", "expertiseShift", "degreeRatio", "periphery", "seedDistance", "seedDegreeRatio", "finalCoverage"];
    const perNet = {};
    for (const s of strategies) perNet[s] = { coverage: [], ...Object.fromEntries(METRICS.map((k) => [k, []])) };
    let g = null;
    let net = null;
    let acc = null;
    let netDone = 0;
    let si = 0;
    let ri = 0;
    let degSum = 0;

    function startNetwork() {
      g = makeNetwork(p.family, N, p.meanDegree, rng, p);
      degSum += (2 * g.m) / g.n;
      const expertise = assignExpertise(g, p.rho || 0, rng);
      const popSorted = Float64Array.from(expertise).sort();
      const degSorted = Int32Array.from(g.deg).sort();
      const q1 = degSorted[Math.floor(0.25 * (N - 1))];
      const periphery = [];
      for (let v = 0; v < N; v++) if (g.deg[v] <= q1) periphery.push(v);
      net = { expertise, popSorted, periphery, meanDeg: (2 * g.m) / g.n, pool: Float64Array.from(expertise), popMean: mean(expertise) };
      acc = {};
      for (const s of strategies) acc[s] = { coverage: new Float64Array(waves), ...Object.fromEntries(METRICS.map((k) => [k, { sum: 0, n: 0 }])) };
    }
    const addM = (a, k, v) => {
      if (Number.isFinite(v)) {
        a[k].sum += v;
        a[k].n++;
      }
    };

    return {
      total: networks * strategies.length * runs,
      step() {
        if (netDone >= networks) return false;
        if (si === 0 && ri === 0) startNetwork();
        const strat = strategies[si];
        const a = acc[strat];
        const seeds = chooseSeeds(g, p.seeds, strat, rng);
        const out = runSnowball(g, seeds, waves, p.delta, rng, { returnSample: true });
        for (let w = 0; w < waves; w++) a.coverage[w] += out.coverage[w];
        // metrics on the final recruited set
        const smp = [];
        let degR = 0;
        let perR = 0;
        for (let v = 0; v < N; v++) {
          if (out.sample[v]) {
            smp.push(net.expertise[v]);
            degR += g.deg[v];
          }
        }
        for (const v of net.periphery) if (out.sample[v]) perR++;
        const n = smp.length;
        const ks = ksDistanceSorted(Float64Array.from(smp).sort(), net.popSorted);
        // random subset of the same size
        const pool = net.pool;
        for (let i = 0; i < n; i++) {
          const j = i + randInt(rng, N - i);
          const t = pool[i];
          pool[i] = pool[j];
          pool[j] = t;
        }
        const ksR = ksDistanceSorted(Float64Array.from(pool.subarray(0, n)).sort(), net.popSorted);
        addM(a, "ks", ks);
        addM(a, "ksRandom", ksR);
        addM(a, "excessKs", ks - ksR);
        addM(a, "expertiseShift", n ? smp.reduce((x, y) => x + y, 0) / n - net.popMean : NaN);
        addM(a, "degreeRatio", n ? degR / n / net.meanDeg : NaN);
        addM(a, "periphery", net.periphery.length ? perR / net.periphery.length : NaN);
        addM(a, "seedDistance", meanSeedDistance(g, seeds));
        addM(a, "seedDegreeRatio", seeds.reduce((s, v) => s + g.deg[v], 0) / seeds.length / net.meanDeg);
        addM(a, "finalCoverage", out.coverage[waves - 1]);
        // advance
        ri++;
        if (ri === runs) {
          ri = 0;
          si++;
          if (si === strategies.length) {
            si = 0;
            for (const s of strategies) {
              perNet[s].coverage.push(Array.from(acc[s].coverage, (x) => x / runs));
              for (const k of METRICS) perNet[s][k].push(acc[s][k].n ? acc[s][k].sum / acc[s][k].n : NaN);
            }
            netDone++;
          }
        }
        return netDone < networks;
      },
      result() {
        const summ = (arr) => {
          const f = arr.filter(Number.isFinite);
          return { mean: f.length ? mean(f) : NaN, se: f.length > 1 ? sd(f) / Math.sqrt(f.length) : NaN };
        };
        const res = { family: p.family, N, waves, networks: netDone, runs, realisedMeanDegree: degSum / Math.max(1, netDone), strategies: {} };
        for (const s of strategies) {
          const cov = [];
          const se = [];
          for (let w = 0; w < waves; w++) {
            const col = perNet[s].coverage.map((r) => r[w]);
            cov.push(col.length ? mean(col) : NaN);
            se.push(col.length > 1 ? sd(col) / Math.sqrt(col.length) : NaN);
          }
          res.strategies[s] = { coverage: cov, coverageSE: se };
          for (const k of METRICS) res.strategies[s][k] = summ(perNet[s][k]);
        }
        return res;
      },
    };
  }

  function compareSeedStrategies(p) {
    const sim = createSeedComparison(p);
    while (sim.step());
    return sim.result();
  }

  /* ------------------------------------------------------------------ */
  /* Interim architecture and size: simulation-based (ABC) estimates     */
  /* ------------------------------------------------------------------ */
  //
  // The interim nomination data are summarised by a few statistics. The same
  // fieldwork (seeds, seed rule, recruitment rate, number of respondents) is
  // simulated on many networks of each family, with population size N and
  // mean degree k drawn from wide priors. The simulations whose statistics are
  // closest to the observed ones give approximate posterior probabilities of
  // each family and posterior distributions of N and k (rejection ABC with
  // Epanechnikov weights). Because the simulated data go through the same
  // referral process, the snowball bias of interim estimates is accounted for.

  const INTERIM_STATS = ["meanNoms", "cvOut", "cvIn", "maxOverMean", "transitivity", "repeatShare", "withinShare", "lowShare", "logV5", "logDistinct"];
  const INTERIM_STAT_LABELS = {
    meanNoms: "Mean nominations per respondent",
    cvOut: "Dispersion of nominations per respondent (CV)",
    cvIn: "Dispersion of times named (CV)",
    maxOverMean: "Most-named ÷ mean times named",
    transitivity: "Transitivity (closed triads)",
    repeatShare: "Repeat-nomination share",
    withinShare: "Share of nominations naming respondents",
    lowShare: "Respondents naming < half the mean",
    logV5: "log Frank–Snijders v5 (all respondents)",
    logDistinct: "log people observed",
  };

  function interimStats(nominations) {
    const base = nominationStats(nominations);
    const outs = [];
    for (const l of nominations.values()) outs.push(l.length);
    const mo = mean(outs);
    const sdo = Math.sqrt(outs.reduce((a, x) => a + (x - mo) * (x - mo), 0) / Math.max(1, outs.length));
    const R = new Set(nominations.keys());
    let within = 0;
    let total = 0;
    const named = new Set();
    const namedResp = new Set();
    for (const l of nominations.values()) {
      for (const j of l) {
        total++;
        named.add(j);
        if (R.has(j)) {
          within++;
          namedResp.add(j);
        }
      }
    }
    const n = R.size;
    let mOut = 0;
    for (const j of named) if (!R.has(j)) mOut++;
    const v5 = n + ((n - 1) * mOut) / Math.max(namedResp.size, 1);
    return {
      meanNoms: mo,
      cvOut: mo ? sdo / mo : 0,
      cvIn: base.inDegreeCV,
      maxOverMean: base.maxOverMean,
      transitivity: base.transitivity,
      repeatShare: base.repeatShare,
      withinShare: total ? within / total : 0,
      lowShare: n ? outs.filter((x) => x < 0.5 * mo).length / n : 0,
      logV5: Math.log(Math.max(1, v5)),
      logDistinct: Math.log(Math.max(1, n + mOut)),
      respondents: n,
      distinctPeople: n + mOut,
      v5All: v5,
    };
  }

  // One simulated interim dataset: seeds chosen by `seedRule`, recruitment as
  // in the paper, the first `respondents` recruits each naming all contacts.
  function simulateInterim(p, rng) {
    const g = makeNetwork(p.family, p.N, p.k, rng, p);
    const S = chooseSeeds(g, p.seeds, p.seedRule || "random", rng);
    const run = runSnowball(g, S, 25, p.delta, rng, { trackOrder: true, stopWhenOrderReaches: p.respondents });
    const resp = run.order.slice(0, p.respondents);
    const noms = new Map();
    for (const v of resp) noms.set(v, g.adj[v]);
    return interimStats(noms);
  }

  function weightedQuantiles(pairs, qs) {
    const s = pairs.filter((x) => Number.isFinite(x[0]) && x[1] > 0).sort((a, b) => a[0] - b[0]);
    const W = s.reduce((a, x) => a + x[1], 0);
    return qs.map((q) => {
      if (!s.length) return NaN;
      let c = 0;
      for (const [v, w] of s) {
        c += w / W;
        if (c >= q - 1e-12) return v;
      }
      return s[s.length - 1][0];
    });
  }

  // Default priors from the observed data.
  function architecturePriors(obs, opts = {}) {
    const even = (x) => Math.max(2, 2 * Math.round(x / 2));
    const kLo = even(0.3 * obs.meanNoms);
    const kHi = Math.max(kLo, Math.min(20, even(1.3 * obs.meanNoms)));
    const kGrid = [];
    for (let k = kLo; k <= kHi; k += 2) kGrid.push(k);
    const Nmin = obs.distinctPeople + 1;
    const Nmax = Math.max(Nmin + 10, Math.round(opts.Nmax || Math.min(4000, 10 * obs.distinctPeople)));
    return { kGrid, Nmin, Nmax };
  }

  function createArchitectureABC(p) {
    const rng = makeRng(p.seed ?? 1);
    const sims = Math.max(100, Math.round(p.sims ?? 2000));
    const refs = [];
    let attempts = 0;
    let diedOut = 0;
    const logLo = Math.log(p.Nmin);
    const logHi = Math.log(p.Nmax);
    return {
      total: sims,
      get done() {
        return refs.length;
      },
      step() {
        for (let b = 0; b < 10 && refs.length < sims && attempts < sims * 6; b++) {
          attempts++;
          const family = FAMILIES[attempts % 4];
          const N = Math.round(Math.exp(logLo + rng() * (logHi - logLo)));
          const k = p.kGrid[Math.floor(rng() * p.kGrid.length)];
          if (k > N - 2 || p.seeds >= N) continue;
          const st = simulateInterim({ family, N, k, delta: p.delta, seeds: p.seeds, seedRule: p.seedRule, respondents: p.respondents }, rng);
          if (st.respondents < p.respondents) {
            diedOut++;
            continue;
          }
          refs.push({ family, N, k, st });
        }
        return refs.length < sims && attempts < sims * 6;
      },
      result() {
        const S = INTERIM_STATS;
        const scale = S.map((s) => {
          const v = refs.map((r) => r.st[s]).filter(Number.isFinite);
          return sd(v) || 1;
        });
        const dist = (a, b) => {
          let acc = 0;
          for (let i = 0; i < S.length; i++) {
            const x = a[S[i]];
            const y = b[S[i]];
            if (Number.isFinite(x) && Number.isFinite(y)) acc += ((x - y) / scale[i]) * ((x - y) / scale[i]);
          }
          return Math.sqrt(acc);
        };
        const K = Math.max(40, Math.round(0.03 * refs.length));
        const nearest = (obs, exclude) => {
          const d = [];
          for (let i = 0; i < refs.length; i++) if (i !== exclude) d.push({ i, d: dist(obs, refs[i].st) });
          d.sort((a, b) => a.d - b.d);
          const acc = d.slice(0, K);
          const dmax = acc.length ? acc[acc.length - 1].d * 1.0001 || 1 : 1;
          return acc.map((x) => ({ ref: refs[x.i], i: x.i, d: x.d, w: Math.max(1e-9, 1 - (x.d / dmax) * (x.d / dmax)) }));
        };
        const posterior = (acc) => {
          const P = Object.fromEntries(FAMILIES.map((f) => [f, 0]));
          let W = 0;
          for (const a of acc) {
            P[a.ref.family] += a.w;
            W += a.w;
          }
          for (const f of FAMILIES) P[f] = W ? P[f] / W : 0;
          return P;
        };
        if (refs.length < 50) return { ok: false, reason: "too few simulations reached the observed number of respondents", diedOut, attempts, refs: refs.length };
        const acc = nearest(p.observed, -1);
        const P = posterior(acc);
        const [Nlo, Nmed, Nhi] = weightedQuantiles(acc.map((a) => [a.ref.N, a.w]), [0.1, 0.5, 0.9]);
        const [klo, kmed, khi] = weightedQuantiles(acc.map((a) => [a.ref.k, a.w]), [0.1, 0.5, 0.9]);
        const byFamily = {};
        for (const f of FAMILIES) {
          const af = acc.filter((a) => a.ref.family === f);
          const q = weightedQuantiles(af.map((a) => [a.ref.N, a.w]), [0.1, 0.5, 0.9]);
          const qk = weightedQuantiles(af.map((a) => [a.ref.k, a.w]), [0.5]);
          // the 25 simulations of this family closest to the data: how close can it get?
          const closest = refs
            .map((r, i) => ({ r, d: r.family === f ? dist(p.observed, r.st) : Infinity }))
            .filter((x) => Number.isFinite(x.d))
            .sort((a, b) => a.d - b.d)
            .slice(0, 25);
          const med = {};
          for (const s of S) med[s] = quantile(closest.map((x) => x.r.st[s]), 0.5);
          byFamily[f] = { probability: P[f], accepted: af.length, N: { lo: q[0], med: q[1], hi: q[2] }, k: qk[0], closestDistance: closest.length ? closest[0].d : NaN, statMedians: med };
        }
        // reliability: classify simulated datasets whose truth is known
        const R = Math.min(200, refs.length);
        const confusion = Object.fromEntries(FAMILIES.map((f) => [f, Object.fromEntries(FAMILIES.map((g) => [g, 0]))]));
        let correct = 0;
        let pTrue = 0;
        const stepR = refs.length / R;
        for (let j = 0; j < R; j++) {
          const i = Math.floor(j * stepR);
          const Pj = posterior(nearest(refs[i].st, i));
          const top = FAMILIES.reduce((a, b) => (Pj[a] >= Pj[b] ? a : b));
          confusion[refs[i].family][top]++;
          if (top === refs[i].family) correct++;
          pTrue += Pj[refs[i].family];
        }
        return {
          ok: true,
          probabilities: P,
          top: FAMILIES.reduce((a, b) => (P[a] >= P[b] ? a : b)),
          N: { lo: Nlo, med: Nmed, hi: Nhi },
          k: { lo: klo, med: kmed, hi: khi },
          byFamily,
          accepted: acc.map((a) => ({ family: a.ref.family, N: a.ref.N, k: a.ref.k, w: a.w })),
          reliability: { accuracy: correct / R, meanPTrue: pTrue / R, confusion, tested: R },
          atUpperBound: Nhi >= 0.85 * p.Nmax,
          priors: { Nmin: p.Nmin, Nmax: p.Nmax, kGrid: p.kGrid },
          sims: refs.length,
          diedOut,
          attempts,
        };
      },
    };
  }

  // Posterior-predictive wave plan: coverage curves simulated from the
  // accepted (family, N, k) combinations, from the seeds onwards.
  function createWavePlan(p) {
    const rng = makeRng(p.seed ?? 3);
    const sets = [...p.accepted].sort((a, b) => b.w - a.w).slice(0, p.maxSets || 60);
    const waves = Math.round(p.waves);
    const runs = Math.max(1, Math.round(p.runs ?? 3));
    const curves = [];
    let idx = 0;
    return {
      total: sets.length,
      step() {
        if (idx >= sets.length) return false;
        const s = sets[idx++];
        const g = makeNetwork(s.family, s.N, s.k, rng, p);
        const acc = new Float64Array(waves);
        for (let r = 0; r < runs; r++) {
          const S = chooseSeeds(g, p.seeds, p.seedRule || "random", rng);
          const out = runSnowball(g, S, waves, p.delta, rng);
          for (let w = 0; w < waves; w++) acc[w] += out.coverage[w];
        }
        curves.push({ family: s.family, w: s.w, N: s.N, curve: Array.from(acc, (x) => x / runs) });
        return idx < sets.length;
      },
      result() {
        const W = curves.reduce((a, c) => a + c.w, 0) || 1;
        const target = p.target;
        const mean = [];
        const lo = [];
        const hi = [];
        const pReach = [];
        for (let w = 0; w < waves; w++) {
          mean.push(curves.reduce((a, c) => a + c.w * c.curve[w], 0) / W);
          const q = weightedQuantiles(curves.map((c) => [c.curve[w], c.w]), [0.1, 0.9]);
          lo.push(q[0]);
          hi.push(q[1]);
          pReach.push(curves.reduce((a, c) => a + (c.curve[w] >= target - 1e-12 ? c.w : 0), 0) / W);
        }
        const families = {};
        for (const f of FAMILIES) {
          const cf = curves.filter((c) => c.family === f);
          const Wf = cf.reduce((a, c) => a + c.w, 0);
          if (!cf.length || Wf <= 0) continue;
          const m = [];
          for (let w = 0; w < waves; w++) m.push(cf.reduce((a, c) => a + c.w * c.curve[w], 0) / Wf);
          families[f] = { coverage: m, weight: Wf / W };
        }
        const firstWith = (arr, thr) => {
          for (let w = 0; w < arr.length; w++) if (arr[w] >= thr - 1e-12) return w + 1;
          return null;
        };
        return {
          waves,
          mean,
          lo,
          hi,
          pReach,
          families,
          wavesForMean: firstWith(mean, target),
          wavesFor80: firstWith(pReach, 0.8),
          saturationWave: coverageSaturationWave(mean, p.saturation ?? 0.05),
          sets: curves.length,
        };
      },
    };
  }

  /* ------------------------------------------------------------------ */
  /* Stopping rules (Sections 2.6 and 3.3)                               */
  /* ------------------------------------------------------------------ */

  // Two different stopping criteria, both called "saturation" in the paper:
  //  - coverage saturation (Section 3.3), a RATE: the first wave after which
  //    every subsequent gain in cumulative coverage stays below `maxGain`
  //    (default 5 points). Further waves have stopped paying off. Needs at
  //    least one later wave to confirm; null if not reached.
  //  - threshold saturation (Section 2.6), a LEVEL: the first wave at which
  //    cumulative coverage reaches the coverage threshold (default 50%).
  // Either can come first, and either can occur without the other.
  function coverageSaturationWave(coverage, maxGain = 0.05) {
    const threshold = maxGain;
    const W = coverage.length;
    for (let w = 1; w < W; w++) {
      let ok = true;
      for (let t = w + 1; t <= W; t++) {
        if (coverage[t - 1] - coverage[t - 2] >= threshold) {
          ok = false;
          break;
        }
      }
      if (ok) return w;
    }
    return null;
  }

  function firstWaveReaching(values, target) {
    for (let w = 0; w < values.length; w++) if (values[w] >= target - 1e-12) return w + 1;
    return null;
  }

  function thresholdSaturationWave(coverage, threshold = 0.5) {
    return firstWaveReaching(coverage, threshold);
  }

  // Sample size for a proportion with finite population correction, exactly
  // as in Section 2.6 of the paper: no design effect. The result can never
  // exceed N. (An optional design-effect correction lives apart, in
  // design_effect.js, and is not used by the method.)
  function srsSampleSize({ N, z = 1.96, E = 0.1, p = 0.5 }) {
    const n0 = (z * z * p * (1 - p)) / (E * E);
    const nf = N > 0 ? n0 / (1 + (n0 - 1) / N) : n0;
    return {
      n0,
      nUncorrected: Math.ceil(n0 - 1e-9),
      n: Math.min(Math.max(1, Math.round(N)), Math.ceil(nf - 1e-9)),
    };
  }

  // The two conditions of Section 2.6, plus coverage saturation.
  function pseudoRepresentativeness({ coverage, N, target = 0.5, nRequired }) {
    const recruited = coverage * N;
    return {
      coverageMet: coverage >= target - 1e-12,
      benchmarkMet: recruited >= nRequired - 1e-9,
      recruited,
      met: coverage >= target - 1e-12 && recruited >= nRequired - 1e-9,
    };
  }

  /* ------------------------------------------------------------------ */
  /* Kolmogorov–Smirnov distance and reference distributions             */
  /* ------------------------------------------------------------------ */

  function ksDistance(a, b) {
    const x = [...a].sort((u, v) => u - v);
    const y = [...b].sort((u, v) => u - v);
    let i = 0;
    let j = 0;
    let d = 0;
    while (i < x.length && j < y.length) {
      const v = Math.min(x[i], y[j]);
      while (i < x.length && x[i] <= v) i++;
      while (j < y.length && y[j] <= v) j++;
      d = Math.max(d, Math.abs(i / x.length - j / y.length));
    }
    return d;
  }

  // Asymptotic two-sample p-value (independent samples only), full Kolmogorov
  // series with Stephens' small-sample adjustment.
  function ksPValueIndependent(d, n1, n2) {
    const ne = (n1 * n2) / (n1 + n2);
    const lambda = (Math.sqrt(ne) + 0.12 + 0.11 / Math.sqrt(ne)) * d;
    if (lambda < 0.2) return 1;
    let sum = 0;
    for (let j = 1; j <= 100; j++) {
      const term = 2 * (j % 2 ? 1 : -1) * Math.exp(-2 * j * j * lambda * lambda);
      sum += term;
      if (Math.abs(term) < 1e-12) break;
    }
    return Math.min(1, Math.max(0, sum));
  }

  // Remove the sample from the population (as multisets).
  function multisetRemainder(population, sample) {
    const counts = new Map();
    for (const v of population) counts.set(v, (counts.get(v) || 0) + 1);
    let isSubset = true;
    for (const v of sample) {
      const c = counts.get(v) || 0;
      if (c === 0) isSubset = false;
      else counts.set(v, c - 1);
    }
    const remainder = [];
    for (const [v, c] of counts) for (let i = 0; i < c; i++) remainder.push(v);
    return { remainder, isSubset };
  }

  // When the sample was drawn from the listed population, compare its KS
  // distance with the distances of random subsets of the same size drawn
  // without replacement from that population.
  function ksDistanceSorted(x, y) {
    let i = 0;
    let j = 0;
    let d = 0;
    while (i < x.length && j < y.length) {
      const v = x[i] < y[j] ? x[i] : y[j];
      while (i < x.length && x[i] <= v) i++;
      while (j < y.length && y[j] <= v) j++;
      const g = Math.abs(i / x.length - j / y.length);
      if (g > d) d = g;
    }
    return d;
  }

  function ksMonteCarlo(sample, population, draws, rng) {
    const n = sample.length;
    const N = population.length;
    const popSorted = Float64Array.from(population).sort();
    const dObs = ksDistanceSorted(Float64Array.from(sample).sort(), popSorted);
    const pool = Float64Array.from(population);
    const sub = new Float64Array(n);
    let atLeast = 0;
    const sims = [];
    for (let b = 0; b < draws; b++) {
      for (let i = 0; i < n; i++) {
        const j = i + randInt(rng, N - i);
        const t = pool[i];
        pool[i] = pool[j];
        pool[j] = t;
        sub[i] = pool[i];
      }
      sub.sort();
      const d = ksDistanceSorted(sub, popSorted);
      sims.push(d);
      if (d >= dObs - 1e-12) atLeast++;
    }
    return { d: dObs, p: (atLeast + 1) / (draws + 1), q95: quantile(sims, 0.95) };
  }

  /* ------------------------------------------------------------------ */
  /* Degree-weighted proportion and Beta-prior shrinkage                 */
  /* ------------------------------------------------------------------ */

  // Volz–Heckathorn (RDS-II) estimator: each respondent is weighted by the
  // inverse of their reported degree. Equivalent to using harmonic-mean degrees
  // per outcome group.
  function volzHeckathorn(records) {
    const valid = records.filter((r) => r.degree > 0 && (r.outcome === 0 || r.outcome === 1));
    const n = valid.length;
    let yes = 0;
    let wYes = 0;
    let wAll = 0;
    let invYes = 0;
    let invNo = 0;
    let nYes = 0;
    let nNo = 0;
    for (const r of valid) {
      const w = 1 / r.degree;
      wAll += w;
      if (r.outcome === 1) {
        yes++;
        wYes += w;
        invYes += w;
        nYes++;
      } else {
        invNo += w;
        nNo++;
      }
    }
    return {
      n,
      excluded: records.length - n,
      raw: n ? yes / n : NaN,
      vh: wAll ? wYes / wAll : NaN,
      harmonicDegreeYes: nYes ? nYes / invYes : NaN,
      harmonicDegreeNo: nNo ? nNo / invNo : NaN,
    };
  }

  // Regularised incomplete beta function (continued fraction, Numerical Recipes).
  function lnGamma(x) {
    const c = [76.18009172947146, -86.50532032941677, 24.01409824083091,
      -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    let y = x;
    const tmp = x + 5.5 - (x + 0.5) * Math.log(x + 5.5);
    let ser = 1.000000000190015;
    for (let j = 0; j < 6; j++) ser += c[j] / ++y;
    return -tmp + Math.log((2.5066282746310005 * ser) / x);
  }
  function betacf(a, b, x) {
    const MAXIT = 300;
    const EPS = 3e-14;
    const FPMIN = 1e-300;
    const qab = a + b;
    const qap = a + 1;
    const qam = a - 1;
    let c = 1;
    let d = 1 - (qab * x) / qap;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    d = 1 / d;
    let h = d;
    for (let m = 1; m <= MAXIT; m++) {
      const m2 = 2 * m;
      let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
      d = 1 + aa * d;
      if (Math.abs(d) < FPMIN) d = FPMIN;
      c = 1 + aa / c;
      if (Math.abs(c) < FPMIN) c = FPMIN;
      d = 1 / d;
      h *= d * c;
      aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
      d = 1 + aa * d;
      if (Math.abs(d) < FPMIN) d = FPMIN;
      c = 1 + aa / c;
      if (Math.abs(c) < FPMIN) c = FPMIN;
      d = 1 / d;
      const del = d * c;
      h *= del;
      if (Math.abs(del - 1) < EPS) break;
    }
    return h;
  }
  function betaCdf(x, a, b) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const bt = Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    if (x < (a + 1) / (a + b + 2)) return (bt * betacf(a, b, x)) / a;
    return 1 - (bt * betacf(b, a, 1 - x)) / b;
  }
  function betaQuantile(q, a, b) {
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 80; i++) {
      const mid = (lo + hi) / 2;
      if (betaCdf(mid, a, b) < q) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  }

  // Beta-prior shrinkage of a proportion. The estimate counts as n
  // observations; the prior as `priorStrength` pseudo-observations centred on
  // `priorMean`. Returns the posterior mean and an equal-tailed credible
  // interval. No design effect (see design_effect.js for the supplement).
  function betaShrinkage({ estimate, n, priorMean = 0.5, priorStrength = 0, level = 0.95 }) {
    const nEff = n;
    const a = Math.max(1e-6, priorMean * priorStrength + estimate * nEff);
    const b = Math.max(1e-6, (1 - priorMean) * priorStrength + (1 - estimate) * nEff);
    const tail = (1 - level) / 2;
    return {
      mean: a / (a + b),
      lower: betaQuantile(tail, a, b),
      upper: betaQuantile(1 - tail, a, b),
      nEff,
      a,
      b,
    };
  }

  /* ------------------------------------------------------------------ */
  /* Interim nomination data: parsing, statistics, homogeneous null      */
  /* ------------------------------------------------------------------ */

  // Accepts lines like "A: B, C", "A B C" (SNOWBALL.DAT format) or "A,B,C".
  // The first token is the respondent; the rest are the people they named.
  function parseNominations(text) {
    const out = new Map();
    const warnings = [];
    const lines = String(text || "").split(/\r?\n/);
    lines.forEach((raw, idx) => {
      const line = raw.replace(/#.*/, "").trim();
      if (!line) return;
      const parts = line.split(/[\s,;:\t]+/).filter(Boolean);
      const resp = parts[0];
      const named = [];
      const seen = new Set();
      for (const id of parts.slice(1)) {
        if (id === resp) {
          warnings.push(`Line ${idx + 1}: self-nomination by ${resp} ignored.`);
          continue;
        }
        if (seen.has(id)) continue;
        seen.add(id);
        named.push(id);
      }
      if (out.has(resp)) {
        warnings.push(`Line ${idx + 1}: respondent ${resp} appears twice; nominations merged.`);
        const prev = out.get(resp);
        for (const id of named) if (!prev.includes(id)) prev.push(id);
      } else {
        out.set(resp, named);
      }
    });
    return { nominations: out, warnings };
  }

  // Descriptive statistics of nomination data: mean nominations per respondent,
  // dispersion of how often people are named, and transitivity of the observed
  // (undirected) graph, 3 x triangles / connected triples.
  function nominationStats(nominations) {
    const inDeg = new Map();
    let total = 0;
    const nb = new Map();
    const link = (a, b) => {
      if (!nb.has(a)) nb.set(a, new Set());
      if (!nb.has(b)) nb.set(b, new Set());
      nb.get(a).add(b);
      nb.get(b).add(a);
    };
    for (const [r, list] of nominations) {
      if (!nb.has(r)) nb.set(r, new Set());
      for (const j of list) {
        inDeg.set(j, (inDeg.get(j) || 0) + 1);
        total++;
        link(r, j);
      }
    }
    const counts = [...inDeg.values()];
    const m = mean(counts);
    const s = counts.length > 1 ? Math.sqrt(counts.reduce((acc, x) => acc + (x - m) ** 2, 0) / counts.length) : 0;
    let triples = 0;
    let closed = 0;
    for (const [v, set] of nb) {
      const d = set.size;
      triples += (d * (d - 1)) / 2;
      const arr = [...set];
      for (let i = 0; i < arr.length; i++) {
        const si = nb.get(arr[i]);
        for (let j = i + 1; j < arr.length; j++) if (si.has(arr[j])) closed++;
      }
    }
    return {
      respondents: nominations.size,
      distinctNamed: inDeg.size,
      nominations: total,
      meanNominations: nominations.size ? total / nominations.size : NaN,
      repeatShare: total ? 1 - inDeg.size / total : NaN,
      inDegreeCV: m ? s / m : NaN,
      maxOverMean: m ? Math.max(...counts) / m : NaN,
      transitivity: triples ? closed / triples : 0,
    };
  }

  // Reference distribution of the same statistics when the network is
  // homogeneous (Erdős–Rényi with the estimated N and observed mean
  // nominations), respondents reached by the paper's recruitment routine and
  // each respondent naming all their contacts.
  function homogeneousNull({ N, meanDegree, respondents, seeds, delta, sims = 200, seed = 7 }) {
    const rng = makeRng(seed);
    const stats = { inDegreeCV: [], maxOverMean: [], transitivity: [], repeatShare: [] };
    N = Math.max(respondents + 1, Math.round(N));
    for (let s = 0; s < sims; s++) {
      const g = erdosRenyi(N, (N * meanDegree) / 2, rng);
      const sd0 = chooseSeeds(g, Math.min(seeds, respondents), "random", rng);
      const run = runSnowball(g, sd0, 12, delta, rng, { trackOrder: true, stopWhenOrderReaches: respondents });
      const resp = run.order.slice(0, respondents);
      const nom = new Map();
      for (const v of resp) nom.set(String(v), Array.from(g.adj[v], String));
      const st = nominationStats(nom);
      for (const k of Object.keys(stats)) stats[k].push(st[k]);
    }
    const q95 = {};
    const median = {};
    for (const k of Object.keys(stats)) {
      q95[k] = quantile(stats[k], 0.95);
      median[k] = quantile(stats[k], 0.5);
    }
    return { q95, median, sims };
  }

  return {
    VERSION,
    FAMILIES,
    FAMILY_LABELS,
    makeRng,
    roundHalfEven,
    mean,
    sd,
    quantile,
    binomial,
    erdosRenyi,
    powerLaw,
    barabasiAlbert,
    wattsStrogatz,
    makeNetwork,
    chooseSeeds,
    largestComponent,
    runSnowball,
    createCoverageSimulation,
    STRATEGIES,
    STRATEGY_LABELS,
    assignExpertise,
    meanSeedDistance,
    createSeedComparison,
    INTERIM_STATS,
    INTERIM_STAT_LABELS,
    interimStats,
    simulateInterim,
    weightedQuantiles,
    architecturePriors,
    createArchitectureABC,
    createWavePlan,
    compareSeedStrategies,
    simulateCoverage,
    coverageSaturationWave,
    thresholdSaturationWave,
    firstWaveReaching,
    srsSampleSize,
    pseudoRepresentativeness,
    ksDistance,
    ksPValueIndependent,
    multisetRemainder,
    ksMonteCarlo,
    volzHeckathorn,
    betaCdf,
    betaQuantile,
    betaShrinkage,
    parseNominations,
    nominationStats,
    homogeneousNull,
  };
});
