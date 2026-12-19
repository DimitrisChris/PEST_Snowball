/*
 * PEST Snowball — Sampling Design Calculator: user interface.
 * Depends on js/model.js (window.PESTModel), js/frank_snijders.js
 * (window.PESTFrankSnijders), js/sheets.js and js/design_effect.js
 * (window.PESTDesignEffect; used only by the Design effect supplement page,
 * never by the method's pages). MIT licence — see LICENSE. No warranty.
 */
(function () {
  "use strict";

  const M = window.PESTModel;
  const FS = window.PESTFrankSnijders;
  const DE = window.PESTDesignEffect;
  const $ = (id) => document.getElementById(id);

  const CITATION = "Christopoulos D, Jose A, Campi M. Optimizing snowball referrals in expert surveys. PLOS One. 2026. e0344430. https://doi.org/10.1371/journal.pone.0344430";
  const PAPER_URL = "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0344430";
  const COLORS = { "erdos-renyi": "#3f6ea8", "power-law": "#b54433", "scale-free": "#147c74", "small-world": "#8a5300" };
  const DASH = { "erdos-renyi": [], "power-law": [8, 4], "scale-free": [2, 3], "small-world": [10, 3, 2, 3] };
  const CSS_DASH = { "erdos-renyi": "solid", "power-law": "dashed", "scale-free": "dotted", "small-world": "dashed" };

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtPct = (x, d = 1) => (Number.isFinite(x) ? (100 * x).toFixed(d) + "%" : "–");
  const fmtInt = (x) => (Number.isFinite(x) ? Math.round(x).toLocaleString("en-GB") : "–");
  const fmtNum = (x, d = 1) => (Number.isFinite(x) ? (Math.abs(x) < 0.5 * Math.pow(10, -d) ? 0 : x).toFixed(d) : "–");
  const fmtGain = (x) => (Number.isFinite(x) ? (x < -0.05 ? "−" : "+") + Math.abs(x).toFixed(1) + " pts" : "–");

  function announce(text) {
    $("liveRegion").textContent = text;
  }

  /* ------------------------------------------------------------------ */
  /* Input validation: every number is checked and clamped, with a       */
  /* visible message instead of a silent change.                         */
  /* ------------------------------------------------------------------ */

  const SPECS = {
    ssN: { min: 2, max: 1e6, int: true },
    ssMoe: { min: 0.5, max: 50 },
    ssP: { min: 1, max: 99 },
    ssResp: { min: 1, max: 100 },
    ssTarget: { min: 1, max: 100 },
    dN: { min: 10, max: 2000, int: true },
    dK: { min: 2, max: 20, even: true },
    dDelta: { min: 5, max: 100 },
    dSeeds: { min: 1, max: 50, int: true },
    dWaves: { min: 1, max: 10, int: true },
    dTarget: { min: 1, max: 100 },
    dSat: { min: 0.5, max: 20 },
    dMoe: { min: 1, max: 50 },
    dNets: { min: 1, max: 40, int: true },
    dRuns: { min: 1, max: 10, int: true },
    dRand: { min: 1, max: 999999999, int: true },
    sN: { min: 10, max: 2000, int: true },
    sK: { min: 2, max: 20, even: true },
    sDelta: { min: 5, max: 100 },
    sSeeds: { min: 1, max: 50, int: true },
    sWaves: { min: 1, max: 10, int: true },
    sRho: { min: -0.9, max: 0.9 },
    sNets: { min: 1, max: 40, int: true },
    sRuns: { min: 1, max: 10, int: true },
    sRand: { min: 1, max: 999999999, int: true },
    iDelta: { min: 5, max: 100 },
    iSims: { min: 500, max: 10000, int: true },
    iWavesDone: { min: 1, max: 9, int: true },
    iTarget: { min: 1, max: 100 },
    iNmax: { min: 20, max: 4000, int: true, optional: true },
    iRand: { min: 1, max: 999999999, int: true },
    bPriorMean: { min: 0, max: 100 },
    bPriorStrength: { min: 0, max: 1000 },
    bKnown: { min: 0, max: 100, optional: true },
    ksDraws: { min: 200, max: 20000, int: true },
    deN: { min: 2, max: 1e6, int: true },
    deMoe: { min: 0.5, max: 50 },
    deP: { min: 1, max: 99 },
    deResp: { min: 1, max: 100 },
    deD: { min: 1, max: 20 },
    deAchieved: { min: 1, max: 1e6, int: true, optional: true },
    deB: { min: 1, max: 20 },
    deRho: { min: 0, max: 1 },
  };

  function num(id, specOverride) {
    const el = $(id);
    const spec = specOverride || SPECS[id] || {};
    const raw = String(el.value).trim();
    const msgEl = $(id + "-msg");
    let msg = "";
    let v;
    if (raw === "") {
      if (spec.optional) {
        if (msgEl) msgEl.textContent = "";
        return null;
      }
      v = Number(el.defaultValue);
      msg = `Empty — using ${v}.`;
    } else {
      v = Number(raw);
      if (!Number.isFinite(v)) {
        v = Number(el.defaultValue);
        msg = `Not a number — using ${v}.`;
      }
    }
    if (spec.int && Math.round(v) !== v) {
      v = Math.round(v);
      msg = msg || `Whole numbers only — using ${v}.`;
    }
    if (spec.even) {
      const r = Math.max(2, 2 * Math.round(v / 2));
      if (r !== v) {
        msg = msg || `Even values only (k/2 links per new expert or lattice side) — using ${r}.`;
        v = r;
      }
    }
    if (spec.min !== undefined && v < spec.min) {
      msg = `Minimum is ${spec.min} — using ${spec.min}.`;
      v = spec.min;
    }
    if (spec.max !== undefined && v > spec.max) {
      msg = `Maximum is ${spec.max} — using ${spec.max}.`;
      v = spec.max;
    }
    if (msgEl) msgEl.textContent = msg;
    return v;
  }

  function renderAlerts(el, items) {
    const prefix = { info: "Note:", warn: "Check:", risk: "Warning:" };
    el.innerHTML = items
      .map((a) => `<div class="alert ${a.level === "warn" ? "" : a.level}"><strong>${prefix[a.level] || "Note:"}</strong> ${a.html}</div>`)
      .join("");
  }

  /* ------------------------------------------------------------------ */
  /* Tabs (ARIA tab pattern with arrow-key navigation)                   */
  /* ------------------------------------------------------------------ */

  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  let currentTab = "guide";

  function selectTab(name, focus) {
    if (!tabs.some((t) => t.dataset.tab === name)) name = "guide";
    currentTab = name;
    tabs.forEach((t) => {
      const on = t.dataset.tab === name;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    document.querySelectorAll(".tab-view").forEach((v) => v.classList.toggle("active", v.id === name));
    saveHash();
    requestAnimationFrame(() => charts.forEach((_, canvas) => paint(canvas)));
  }

  tabs.forEach((t, i) => {
    t.addEventListener("click", () => selectTab(t.dataset.tab));
    t.addEventListener("keydown", (e) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      let j = null;
      if (step) j = (i + step + tabs.length) % tabs.length;
      if (e.key === "Home") j = 0;
      if (e.key === "End") j = tabs.length - 1;
      if (j !== null) {
        e.preventDefault();
        selectTab(tabs[j].dataset.tab, true);
      }
    });
  });
  document.querySelectorAll("[data-goto]").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      selectTab(a.dataset.goto, true);
    })
  );

  /* ------------------------------------------------------------------ */
  /* Shareable state in the URL (numeric settings only, never data)     */
  /* ------------------------------------------------------------------ */

  const HASH_IDS = ["ssN", "ssConf", "ssMoe", "ssP", "ssResp", "ssTarget", "ssAttained", "ssSensParam", "ssSensMin", "ssSensMax",
    "dN", "dK", "dDelta", "dSeeds", "dSeedRule", "dWaves", "dTarget", "dSat", "dConf", "dMoe", "dFamily", "dNets", "dRuns", "dRand",
    "sN", "sK", "sDelta", "sSeeds", "sWaves", "sRho", "sFamily", "sAll", "sNets", "sRuns", "sRand",
    "iSeedRule", "iDelta", "iWavesDone", "iTarget", "iSims", "iNmax", "iRand", "bPriorMean", "bPriorStrength", "ksDraws",
    "deN", "deConf", "deMoe", "deP", "deResp", "deD", "deAchieved", "deB", "deRho"];
  let hashTimer = null;
  let hashReady = false;

  function saveHash() {
    if (!hashReady) return;
    clearTimeout(hashTimer);
    hashTimer = setTimeout(() => {
      const p = new URLSearchParams();
      p.set("tab", currentTab);
      for (const id of HASH_IDS) p.set(id, $(id).type === "checkbox" ? ($(id).checked ? "1" : "0") : $(id).value);
      try {
        history.replaceState(null, "", "#" + p.toString());
      } catch (e) {
        /* some file:// contexts refuse; the app works without it */
      }
    }, 200);
  }

  function loadHash() {
    const p = new URLSearchParams(location.hash.replace(/^#/, ""));
    for (const id of HASH_IDS) {
      if (!p.has(id)) continue;
      if ($(id).type === "checkbox") $(id).checked = p.get(id) === "1";
      else $(id).value = p.get(id);
    }
    return p.get("tab");
  }

  /* ------------------------------------------------------------------ */
  /* Charts: drawn at device-pixel resolution and redrawn on resize      */
  /* ------------------------------------------------------------------ */

  const charts = new Map();
  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver((entries) => entries.forEach((e) => paint(e.target))) : null;
  if (!ro) window.addEventListener("resize", () => charts.forEach((_, c) => paint(c)));

  function niceTicks(min, max, count) {
    const range = max - min || 1;
    const rough = range / count;
    const mag = Math.pow(10, Math.floor(Math.log10(rough)));
    const norm = rough / mag;
    const step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
    const ticks = [];
    for (let t = Math.ceil(min / step) * step; t <= max + step * 1e-6; t += step) ticks.push(+t.toFixed(10));
    return ticks;
  }

  function drawChart(canvas, spec) {
    if (!charts.has(canvas) && ro) ro.observe(canvas);
    charts.set(canvas, spec);
    paint(canvas);
  }

  function paint(canvas) {
    const spec = charts.get(canvas);
    if (!spec) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const pad = { l: 58, r: 16, t: 14, b: 44 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;
    const n = spec.xLabels.length;
    const xs = (i) => pad.l + (n <= 1 ? pw / 2 : (i * pw) / (n - 1));
    const yMin = spec.yMin;
    const yMax = spec.yMax > yMin ? spec.yMax : yMin + 1;
    const ys = (v) => pad.t + (1 - (v - yMin) / (yMax - yMin)) * ph;

    ctx.font = "12px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.lineWidth = 1;
    ctx.setLineDash([]);
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (const t of niceTicks(yMin, yMax, Math.max(3, Math.floor(ph / 45)))) {
      const y = ys(t);
      ctx.strokeStyle = "#e3e9ee";
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(w - pad.r, y);
      ctx.stroke();
      ctx.fillStyle = "#56616b";
      ctx.fillText(spec.yFormat(t), pad.l - 8, y);
    }
    const every = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(pw / 46))));
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    for (let i = 0; i < n; i += every) ctx.fillText(spec.xLabels[i], xs(i), h - pad.b + 8);
    if (spec.xTitle) {
      ctx.fillStyle = "#182026";
      ctx.fillText(spec.xTitle, pad.l + pw / 2, h - 18);
    }
    if (spec.hline !== undefined && spec.hline >= yMin && spec.hline <= yMax) {
      ctx.strokeStyle = "#56616b";
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(pad.l, ys(spec.hline));
      ctx.lineTo(w - pad.r, ys(spec.hline));
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const ordered = [...spec.series].sort((a, b) => (a.width || 2) - (b.width || 2));
    for (const s of ordered) {
      ctx.globalAlpha = s.alpha ?? 1;
      ctx.strokeStyle = s.color;
      ctx.fillStyle = s.color;
      ctx.lineWidth = s.width || 2;
      ctx.setLineDash(s.dash || []);
      ctx.beginPath();
      let started = false;
      s.values.forEach((v, i) => {
        if (!Number.isFinite(v)) {
          started = false;
          return;
        }
        const x = xs(i);
        const y = ys(v);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.setLineDash([]);
      s.values.forEach((v, i) => {
        if (!Number.isFinite(v)) return;
        ctx.beginPath();
        ctx.arc(xs(i), ys(v), (s.width || 2) + 0.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    }
  }

  function legendHtml(items) {
    return items
      .map((it) => `<span><i style="border-top-color:${it.color};border-top-style:${it.style || "solid"};border-top-width:${it.thick ? 4 : 3}px"></i>${esc(it.label)}</span>`)
      .join("");
  }

  /* ------------------------------------------------------------------ */
  /* Downloads and clipboard                                             */
  /* ------------------------------------------------------------------ */

  function download(name, text, type) {
    const blob = new Blob([text], { type });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 0);
  }

  async function copyText(text, button) {
    const label = button.textContent;
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand("copy");
      } catch (e2) {
        ok = false;
      }
      ta.remove();
    }
    button.textContent = ok ? "Copied" : "Copy failed";
    announce(ok ? "Copied to clipboard" : "Copy failed");
    setTimeout(() => (button.textContent = label), 1600);
  }

  /* ------------------------------------------------------------------ */
  /* Tab 1: sample-size benchmark                                        */
  /* ------------------------------------------------------------------ */

  const SENS = {
    moe: { label: "Margin of error (%)", min: 0.5, max: 50, def: [5, 15], fmt: (v) => fmtNum(v, 1) + "%" },
    resp: { label: "Response rate (%)", min: 1, max: 100, def: [30, 90], fmt: (v) => Math.round(v) + "%" },
  };

  function sampleInputs() {
    return {
      N: num("ssN"),
      z: Number($("ssConf").value),
      moe: num("ssMoe"),
      p: num("ssP"),
      resp: num("ssResp"),
      target: num("ssTarget"),
      attained: Number($("ssAttained").value),
    };
  }

  function sampleCalc(inp) {
    const s = M.srsSampleSize({ N: inp.N, z: inp.z, E: inp.moe / 100, p: inp.p / 100 });
    return { ...s, invites: Math.ceil(s.n / (inp.resp / 100) - 1e-9) };
  }

  function renderSample() {
    const inp = sampleInputs();
    const r = sampleCalc(inp);
    $("ssAttainedOut").textContent = inp.attained;
    $("ssCompleted").textContent = fmtInt(r.n);
    $("ssCompletedNote").textContent = `without finite population correction: ${fmtInt(r.nUncorrected)}`;
    $("ssInvites").textContent = fmtInt(r.invites);
    const recruited = (inp.attained / 100) * inp.N;
    $("ssRecruited").textContent = fmtInt(recruited);
    $("ssRecruitedNote").textContent = `${inp.attained}% of N = ${fmtInt(inp.N)}`;
    const pr = M.pseudoRepresentativeness({ coverage: inp.attained / 100, N: inp.N, target: inp.target / 100, nRequired: r.n });
    $("ssVerdict").textContent = pr.met ? "Met" : "Not met";
    $("ssVerdict").className = pr.met ? "yes" : "no";
    const row = (ok, text) => `<div><b class="${ok ? "yes" : "no"}" aria-hidden="true">${ok ? "✓" : "✗"}</b><span><span class="sr-only">${ok ? "Met:" : "Not met:"}</span> ${text}</span></div>`;
    $("ssCriteria").innerHTML =
      row(pr.coverageMet, `Threshold saturation: coverage attained (${inp.attained}%) is at least the coverage threshold (${inp.target}%).`) +
      row(pr.benchmarkMet, `Responses at attained coverage (${fmtInt(recruited)}) are at least the simple-random-sample requirement (${fmtInt(r.n)}).`);
    const alerts = [];
    if (r.invites > inp.N) {
      alerts.push({ level: "risk", html: `At a ${inp.resp}% response rate the requirement of ${fmtInt(r.n)} completed responses would need ${fmtInt(r.invites)} invitations — more than the ${fmtInt(inp.N)} experts in the population. Raise the response rate, accept a wider margin of error, or report the shortfall.` });
    }
    if (r.n >= inp.N) alerts.push({ level: "warn", html: "The requirement equals the whole population: at these settings only a census meets it." });
    alerts.push({ level: "info", html: "Meeting the benchmark is necessary for the stated precision but not sufficient: a referral sample attains it only under explicit, validated assumptions about selection." });
    renderAlerts($("ssAlerts"), alerts);
    $("sampleStatus").textContent = pr.met ? "Both conditions met" : "Conditions not met";

    // sensitivity
    const key = SENS[$("ssSensParam").value] ? $("ssSensParam").value : "moe";
    const cfg = SENS[key];
    const spec = { min: cfg.min, max: cfg.max };
    let lo = num("ssSensMin", spec);
    let hi = num("ssSensMax", spec);
    if (lo > hi) [lo, hi] = [hi, lo];
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      let v = lo + ((hi - lo) * i) / 10;
      if (key === "resp") v = Math.round(v);
      const over = { ...inp };
      if (key === "moe") over.moe = v;
      if (key === "resp") over.resp = v;
      const c = sampleCalc(over);
      pts.push({ v, n: c.n, inv: c.invites });
    }
    const pick = [0, 3, 5, 7, 10].map((i) => pts[i]);
    $("ssSensTable").innerHTML =
      `<thead><tr><th scope="col">${esc(cfg.label)}</th><th scope="col">Completed responses</th><th scope="col">Invitations</th></tr></thead><tbody>` +
      pick.map((p) => `<tr><td>${cfg.fmt(p.v)}</td><td>${fmtInt(p.n)}</td><td>${fmtInt(p.inv)}${p.inv > inp.N ? " (exceeds N)" : ""}</td></tr>`).join("") +
      "</tbody>";
    $("ssChartSub").textContent = `Across ${cfg.label.toLowerCase()} from ${cfg.fmt(lo)} to ${cfg.fmt(hi)}; other inputs as set.`;
    const yMax = Math.max(...pts.map((p) => p.inv), ...pts.map((p) => p.n), 1);
    drawChart($("ssChart"), {
      xLabels: pts.map((p) => cfg.fmt(p.v)),
      xTitle: cfg.label,
      yMin: 0,
      yMax: yMax * 1.05,
      yFormat: (v) => fmtInt(v),
      series: [
        { label: "Completed responses", values: pts.map((p) => p.n), color: "#147c74", width: 3 },
        { label: "Invitations", values: pts.map((p) => p.inv), color: "#3f6ea8", width: 2, dash: [8, 4] },
      ],
    });
    $("ssLegend").innerHTML = legendHtml([
      { label: "Completed responses", color: "#147c74", thick: true },
      { label: "Invitations", color: "#3f6ea8", style: "dashed" },
    ]);
    saveHash();
  }

  function resetSensRange() {
    const cfg = SENS[$("ssSensParam").value];
    $("ssSensMin").value = cfg.def[0];
    $("ssSensMax").value = cfg.def[1];
    renderSample();
  }

  /* ------------------------------------------------------------------ */
  /* Tab 2: snowball design (simulation)                                 */
  /* ------------------------------------------------------------------ */

  let designToken = 0;
  let designTimer = null;
  let designResult = null;

  function designInputs() {
    return {
      N: num("dN"),
      k: num("dK"),
      deltaPct: num("dDelta"),
      seeds: num("dSeeds"),
      seedRule: $("dSeedRule").value,
      waves: num("dWaves"),
      targetPct: num("dTarget"),
      satPP: num("dSat"),
      z: Number($("dConf").value),
      confLabel: $("dConf").selectedOptions[0].textContent,
      moePct: num("dMoe"),
      family: $("dFamily").value,
      networks: num("dNets"),
      runs: num("dRuns"),
      randomSeed: num("dRand"),
    };
  }

  function scheduleDesign() {
    designToken++; // cancel any run in progress
    clearTimeout(designTimer);
    $("designStatus").textContent = "Waiting…";
    designTimer = setTimeout(runDesign, 250);
    saveHash();
  }

  function runDesign() {
    const token = ++designToken;
    const p = designInputs();
    const alerts = [];
    if (p.seeds > p.N) {
      alerts.push({ level: "warn", html: `More seeds than experts: using ${p.N} seeds.` });
      p.seeds = p.N;
    }
    if (p.k > p.N - 2) {
      const k = Math.max(2, 2 * Math.floor((p.N - 2) / 2));
      alerts.push({ level: "warn", html: `Mean degree cannot exceed N − 2 here: using ${k}.` });
      p.k = k;
    }
    const common = {
      N: p.N,
      meanDegree: p.k,
      delta: p.deltaPct / 100,
      seeds: p.seeds,
      seedRule: p.seedRule,
      waves: p.waves + 1, // one extra wave for the "next unit of effort" comparison
      networks: p.networks,
      runs: p.runs,
      seed: p.randomSeed,
    };
    const jobs = M.FAMILIES.map((f) => ({ key: f, sim: M.createCoverageSimulation({ ...common, family: f }) }));
    jobs.push({ key: "moreSeeds", sim: M.createCoverageSimulation({ ...common, family: p.family, seeds: Math.min(p.N, p.seeds + 2), waves: p.waves }) });
    const totalSteps = jobs.reduce((a, j) => a + j.sim.total, 0);
    let doneSteps = 0;
    let ji = 0;
    const t0 = performance.now();
    const work = p.N * p.k * (p.waves + 1) * p.networks * p.runs * 5;
    const estSec = work / 2.5e6;
    if (estSec > 5) alerts.push({ level: "info", html: `Large settings: this simulation takes roughly ${Math.round(estSec)} seconds. The page stays usable; changing an input restarts it.` });
    $("designStatus").textContent = "Simulating… 0%";
    function tick() {
      if (token !== designToken) return; // superseded by newer inputs
      const until = performance.now() + 40;
      while (ji < jobs.length && performance.now() < until) {
        const more = jobs[ji].sim.step();
        doneSteps++;
        if (!more) ji++;
      }
      if (ji < jobs.length) {
        $("designStatus").textContent = `Simulating… ${Math.round((100 * doneSteps) / totalSteps)}%`;
        setTimeout(tick, 0);
        return;
      }
      const results = {};
      jobs.forEach((j) => (results[j.key] = j.sim.result()));
      designResult = { inputs: p, results, ms: performance.now() - t0, alerts };
      renderDesign(designResult);
    }
    setTimeout(tick, 0);
  }

  function firstWaveBoth(cov, N, target, nReq) {
    for (let w = 0; w < cov.length; w++) if (cov[w] >= target - 1e-12 && cov[w] * N >= nReq - 1e-9) return w + 1;
    return null;
  }

  function designSummary(res, p) {
    const W = p.waves;
    const target = p.targetPct / 100;
    const nReq = M.srsSampleSize({ N: p.N, z: p.z, E: p.moePct / 100, p: 0.5 }).n;
    const out = { nRequired: nReq, byFamily: {} };
    for (const f of M.FAMILIES) {
      const cov = res[f].coverage.slice(0, W);
      out.byFamily[f] = {
        finalCoverage: cov[W - 1],
        finalSE: res[f].se[W - 1],
        thresholdSaturationWave: M.thresholdSaturationWave(cov, target),
        coverageSaturationWave: M.coverageSaturationWave(cov, p.satPP / 100),
        bothConditionsWave: firstWaveBoth(cov, p.N, target, nReq),
      };
    }
    return out;
  }

  // How threshold saturation (a level) and coverage saturation (a rate) relate
  // for the highlighted structure.
  function saturationSentence(label, T, C, cov, p) {
    const W = cov.length;
    const pct = (w) => fmtPct(cov[w - 1], 0);
    const L = `<b>${esc(label)}:</b> `;
    if (T && C) {
      if (T < C) return L + `threshold saturation at wave ${T} (${pct(T)}), coverage saturation at wave ${C} (${pct(C)}). Stopping at wave ${T} meets the threshold but leaves out the ${fmtNum(100 * (cov[C - 1] - cov[T - 1]), 0)} points that waves ${T + 1}–${C} would still add.`;
      if (T > C) return L + `coverage saturation at wave ${C} (${pct(C)}), threshold saturation only at wave ${T} (${pct(T)}): coverage creeps over the threshold in small steps.`;
      return L + `threshold and coverage saturation both at wave ${T} (${pct(T)}).`;
    }
    if (T) return L + `threshold saturation at wave ${T} (${pct(T)}), but no coverage saturation within ${W} waves: each further wave still adds at least ${p.satPP} points, so stopping at the threshold leaves reachable experts out.`;
    if (C) return L + `coverage saturates at wave ${C} at only ${pct(C)}, below the ${p.targetPct}% threshold. This is not a reason to stop: the threshold is a recommended minimum. Each wave adds few new experts, so continue and raise the yield per wave (more seeds, a higher recruitment rate).`;
    return L + `neither within ${W} waves: coverage (${pct(W)} at wave ${W}) is below the threshold and still rising by ${p.satPP} points or more per wave.`;
  }

  function renderDesign(dr) {
    const { inputs: p, results: res } = dr;
    const W = p.waves;
    const sel = res[p.family];
    const sum = designSummary(res, p);
    const s = sum.byFamily[p.family];
    const label = M.FAMILY_LABELS[p.family];
    const notWithin = `Not within ${W}`;
    const lc = p.family === "erdos-renyi" ? label : label.toLowerCase();

    $("dM1Label").textContent = `Coverage after wave ${W} (${label})`;
    $("dM1").textContent = fmtPct(s.finalCoverage);
    $("dM1Note").textContent = `≈ ${fmtInt(s.finalCoverage * p.N)} experts` + (Number.isFinite(s.finalSE) ? ` · MC s.e. ${fmtNum(100 * s.finalSE, 1)} pts` : "");
    const T = s.thresholdSaturationWave;
    const C = s.coverageSaturationWave;
    $("dM2").textContent = T ? `Wave ${T}` : notWithin;
    $("dM2Note").textContent = `first wave with coverage ≥ ${p.targetPct}% (the threshold)`;
    $("dM3").textContent = C ? `Wave ${C}` : notWithin;
    $("dM3Note").textContent = C ? `every later wave adds < ${p.satPP} pts (at ${fmtPct(sel.coverage[C - 1], 0)} coverage)` : `still gaining ≥ ${p.satPP} pts per wave, or too few waves to confirm`;
    $("dSatExplain").innerHTML = saturationSentence(label, T, C, sel.coverage.slice(0, W), p);
    $("dM4").textContent = s.bothConditionsWave ? `Wave ${s.bothConditionsWave}` : notWithin;
    $("dM4Note").textContent = `coverage ≥ ${p.targetPct}% and ≥ ${fmtInt(sum.nRequired)} experts (${p.confLabel}, ±${p.moePct}%)`;

    // chart
    const xLabels = ["Seeds"].concat(Array.from({ length: W }, (_, i) => String(i + 1)));
    drawChart($("dChart"), {
      xLabels,
      xTitle: "Wave",
      yMin: 0,
      yMax: 1,
      yFormat: (v) => Math.round(v * 100) + "%",
      hline: p.targetPct / 100,
      series: M.FAMILIES.map((f) => ({
        label: M.FAMILY_LABELS[f],
        values: [res[f].seedCoverage].concat(res[f].coverage.slice(0, W)),
        color: COLORS[f],
        dash: DASH[f],
        width: f === p.family ? 3.5 : 1.75,
        alpha: f === p.family ? 1 : 0.65,
      })),
    });
    $("dLegend").innerHTML =
      legendHtml(M.FAMILIES.map((f) => ({ label: M.FAMILY_LABELS[f] + (f === p.family ? " (highlighted)" : ""), color: COLORS[f], style: CSS_DASH[f], thick: f === p.family }))) +
      `<span><i style="border-top-color:#56616b;border-top-style:dashed"></i>Coverage threshold ${p.targetPct}%</span>`;
    $("dChartSub").textContent = `N = ${p.N}, mean degree ${p.k}, δ = ${p.deltaPct}%, ${p.seeds} ${p.seedRule === "random" ? "random" : p.seedRule === "degree" ? "most-connected" : "most-dispersed"} seeds; mean of ${sel.networks} networks × ${sel.runs} runs. Dashed line: coverage threshold.`;

    // coverage table
    const hl = (f) => (f === p.family ? ' class="hlc"' : "");
    let html = `<thead><tr><th scope="col">Wave</th>${M.FAMILIES.map((f) => `<th scope="col"${hl(f)}>${esc(M.FAMILY_LABELS[f])}</th>`).join("")}</tr></thead><tbody>`;
    html += `<tr><td>Seeds</td>${M.FAMILIES.map((f) => `<td${hl(f)}>${fmtPct(res[f].seedCoverage)}</td>`).join("")}</tr>`;
    for (let w = 0; w < W; w++) {
      html += `<tr><td>${w + 1}</td>${M.FAMILIES.map((f) => {
        const se = res[f].se[w];
        return `<td${hl(f)}>${fmtPct(res[f].coverage[w])}${Number.isFinite(se) ? ` <small>± ${fmtNum(100 * se, 1)}</small>` : ""}</td>`;
      }).join("")}</tr>`;
    }
    html += "</tbody><tfoot>";
    const footRow = (name, key) => `<tr><td>${name}</td>${M.FAMILIES.map((f) => `<td${hl(f)}>${sum.byFamily[f][key] ? "Wave " + sum.byFamily[f][key] : "–"}</td>`).join("")}</tr>`;
    html += footRow(`Threshold saturation (≥ ${p.targetPct}%)`, "thresholdSaturationWave") + footRow(`Coverage saturation (gains < ${p.satPP} pts)`, "coverageSaturationWave") + footRow("Both Section 2.6 conditions", "bothConditionsWave");
    html += `<tr><td>Realised mean degree</td>${M.FAMILIES.map((f) => `<td${hl(f)}>${fmtNum(res[f].realisedMeanDegree, 2)}</td>`).join("")}</tr>`;
    html += "</tfoot>";
    $("dTable").innerHTML = html;

    // next unit of effort
    const base = sel.coverage[W - 1];
    const plusWave = sel.coverage[W];
    const plusSeeds = res.moreSeeds.coverage[W - 1];
    $("dEffort").innerHTML =
      `<thead><tr><th scope="col">Design</th><th scope="col">Coverage</th><th scope="col">Gain</th></tr></thead><tbody>` +
      `<tr><td>${W} waves, ${p.seeds} seeds</td><td>${fmtPct(base)}</td><td>–</td></tr>` +
      `<tr><td>${W + 1} waves, ${p.seeds} seeds</td><td>${fmtPct(plusWave)}</td><td>${fmtGain(100 * (plusWave - base))}</td></tr>` +
      `<tr><td>${W} waves, ${Math.min(p.N, p.seeds + 2)} seeds</td><td>${fmtPct(plusSeeds)}</td><td>${fmtGain(100 * (plusSeeds - base))}</td></tr></tbody>` +
      (base >= 0.97 ? `<tfoot><tr><td colspan="3" style="text-align:left;white-space:normal">Coverage is already near complete after ${W} waves, so neither lever adds much here; compare at fewer waves.</td></tr></tfoot>` : "");

    // referral accounting
    let acc = `<thead><tr><th scope="col">Wave</th><th scope="col">Nominations</th><th scope="col">Recruitment events</th><th scope="col">New experts</th><th scope="col">Duplicate share</th></tr></thead><tbody>`;
    let tN = 0;
    let tE = 0;
    let tNew = 0;
    for (let w = 0; w < W; w++) {
      const ev = sel.events[w];
      const nw = sel.newRecruits[w];
      tN += sel.nominations[w];
      tE += ev;
      tNew += nw;
      acc += `<tr><td>${w + 1}</td><td>${fmtNum(sel.nominations[w], 1)}</td><td>${fmtNum(ev, 1)}</td><td>${fmtNum(nw, 1)}</td><td>${ev > 0 ? fmtPct(1 - nw / ev, 0) : "–"}</td></tr>`;
    }
    acc += `</tbody><tfoot><tr><td>Total</td><td>${fmtNum(tN, 0)}</td><td>${fmtNum(tE, 0)}</td><td>${fmtNum(tNew, 1)}</td><td>${tE > 0 ? fmtPct(1 - tNew / tE, 0) : "–"}</td></tr></tfoot>`;
    $("dAccounting").innerHTML = acc;

    // alerts
    const alerts = [...dr.alerts];
    if (sel.networks * sel.runs < 30) alerts.push({ level: "warn", html: `Only ${sel.networks * sel.runs} simulated runs per structure: Monte Carlo error is large. Increase networks or runs before relying on differences of a few points.` });
    if (!T) {
      alerts.push({
        level: "risk",
        html: C
          ? `For the ${lc} structure, coverage saturates below the ${p.targetPct}% threshold. Threshold saturation is a recommended minimum, so this is not a reason to end fieldwork early: continue with further waves and raise the yield of each (more, or better connected, seeds; follow-up to lift the recruitment rate). If fieldwork must end first, report the shortfall as a limitation on coverage.`
          : `For the ${lc} structure, the ${p.targetPct}% threshold is not reached within ${W} waves. A further wave usually buys more coverage than further seeds (Section 3.4). If fieldwork caps the number of waves, report the shortfall as a limitation on coverage rather than as saturation.`,
      });
    }
    if (p.seedRule === "distance") alerts.push({ level: "info", html: "The most-dispersed rule approximates the paper’s distance-maximised rule (whose code is not published). It reproduces Table 7 for Erdős–Rényi and small-world networks but not exactly for the heavy-tailed ones. Seed rules can only be applied approximately in the field, so read the result as a bound on what seed choice can buy." });
    if (p.family === "power-law" || p.family === "scale-free") alerts.push({ level: "info", html: "In heavy-tailed networks referrals concentrate on the well-connected: high coverage can coexist with systematic omission of the low-degree periphery. Report coverage and representativeness separately." });
    renderAlerts($("dAlerts"), alerts);

    $("designStatus").textContent = `Done in ${Math.round(dr.ms)} ms`;
    announce(`Simulation finished. ${label}: ${fmtPct(s.finalCoverage)} coverage after wave ${W}.`);
  }

  function exportDesignJson() {
    if (!designResult) return;
    const { inputs, results } = designResult;
    const W = inputs.waves;
    const trim = (r) => ({
      coverage: r.coverage.slice(0, W),
      monteCarloSE: r.se.slice(0, W),
      seedCoverage: r.seedCoverage,
      nominations: r.nominations.slice(0, W),
      recruitmentEvents: r.events.slice(0, W),
      newExperts: r.newRecruits.slice(0, W),
      realisedMeanDegree: r.realisedMeanDegree,
      networks: r.networks,
      runsPerNetwork: r.runs,
    });
    const out = {
      app: "Sampling Design Calculator (PEST Snowball)",
      version: M.VERSION,
      generated: new Date().toISOString(),
      citation: CITATION,
      paper: PAPER_URL,
      disclaimer: "Planning aid: simulation-based expectations under the stated assumptions; no warranty (MIT licence).",
      inputs,
      summary: designSummary(results, inputs),
      results: Object.fromEntries(M.FAMILIES.map((f) => [f, trim(results[f])])),
      twoMoreSeeds: { family: inputs.family, coverage: results.moreSeeds.coverage.slice(0, W) },
      oneMoreWave: { family: inputs.family, coverage: results[inputs.family].coverage[W] },
      link: location.href,
    };
    download(`snowball-design-N${inputs.N}-k${inputs.k}-d${inputs.deltaPct}.json`, JSON.stringify(out, null, 2), "application/json");
  }

  function exportDesignCsv() {
    if (!designResult) return;
    const { inputs, results } = designResult;
    const W = inputs.waves;
    const head = ["wave"].concat(M.FAMILIES.flatMap((f) => [`${f}_coverage`, `${f}_se`]));
    const rows = [head.join(",")];
    rows.push(["0"].concat(M.FAMILIES.flatMap((f) => [results[f].seedCoverage.toFixed(4), ""])).join(","));
    for (let w = 0; w < W; w++) rows.push([String(w + 1)].concat(M.FAMILIES.flatMap((f) => [results[f].coverage[w].toFixed(4), Number.isFinite(results[f].se[w]) ? results[f].se[w].toFixed(4) : ""])).join(","));
    rows.push("");
    rows.push(`# N=${inputs.N}; mean degree=${inputs.k}; delta=${inputs.deltaPct}%; seeds=${inputs.seeds} (${inputs.seedRule}); ${results[inputs.family].networks} networks x ${inputs.runs} runs; random seed=${inputs.randomSeed}`);
    rows.push(`# Sampling Design Calculator v${M.VERSION}. Cite: ${CITATION}`);
    download(`snowball-coverage-N${inputs.N}.csv`, rows.join("\n"), "text/csv");
  }

  /* ------------------------------------------------------------------ */
  /* Seed-selection strategies                                           */
  /* ------------------------------------------------------------------ */

  const S_COLORS = { random: "#56616b", degree: "#b54433", distance: "#3f6ea8", "distance-min": "#8a5300" };
  const S_DASH = { random: [], degree: [8, 4], distance: [2, 3], "distance-min": [10, 3, 2, 3] };
  const S_CSS = { random: "solid", degree: "dashed", distance: "dotted", "distance-min": "dashed" };
  const S_SHORT = { random: "Random", degree: "Degree-maximal", distance: "Distance-maximised", "distance-min": "Distance-minimised" };
  let seedsToken = 0;
  let seedsTimer = null;
  let seedsResult = null;

  function seedsInputs() {
    return {
      N: num("sN"),
      k: num("sK"),
      deltaPct: num("sDelta"),
      seeds: num("sSeeds"),
      waves: num("sWaves"),
      rho: num("sRho"),
      family: $("sFamily").value,
      all: $("sAll").checked,
      networks: num("sNets"),
      runs: num("sRuns"),
      randomSeed: num("sRand"),
    };
  }

  function scheduleSeeds() {
    seedsToken++; // cancel any run in progress
    clearTimeout(seedsTimer);
    $("seedsStatus").textContent = "Waiting…";
    seedsTimer = setTimeout(runSeeds, 250);
    saveHash();
  }

  function onSeedFamilyChange() {
    saveHash();
    if (seedsResult && seedsResult.results[$("sFamily").value]) {
      seedsResult.inputs.family = $("sFamily").value;
      renderSeeds(seedsResult);
    } else scheduleSeeds();
  }

  function runSeeds() {
    const token = ++seedsToken;
    const p = seedsInputs();
    const alerts = [];
    if (p.seeds > p.N) {
      alerts.push({ level: "warn", html: `More seeds than experts: using ${p.N} seeds.` });
      p.seeds = p.N;
    }
    if (p.k > p.N - 2) {
      const k = Math.max(2, 2 * Math.floor((p.N - 2) / 2));
      alerts.push({ level: "warn", html: `Mean degree cannot exceed N − 2 here: using ${k}.` });
      p.k = k;
    }
    const fams = p.all ? M.FAMILIES : [p.family];
    const jobs = fams.map((f) => ({
      key: f,
      sim: M.createSeedComparison({ N: p.N, meanDegree: p.k, family: f, delta: p.deltaPct / 100, seeds: p.seeds, waves: p.waves, networks: p.networks, runs: p.runs, seed: p.randomSeed, rho: p.rho }),
    }));
    const totalSteps = jobs.reduce((a, j) => a + j.sim.total, 0);
    const estSec = (p.N * p.k * (p.waves + 1) * p.networks * p.runs * 4 * fams.length) / 2.5e6;
    if (estSec > 5) alerts.push({ level: "info", html: `Large settings: this comparison takes roughly ${Math.round(estSec)} seconds. The page stays usable; changing an input restarts it.` });
    let doneSteps = 0;
    let ji = 0;
    const t0 = performance.now();
    $("seedsStatus").textContent = "Simulating… 0%";
    function tick() {
      if (token !== seedsToken) return;
      const until = performance.now() + 40;
      while (ji < jobs.length && performance.now() < until) {
        const more = jobs[ji].sim.step();
        doneSteps++;
        if (!more) ji++;
      }
      if (ji < jobs.length) {
        $("seedsStatus").textContent = `Simulating… ${Math.round((100 * doneSteps) / totalSteps)}%`;
        setTimeout(tick, 0);
        return;
      }
      const results = {};
      jobs.forEach((j) => (results[j.key] = j.sim.result()));
      seedsResult = { inputs: p, results, ms: performance.now() - t0, alerts };
      renderSeeds(seedsResult);
    }
    setTimeout(tick, 0);
  }

  function argBest(S, f, better) {
    let best = null;
    for (const s of S) {
      const v = f(s);
      if (!Number.isFinite(v)) continue;
      if (best === null || better(v, f(best))) best = s;
    }
    return best;
  }

  function renderSeeds(sr) {
    const { inputs: p, results } = sr;
    const r = results[p.family];
    if (!r) return;
    const S = M.STRATEGIES;
    const st = r.strategies;
    const W = p.waves;
    const val = (s, k) => st[s][k].mean;
    const se = (s, k) => st[s][k].se;
    const pm = (s, k, d = 1, pct = true) => {
      const v = val(s, k);
      const e = se(s, k);
      return pct ? `${fmtPct(v, d)}${Number.isFinite(e) ? ` <small>± ${fmtNum(100 * e, d)}</small>` : ""}` : `${fmtNum(v, d)}${Number.isFinite(e) ? ` <small>± ${fmtNum(e, d)}</small>` : ""}`;
    };
    const fam = M.FAMILY_LABELS[p.family];

    // headline metrics
    const bCov = argBest(S, (s) => val(s, "finalCoverage"), (a, b) => a > b);
    $("sM1").textContent = S_SHORT[bCov];
    $("sM1Note").textContent = `${fmtPct(val(bCov, "finalCoverage"))} after wave ${W} vs ${fmtPct(val("random", "finalCoverage"))} for random seeds`;
    const maxAbsXs = Math.max(...S.map((s) => Math.abs(val(s, "excessKs"))));
    const maxSe = Math.max(...S.map((s) => se(s, "excessKs")).filter(Number.isFinite), 0);
    const distortion = !(maxAbsXs < 2.5 * maxSe || maxAbsXs < 0.005);
    if (!distortion) {
      $("sM2").textContent = "No added distortion";
      $("sM2Note").textContent = `beyond sample size: excess D within ±${fmtNum(maxAbsXs, 3)} for all four strategies`;
    } else {
      const bXs = argBest(S, (s) => Math.abs(val(s, "expertiseShift")), (a, b) => a < b);
      $("sM2").textContent = S_SHORT[bXs];
      $("sM2Note").textContent = `expertise shift ${fmtNum(val(bXs, "expertiseShift"), 2)} SD; excess D ${fmtNum(val(bXs, "excessKs"), 3)}`;
    }
    const bPer = argBest(S, (s) => val(s, "periphery"), (a, b) => a > b);
    $("sM3").textContent = S_SHORT[bPer];
    $("sM3Note").textContent = `${fmtPct(val(bPer, "periphery"), 0)} of the least-connected quarter recruited`;
    $("sM4").textContent = fmtPct(val("random", "finalCoverage"));
    $("sM4Note").textContent = `coverage after wave ${W}; D = ${fmtNum(val("random", "ks"), 3)}`;

    // chart
    drawChart($("sChart"), {
      xLabels: ["Seeds"].concat(Array.from({ length: W }, (_, i) => String(i + 1))),
      xTitle: "Wave",
      yMin: 0,
      yMax: 1,
      yFormat: (v) => Math.round(v * 100) + "%",
      series: S.map((s) => ({
        label: S_SHORT[s],
        values: [Math.min(p.seeds, p.N) / p.N].concat(st[s].coverage),
        color: S_COLORS[s],
        dash: S_DASH[s],
        width: 2.75,
      })),
    });
    $("sLegend").innerHTML = legendHtml(S.map((s) => ({ label: S_SHORT[s], color: S_COLORS[s], style: S_CSS[s] })));
    $("sChartSub").textContent = `${fam}; N = ${p.N}, mean degree ${p.k}, δ = ${p.deltaPct}%, ${p.seeds} seeds; mean of ${r.networks} networks × ${r.runs} runs per strategy.`;

    // strategy table (rows = measures, columns = strategies)
    const bold = (s, best, html) => (s === best ? `<b>${html}</b>` : html);
    const bXsRow = distortion ? argBest(S, (s) => Math.abs(val(s, "excessKs")), (a, b) => a < b) : null;
    const rows = [
      ["Seeds: mean distance between them", (s) => pm(s, "seedDistance", 2, false)],
      ["Seeds: mean contacts ÷ population mean", (s) => pm(s, "seedDegreeRatio", 2, false)],
      [`Coverage after wave ${W}`, (s) => bold(s, bCov, pm(s, "finalCoverage"))],
      ["D (recruited vs population)", (s) => pm(s, "ks", 3, false)],
      ["D of a random subset of the same size", (s) => fmtNum(val(s, "ksRandom"), 3)],
      ["Excess D", (s) => bold(s, bXsRow, pm(s, "excessKs", 3, false))],
      ["Expertise shift (SD)", (s) => pm(s, "expertiseShift", 3, false)],
      ["Recruited mean contacts ÷ population mean", (s) => fmtNum(val(s, "degreeRatio"), 2)],
      ["Periphery coverage", (s) => bold(s, bPer, pm(s, "periphery", 0))],
      ["Periphery coverage ÷ overall coverage", (s) => fmtNum(val(s, "periphery") / val(s, "finalCoverage"), 2)],
    ];
    $("sTable").innerHTML =
      `<thead><tr><th scope="col">Measure</th>${S.map((s) => `<th scope="col">${esc(S_SHORT[s])}</th>`).join("")}</tr></thead><tbody>` +
      rows.map(([name, f]) => `<tr><td>${name}</td>${S.map((s) => `<td>${f(s)}</td>`).join("")}</tr>`).join("") +
      "</tbody>";
    $("sTableSub").textContent = `${fam}, wave ${W}. Mean ± Monte Carlo standard error across networks; best value in bold where a best exists.`;

    // Table 7 grid
    const grid = $("sGridPanel");
    if (p.all && M.FAMILIES.every((f) => results[f])) {
      grid.style.display = "";
      $("sGrid").innerHTML =
        `<thead><tr><th scope="col">Strategy</th>${M.FAMILIES.map((f) => `<th scope="col"${f === p.family ? ' class="hlc"' : ""}>${esc(M.FAMILY_LABELS[f])}</th>`).join("")}</tr></thead><tbody>` +
        S.map((s) => `<tr><td>${esc(S_SHORT[s])}</td>${M.FAMILIES.map((f) => {
          const x = results[f].strategies[s];
          return `<td${f === p.family ? ' class="hlc"' : ""}>${fmtNum(x.finalCoverage.mean, 3)} / ${fmtNum(x.ks.mean, 3)}</td>`;
        }).join("")}</tr>`).join("") +
        "</tbody>";
    } else grid.style.display = "none";

    // alerts
    const alerts = [...sr.alerts];
    if (r.networks * r.runs < 30) alerts.push({ level: "warn", html: `Only ${r.networks * r.runs} runs per strategy: differences of a few points may be Monte Carlo noise.` });
    if (p.seeds < 2) alerts.push({ level: "info", html: "With a single seed there is no distance to maximise or minimise: the distance rules reduce to a random seed in the largest connected part of the network." });
    if (Math.abs(p.rho) < 1e-9) {
      alerts.push({ level: "info", html: "Expertise is independent of network position, as in the paper. Seed choice then changes how many experts are reached, but not which kind: excess D stays near zero, and the differences in D reflect coverage." });
    } else {
      const order = [...S].sort((a, b) => Math.abs(val(a, "expertiseShift")) - Math.abs(val(b, "expertiseShift")));
      alerts.push({
        level: "warn",
        html: `Extension beyond the paper: expertise is correlated with visibility (ρ = ${fmtNum(p.rho, 1)}), so the recruited are ${val("random", "expertiseShift") > 0 ? "more" : "less"} expert than the population. At wave ${W} the distortion is smallest for ${S_SHORT[order[0]].toLowerCase()} seeds (shift ${fmtNum(val(order[0], "expertiseShift"), 2)} SD) and largest for ${S_SHORT[order[3]].toLowerCase()} seeds (${fmtNum(val(order[3], "expertiseShift"), 2)} SD). Higher coverage pulls the sample towards the population, so the ranking can change with δ and the number of waves.`,
      });
    }
    if (p.family !== "erdos-renyi" && p.family !== "small-world") alerts.push({ level: "info", html: "The distance-maximised rule is an approximation of the paper’s; for power-law networks it reaches more experts than Table 7 reports." });
    renderAlerts($("sAlerts"), alerts);
    $("seedsStatus").textContent = `Done in ${Math.round(sr.ms)} ms`;
    announce(`Seed comparison finished for ${fam}.`);
  }

  function exportSeedsCsv() {
    if (!seedsResult) return;
    const { inputs: p, results } = seedsResult;
    const keys = ["finalCoverage", "ks", "ksRandom", "excessKs", "expertiseShift", "degreeRatio", "periphery", "seedDistance", "seedDegreeRatio"];
    const rows = [["structure", "strategy"].concat(keys.flatMap((k) => [k, k + "_se"])).join(",")];
    for (const f of Object.keys(results)) {
      for (const s of M.STRATEGIES) {
        const x = results[f].strategies[s];
        rows.push([f, s].concat(keys.flatMap((k) => [Number.isFinite(x[k].mean) ? x[k].mean.toFixed(4) : "", Number.isFinite(x[k].se) ? x[k].se.toFixed(4) : ""])).join(","));
      }
    }
    rows.push("");
    rows.push(`# N=${p.N}; mean degree=${p.k}; delta=${p.deltaPct}%; seeds=${p.seeds}; waves=${p.waves}; rho=${p.rho}; ${p.networks} networks x ${p.runs} runs per strategy; random seed=${p.randomSeed}`);
    rows.push(`# Sampling Design Calculator v${M.VERSION}. Cite: ${CITATION}`);
    download(`seed-strategies-N${p.N}-w${p.waves}.csv`, rows.join("\n"), "text/csv");
  }

  /* ------------------------------------------------------------------ */
  /* Tab 3: interim analysis — size, architecture, wave plan             */
  /* ------------------------------------------------------------------ */

  let interimToken = 0;
  let interimTimer = null;
  let interimState = null;
  const MAX_PLAN_WAVES = 10;

  function scheduleInterim() {
    ["iDelta", "iWavesDone", "iTarget", "iSims", "iNmax", "iRand"].forEach((id) => num(id)); // show validation messages at once
    interimToken++; // cancel any run in progress
    clearTimeout(interimTimer);
    $("interimStatus").textContent = "Waiting…";
    interimTimer = setTimeout(renderInterim, 600);
    saveHash();
  }

  function fsRow(label, fs) {
    const st = fs.stats;
    const e = fs.estimates;
    const s = fs.jackknifeSE;
    return `<tr><td style="text-align:left;white-space:normal">${label}</td><td>${st.n}</td><td>${st.m}</td><td>${st.k}</td><td>${fmtNum(e.v1, 0)}</td><td>${fmtNum(e.v3, 0)}</td><td>${fmtNum(e.v5, 0)} <small>± ${fmtNum(s.v5, 0)}</small></td></tr>`;
  }

  function clearInterim(msg, status = "Needs data") {
    ["iTopo", "iNcal", "iKcal", "iWavesRec"].forEach((id) => ($(id).textContent = "–"));
    ["iTopoNote", "iNcalNote", "iKcalNote", "iWavesRecNote"].forEach((id) => ($(id).textContent = ""));
    ["iArchTable", "iPlanTable", "iStatsTable", "iFsTable"].forEach((id) => ($(id).innerHTML = ""));
    $("iReliability").textContent = "";
    charts.delete($("iChart"));
    $("iChart").getContext("2d").clearRect(0, 0, $("iChart").width, $("iChart").height);
    $("iLegend").innerHTML = "";
    renderAlerts($("iAlerts"), [{ level: "warn", html: msg }]);
    renderAlerts($("iFsAlerts"), []);
    $("interimStatus").textContent = status;
    interimState = null;
  }

  function renderInterim() {
    const token = ++interimToken;
    const parsed = M.parseNominations($("iNoms").value);
    const noms = parsed.nominations;
    const parseAlerts = (importNotes.interim || []).concat(parsed.warnings.slice(0, 4).map((w) => ({ level: "warn", html: esc(w) })));
    if (parsed.warnings.length > 4) parseAlerts.push({ level: "warn", html: `…and ${parsed.warnings.length - 4} more.` });
    const seedIds = $("iInitial").value.split(/[\s,;]+/).filter(Boolean);
    const validSeeds = seedIds.filter((id) => noms.has(id));
    const unknown = seedIds.filter((id) => !noms.has(id));
    if (unknown.length) parseAlerts.push({ level: "warn", html: `Seed IDs without a nomination line are ignored: ${esc(unknown.slice(0, 8).join(", "))}${unknown.length > 8 ? "…" : ""}.` });
    let nSeeds = validSeeds.length;
    if (!nSeeds) {
      nSeeds = Math.min(5, noms.size);
      parseAlerts.push({ level: "warn", html: `No seed IDs given: the analysis assumes ${nSeeds} seeds. Enter the seed IDs — the simulations recruit from the same number of seeds.` });
    }
    renderAlerts($("iParseAlerts"), parseAlerts);
    if (noms.size < 5) {
      clearInterim("Enter nomination lines for at least five respondents.");
      return;
    }
    const seedRule = $("iSeedRule").value;
    const delta = num("iDelta") / 100;
    const wavesDone = num("iWavesDone");
    const target = num("iTarget") / 100;
    const sims = num("iSims");
    const rand = num("iRand");
    const NmaxIn = num("iNmax");

    // Frank–Snijders, classic
    const fsAll = FS.frankSnijders(noms);
    const fsSeeds = validSeeds.length >= 2 ? FS.frankSnijders(FS.restrictToInitialSample(noms, validSeeds)) : null;
    $("iFsTable").innerHTML =
      `<thead><tr><th scope="col">Initial sample</th><th scope="col">n</th><th scope="col">m</th><th scope="col">k</th><th scope="col">v1</th><th scope="col">v3</th><th scope="col">v5 (± jackknife s.e.)</th></tr></thead><tbody>` +
      (fsSeeds ? fsRow("Seeds only (valid if seeds are random; very uncertain)", fsSeeds) : "") +
      fsRow("All respondents (biased low for snowball data)", fsAll) +
      "</tbody>";

    const obs = M.interimStats(noms);
    const priors = M.architecturePriors(obs, { Nmax: NmaxIn && NmaxIn > obs.distinctPeople + 10 ? NmaxIn : null });
    const alerts = [];
    if (NmaxIn !== null && NmaxIn <= obs.distinctPeople + 10) alerts.push({ level: "warn", html: `The largest plausible population must exceed the ${obs.distinctPeople} people already observed; the automatic limit (${priors.Nmax}) is used.` });
    if (nSeeds >= obs.respondents) alerts.push({ level: "warn", html: "All respondents are seeds: there are no referral data yet, so the architecture cannot be judged from recruitment." });

    const abc = M.createArchitectureABC({ observed: obs, respondents: obs.respondents, seeds: nSeeds, delta, seedRule, ...priors, sims, seed: rand });
    const t0 = performance.now();
    $("interimStatus").textContent = "Simulating architectures… 0%";
    $("iTopo").textContent = "…";
    function tickAbc() {
      if (token !== interimToken) return;
      const until = performance.now() + 40;
      let more = true;
      while (more && performance.now() < until) more = abc.step();
      if (more) {
        $("interimStatus").textContent = `Simulating architectures… ${Math.round((100 * abc.done) / abc.total)}%`;
        setTimeout(tickAbc, 0);
        return;
      }
      const r = abc.result();
      if (!r.ok) {
        clearInterim(`The simulations could not reproduce the data: ${esc(r.reason)}. Check the recruitment rate δ and the seed IDs.`, "Could not fit");
        return;
      }
      const plan = M.createWavePlan({ accepted: r.accepted, seeds: nSeeds, seedRule, delta, waves: MAX_PLAN_WAVES, runs: 3, target, seed: rand + 1, saturation: 0.05 });
      function tickPlan() {
        if (token !== interimToken) return;
        const until2 = performance.now() + 40;
        let more2 = true;
        while (more2 && performance.now() < until2) more2 = plan.step();
        if (more2) {
          $("interimStatus").textContent = "Projecting waves…";
          setTimeout(tickPlan, 0);
          return;
        }
        const pl = plan.result();
        interimState = { r, pl, obs, nSeeds, seedRule, delta, target, wavesDone };
        renderInterimResults(interimState, alerts, fsAll, fsSeeds, performance.now() - t0);
      }
      setTimeout(tickPlan, 0);
    }
    setTimeout(tickAbc, 0);
  }

  function renderInterimResults(st, alerts, fsAll, fsSeeds, ms) {
    const { r, pl, obs, nSeeds, target, wavesDone, seedRule } = st;
    const P = r.probabilities;
    const ranked = [...M.FAMILIES].sort((a, b) => P[b] - P[a]);
    $("iTopo").textContent = M.FAMILY_LABELS[r.top];
    $("iTopoNote").textContent = `probability ${fmtPct(P[r.top], 0)}; next ${M.FAMILY_LABELS[ranked[1]]} ${fmtPct(P[ranked[1]], 0)}`;
    $("iNcal").textContent = fmtInt(r.N.med);
    $("iNcalNote").textContent = `80% interval ${fmtInt(r.N.lo)}–${fmtInt(r.N.hi)}`;
    $("iKcal").textContent = fmtInt(r.k.med);
    $("iKcalNote").textContent = `observed ${fmtNum(obs.meanNoms, 1)} nominations per respondent; respondents are better connected than average`;
    const rec = pl.wavesFor80;
    if (rec) {
      $("iWavesRec").textContent = `${rec} wave${rec > 1 ? "s" : ""}`;
      $("iWavesRecNote").textContent = rec <= wavesDone ? `threshold saturation already likely after the ${wavesDone} completed` : `${rec - wavesDone} more after the ${wavesDone} completed (80% chance of ≥ ${Math.round(target * 100)}%)`;
    } else {
      $("iWavesRec").textContent = `More than ${MAX_PLAN_WAVES}`;
      $("iWavesRecNote").textContent = `the ${Math.round(target * 100)}% threshold is not reached with 80% probability within ${MAX_PLAN_WAVES} waves`;
    }

    // chart
    const W = pl.waves;
    const seedCov = nSeeds / Math.max(1, r.N.med);
    const series = [];
    for (const f of M.FAMILIES) {
      if (!pl.families[f] || pl.families[f].weight < 0.05) continue;
      series.push({ label: M.FAMILY_LABELS[f], values: [seedCov].concat(pl.families[f].coverage), color: COLORS[f], dash: DASH[f], width: 1.5, alpha: 0.6 });
    }
    series.push({ label: "10th percentile", values: [seedCov].concat(pl.lo), color: "#56616b", dash: [3, 3], width: 1.25, alpha: 0.9 });
    series.push({ label: "90th percentile", values: [seedCov].concat(pl.hi), color: "#56616b", dash: [3, 3], width: 1.25, alpha: 0.9 });
    series.push({ label: "Averaged over architectures", values: [seedCov].concat(pl.mean), color: "#182026", width: 3.5 });
    drawChart($("iChart"), { xLabels: ["Seeds"].concat(Array.from({ length: W }, (_, i) => String(i + 1))), xTitle: "Wave", yMin: 0, yMax: 1, yFormat: (v) => Math.round(v * 100) + "%", hline: target, series });
    $("iLegend").innerHTML =
      legendHtml([{ label: "Averaged over architectures", color: "#182026", thick: true }, { label: "80% range", color: "#56616b", style: "dotted" }]) +
      legendHtml(M.FAMILIES.filter((f) => pl.families[f] && pl.families[f].weight >= 0.05).map((f) => ({ label: `${M.FAMILY_LABELS[f]} (${fmtPct(P[f], 0)})`, color: COLORS[f], style: CSS_DASH[f] }))) +
      `<span><i style="border-top-color:#56616b;border-top-style:dashed"></i>Coverage threshold ${Math.round(target * 100)}%</span>`;
    $("iPlanSub").textContent = `From ${nSeeds} ${seedRule === "random" ? "random" : ""} seeds at δ = ${Math.round(st.delta * 100)}%, for the population sizes and densities consistent with the data. Threshold saturation (${Math.round(target * 100)}% coverage): wave ${pl.wavesForMean ?? `> ${W}`} on the averaged curve, wave ${rec ?? `> ${W}`} with 80% probability. Coverage saturation (every later wave adds < 5 points): wave ${pl.saturationWave ?? `> ${W - 1}`} on the averaged curve.`;

    // architecture table
    const bar = (p) => `<span style="display:inline-block;width:${Math.round(60 * p)}px;height:8px;background:var(--accent);border-radius:4px;margin-right:6px;vertical-align:middle"></span>`;
    $("iArchTable").innerHTML =
      `<thead><tr><th scope="col">Architecture</th><th scope="col">Probability</th><th scope="col">N (80% interval)</th><th scope="col">Mean degree</th></tr></thead><tbody>` +
      ranked.map((f) => {
        const b = r.byFamily[f];
        const nTxt = b.accepted >= 3 ? `${fmtInt(b.N.med)} (${fmtInt(b.N.lo)}–${fmtInt(b.N.hi)})` : "–";
        return `<tr${f === r.top ? ' class="hl"' : ""}><td>${esc(M.FAMILY_LABELS[f])}</td><td>${bar(P[f])}${fmtPct(P[f], 0)}</td><td>${nTxt}</td><td>${b.accepted >= 3 ? fmtInt(b.k) : "–"}</td></tr>`;
      }).join("") +
      `<tr><td>All, weighted</td><td></td><td>${fmtInt(r.N.med)} (${fmtInt(r.N.lo)}–${fmtInt(r.N.hi)})</td><td>${fmtInt(r.k.med)}</td></tr></tbody>`;
    let worst = null;
    for (const f of M.FAMILIES) {
      const row = r.reliability.confusion[f];
      const tot = M.FAMILIES.reduce((a, g) => a + row[g], 0);
      for (const g of M.FAMILIES) if (g !== f && tot && (!worst || row[g] / tot > worst.share)) worst = { f, g, share: row[g] / tot };
    }
    $("iReliability").innerHTML = `<b>Reliability.</b> In ${r.reliability.tested} simulated datasets of the same size and design, the most probable architecture was the true one in ${fmtPct(r.reliability.accuracy, 0)} of cases (mean probability given to the truth ${fmtPct(r.reliability.meanPTrue, 0)}).` + (worst && worst.share > 0 ? ` The most frequent confusion: ${esc(M.FAMILY_LABELS[worst.f])} read as ${esc(M.FAMILY_LABELS[worst.g])} (${fmtPct(worst.share, 0)} of those cases).` : "") + ` Based on ${r.sims} reference simulations; prior N ${fmtInt(r.priors.Nmin)}–${fmtInt(r.priors.Nmax)}, mean degree ${r.priors.kGrid[0]}–${r.priors.kGrid[r.priors.kGrid.length - 1]}.`;

    // wave-plan table
    const famCols = M.FAMILIES.filter((f) => pl.families[f] && pl.families[f].weight >= 0.05);
    let t = `<thead><tr><th scope="col">Wave</th><th scope="col">Averaged coverage</th><th scope="col">80% range</th><th scope="col">Chance ≥ ${Math.round(target * 100)}%</th>${famCols.map((f) => `<th scope="col">${esc(M.FAMILY_LABELS[f])}</th>`).join("")}</tr></thead><tbody>`;
    for (let w = 0; w < W; w++) {
      const cls = rec === w + 1 ? ' class="hl"' : "";
      t += `<tr${cls}><td>${w + 1}${w + 1 <= wavesDone ? " <small>(done)</small>" : ""}</td><td>${fmtPct(pl.mean[w])}</td><td>${fmtPct(pl.lo[w], 0)}–${fmtPct(pl.hi[w], 0)}</td><td>${fmtPct(pl.pReach[w], 0)}</td>${famCols.map((f) => `<td>${fmtPct(pl.families[f].coverage[w])}</td>`).join("")}</tr>`;
    }
    $("iPlanTable").innerHTML = t + "</tbody>";

    // statistics table
    $("iStatsTable").innerHTML =
      `<thead><tr><th scope="col">Statistic</th><th scope="col">Observed</th>${M.FAMILIES.map((f) => `<th scope="col">${esc(M.FAMILY_LABELS[f])}</th>`).join("")}</tr></thead><tbody>` +
      M.INTERIM_STATS.map((s) => `<tr><td>${esc(M.INTERIM_STAT_LABELS[s])}</td><td><b>${fmtNum(obs[s], 2)}</b></td>${M.FAMILIES.map((f) => `<td>${fmtNum(r.byFamily[f].statMedians[s], 2)}</td>`).join("")}</tr>`).join("") +
      "</tbody>";

    // alerts
    const a = [...alerts];
    if (obs.respondents < 10) a.push({ level: "warn", html: `Only ${obs.respondents} respondents: the architecture and size are very uncertain.` });
    if (r.reliability.accuracy < 0.6) a.push({ level: "warn", html: "With data of this size the architectures are hard to tell apart. Treat the probabilities as indicative and plan with the averaged curve, or repeat the analysis when more nominations are in." });
    if (P[r.top] < 0.5) a.push({ level: "info", html: "No architecture dominates, so the averaged plan is the safer guide than any single table." });
    else a.push({ level: "info", html: `Use the ${esc(M.FAMILY_LABELS[r.top].toLowerCase())} projections (the Snowball design tab, or the paper’s tables for this architecture) with N ≈ ${fmtInt(r.N.med)} and mean degree ≈ ${fmtInt(r.k.med)}; the averaged plan already accounts for the remaining uncertainty.` });
    if (r.top === "small-world" && P[r.top] >= 0.5) a.push({ level: "info", html: "The data point to a clustered small-world network, where referrals tend to stay within local communities. If you are aiming for thematic saturation, themes can look saturated before other communities are reached: seed in several communities and judge saturation within and across them (see the note in the Step-by-step guide)." });
    if (r.atUpperBound) a.push({ level: "risk", html: `The population estimate is close to the upper limit of the prior (${fmtInt(r.priors.Nmax)}). Enter a larger “largest plausible population” and run again.` });
    if (r.diedOut > 0.3 * r.attempts) a.push({ level: "warn", html: `In ${fmtPct(r.diedOut / r.attempts, 0)} of simulations recruitment stopped before reaching ${obs.respondents} respondents. Check δ, and whether respondents named all their relevant contacts.` });
    if (seedRule !== "random") a.push({ level: "info", html: "The simulations choose seeds by the same rule; field seeds only approximate such a rule, which adds uncertainty." });
    renderAlerts($("iAlerts"), a);

    const fa = [];
    if (fsSeeds && fsSeeds.stats.k === 0) fa.push({ level: "warn", html: "No seed named another seed (k = 0). The estimators then divide by 1 instead of a fraction, so the seeds-only figures are unreliable and usually far too low." });
    if (fsSeeds && fsSeeds.stats.n < 10) fa.push({ level: "warn", html: `Only ${fsSeeds.stats.n} seeds: with fewer than about 10, the seeds-only Frank–Snijders estimates are unstable and tend to be too low.` });
    if (!fsSeeds) fa.push({ level: "info", html: "Enter at least two seed IDs to compute the seeds-only estimates." });
    fa.push({ level: "info", html: `The all-respondents v5 (${fmtInt(fsAll.estimates.v5)}) compares with the simulation-calibrated median of ${fmtInt(r.N.med)}: the difference is the snowball bias of applying the estimator to referral data.` });
    renderAlerts($("iFsAlerts"), fa);

    $("interimStatus").textContent = `Done in ${fmtNum(ms / 1000, 1)} s`;
    announce(`Interim analysis finished: ${M.FAMILY_LABELS[r.top]} most likely, population about ${fmtInt(r.N.med)}.`);
  }

  function useInterimInDesign() {
    if (!interimState) return;
    const { r, pl, nSeeds, seedRule, delta, target } = interimState;
    $("dN").value = Math.min(2000, Math.max(10, Math.round(r.N.med)));
    const kTop = r.byFamily[r.top].accepted >= 3 ? r.byFamily[r.top].k : r.k.med;
    $("dK").value = Math.min(20, Math.max(2, 2 * Math.round(kTop / 2)));
    $("dDelta").value = Math.round(delta * 100);
    $("dSeeds").value = nSeeds;
    $("dSeedRule").value = seedRule;
    $("dFamily").value = r.top;
    $("dTarget").value = Math.round(target * 100);
    $("dWaves").value = Math.min(10, Math.max(pl.wavesFor80 || 10, 3));
    selectTab("design", true);
    scheduleDesign();
    announce(`Design updated: N = ${$("dN").value}, ${M.FAMILY_LABELS[r.top]}.`);
  }

  /* ------------------------------------------------------------------ */
  /* Tab 4: degree weighting                                             */
  /* ------------------------------------------------------------------ */

  function parseOutcome(s) {
    const t = String(s).trim().toLowerCase();
    if (["1", "yes", "y", "true", "t"].includes(t)) return 1;
    if (["0", "no", "n", "false", "f"].includes(t)) return 0;
    return null;
  }

  function renderBias() {
    const lines = $("bData").value.split(/\r?\n/);
    const recs = [];
    let invalid = 0;
    lines.forEach((raw, i) => {
      const line = raw.trim();
      if (!line) return;
      const parts = line.split(/[\s,;\t]+/).filter(Boolean);
      const d = Number(parts[0]);
      const o = parseOutcome(parts[1]);
      if (i === 0 && !Number.isFinite(d)) return; // header
      if (!Number.isFinite(d) || o === null) {
        invalid++;
        return;
      }
      recs.push({ degree: d, outcome: o });
    });
    const vh = M.volzHeckathorn(recs);
    const alerts = [...(importNotes.bias || [])];
    if (invalid) alerts.push({ level: "warn", html: `${invalid} line(s) could not be read (expected: degree, outcome).` });
    if (vh.excluded) alerts.push({ level: "warn", html: `${vh.excluded} respondent(s) with a reported degree of 0 or less were left out: the weighting needs at least one contact.` });
    if (vh.n && vh.n < 20) alerts.push({ level: "warn", html: `Only ${vh.n} respondents: the weighted estimate is unstable.` });
    renderAlerts($("bParseAlerts"), alerts);
    if (!vh.n) {
      ["bRaw", "bVH", "bPost", "bKnownErr"].forEach((id) => ($(id).textContent = "–"));
      $("bTable").innerHTML = "";
      $("biasStatus").textContent = "Needs data";
      return;
    }
    const priorMean = num("bPriorMean") / 100;
    const priorStrength = num("bPriorStrength");
    const known = num("bKnown");
    const post = M.betaShrinkage({ estimate: vh.vh, n: vh.n, priorMean, priorStrength });
    $("bRaw").textContent = fmtPct(vh.raw);
    $("bRawNote").textContent = `n = ${vh.n}`;
    $("bVH").textContent = fmtPct(vh.vh);
    const shift = 100 * (vh.vh - vh.raw);
    $("bVHNote").textContent = `${shift >= 0 ? "+" : ""}${fmtNum(shift, 1)} pts vs raw`;
    $("bPost").textContent = fmtPct(post.mean);
    $("bPostNote").textContent = `95% interval ${fmtPct(post.lower)}–${fmtPct(post.upper)}`;
    if (known === null) {
      $("bKnownErr").textContent = "–";
      $("bKnownNote").textContent = "no known value entered";
    } else {
      $("bKnownErr").textContent = `${fmtNum(Math.abs(100 * post.mean - known), 1)} pts`;
      $("bKnownNote").textContent = `estimate ${fmtPct(post.mean)} vs known ${known}%`;
    }
    const arith = (o) => {
      const d = recs.filter((r) => r.outcome === o && r.degree > 0).map((r) => r.degree);
      return d.length ? M.mean(d) : NaN;
    };
    $("bTable").innerHTML =
      `<thead><tr><th scope="col">Quantity</th><th scope="col">Outcome = 1</th><th scope="col">Outcome = 0</th></tr></thead><tbody>` +
      `<tr><td>Respondents</td><td>${recs.filter((r) => r.outcome === 1 && r.degree > 0).length}</td><td>${recs.filter((r) => r.outcome === 0 && r.degree > 0).length}</td></tr>` +
      `<tr><td>Harmonic mean degree (used)</td><td>${fmtNum(vh.harmonicDegreeYes, 2)}</td><td>${fmtNum(vh.harmonicDegreeNo, 2)}</td></tr>` +
      `<tr><td>Arithmetic mean degree (for comparison)</td><td>${fmtNum(arith(1), 2)}</td><td>${fmtNum(arith(0), 2)}</td></tr>` +
      `</tbody><tbody><tr><td>Respondents counted in the prior step</td><td colspan="2">${fmtInt(post.nEff)}</td></tr>` +
      `<tr><td>Prior pseudo-observations</td><td colspan="2">${priorStrength ? `${fmtNum(priorStrength, 0)} centred on ${fmtPct(priorMean, 0)}` : "none"}</td></tr></tbody>`;
    $("biasStatus").textContent = Math.abs(shift) >= 5 ? "Weighting matters" : "Small weighting effect";
    saveHash();
  }

  /* ------------------------------------------------------------------ */
  /* Tab 5: Kolmogorov–Smirnov distance                                  */
  /* ------------------------------------------------------------------ */

  const KS_SAMPLE = [0.12, -0.85, 1.4, 0.33, -0.2, 0.9, -1.1, 0.05, 0.61, -0.4, 1.05, 0.27];
  const KS_POP = [0.12, -0.85, 1.4, 0.33, -0.2, 0.9, -1.1, 0.05, 0.61, -0.4, 1.05, 0.27, -1.6, -0.95, 0.44, 1.8, -0.15, 0.72, -0.62, 0.18, -1.3, 0.38, 2.1, -0.05, 0.85, -0.33, 1.22, -0.78, 0.02, 0.55];
  let ksTimer = null;

  function appendKsRow(a = "", b = "") {
    const body = $("ksGridBody");
    const n = body.children.length + 1;
    const tr = document.createElement("tr");
    const td0 = document.createElement("td");
    td0.textContent = n;
    tr.appendChild(td0);
    [["sample", a], ["population", b]].forEach(([col, val]) => {
      const td = document.createElement("td");
      const input = document.createElement("input");
      input.inputMode = "decimal";
      input.dataset.ksColumn = col;
      input.setAttribute("aria-label", `${col === "sample" ? "Sample" : "Population"} value ${n}`);
      input.value = val;
      input.addEventListener("input", scheduleKs);
      input.addEventListener("paste", handleKsPaste);
      td.appendChild(input);
      tr.appendChild(td);
    });
    body.appendChild(tr);
  }

  function initKsGrid() {
    const rows = Math.max(KS_SAMPLE.length, KS_POP.length) + 2;
    for (let i = 0; i < rows; i++) appendKsRow(KS_SAMPLE[i] ?? "", KS_POP[i] ?? "");
  }

  function handleKsPaste(e) {
    const text = e.clipboardData && e.clipboardData.getData("text");
    if (!text || (!text.includes("\t") && !text.includes("\n"))) return;
    e.preventDefault();
    const body = $("ksGridBody");
    const startRow = Array.from(body.children).indexOf(e.currentTarget.closest("tr"));
    const startCol = e.currentTarget.dataset.ksColumn === "population" ? 1 : 0;
    const rows = text.replace(/\r/g, "").replace(/\n+$/, "").split("\n").map((r) => r.split("\t"));
    while (body.children.length < startRow + rows.length) appendKsRow();
    rows.forEach((cols, ro) => cols.forEach((val, co) => {
      const c = startCol + co;
      if (c > 1) return;
      body.children[startRow + ro].querySelector(`[data-ks-column="${c === 0 ? "sample" : "population"}"]`).value = val.trim();
    }));
    scheduleKs();
  }

  function ksColumn(col) {
    const vals = [];
    let bad = 0;
    $("ksGridBody").querySelectorAll(`[data-ks-column="${col}"]`).forEach((inp) => {
      const t = inp.value.trim().replace(",", ".");
      if (!t) return;
      const v = Number(t);
      if (Number.isFinite(v)) vals.push(v);
      else bad++;
    });
    return { vals, bad };
  }

  function scheduleKs() {
    clearTimeout(ksTimer);
    ksTimer = setTimeout(renderKs, 200);
    saveHash();
  }

  function renderKs() {
    const s = ksColumn("sample");
    const pop = ksColumn("population");
    const alerts = [...(importNotes.ks || [])];
    if (s.bad || pop.bad) alerts.push({ level: "warn", html: `${s.bad + pop.bad} cell(s) are not numbers and were ignored.` });
    $("ksSizes").textContent = `${s.vals.length} / ${pop.vals.length}`;
    if (s.vals.length < 2 || pop.vals.length < 2) {
      ["ksD", "ksDRest", "ksP"].forEach((id) => ($(id).textContent = "–"));
      alerts.push({ level: "warn", html: "Enter at least two values in each column." });
      renderAlerts($("ksAlerts"), alerts);
      $("ksStatus").textContent = "Needs data";
      return;
    }
    const d = M.ksDistance(s.vals, pop.vals);
    $("ksD").textContent = fmtNum(d, 3);
    let p;
    let fromPop = $("ksFromPop").checked;
    if (fromPop) {
      const rem = M.multisetRemainder(pop.vals, s.vals);
      if (!rem.isSubset) {
        alerts.push({ level: "risk", html: "Some sample values do not occur in the population column (or occur more often), so the sample cannot be part of this population as entered. Check the data or untick the box; the independent-samples test is shown instead." });
        fromPop = false;
      } else {
        const draws = num("ksDraws");
        const mc = M.ksMonteCarlo(s.vals, pop.vals, draws, M.makeRng(12345));
        p = mc.p;
        const f = s.vals.length / pop.vals.length;
        $("ksDRest").textContent = rem.remainder.length >= 1 ? fmtNum(M.ksDistance(s.vals, rem.remainder), 3) : "–";
        $("ksDRestNote").textContent = `${fmtPct(f, 0)} of the population recruited`;
        $("ksPNote").textContent = `vs ${draws} random subsets of ${s.vals.length}`;
        if (f >= 0.8) alerts.push({ level: "info", html: `With ${fmtPct(f, 0)} of the population recruited, D is necessarily small whatever the recruitment process.` });
      }
    }
    if (!fromPop) {
      p = M.ksPValueIndependent(d, s.vals.length, pop.vals.length);
      $("ksDRest").textContent = "–";
      $("ksDRestNote").textContent = "only when the sample is part of the population";
      $("ksPNote").textContent = "asymptotic, independent samples";
    }
    $("ksP").textContent = p < 0.001 ? "< 0.001" : fmtNum(p, 3);
    alerts.push(
      p < 0.05
        ? { level: "warn", html: `The sample’s distribution departs from the population’s more than ${fromPop ? "random subsets of the same size" : "independent samples"} usually do (p = ${fmtNum(p, 3)}).` }
        : { level: "info", html: `No evidence that the sample’s distribution departs from the population’s more than ${fromPop ? "a random subset of the same size" : "an independent sample"} would (p = ${fmtNum(p, 3)}).` }
    );
    renderAlerts($("ksAlerts"), alerts);
    $("ksStatus").textContent = p < 0.05 ? "Departure detected" : "No departure detected";
  }

  /* ------------------------------------------------------------------ */
  /* Spreadsheet import and templates                                    */
  /* ------------------------------------------------------------------ */

  const importNotes = { interim: null, ks: null, bias: null };
  const TEMPLATES = {
    interim: ["respondent_id,seed,wave,nominee_1,nominee_2,nominee_3,nominee_4", "R001,yes,0,R004,R007,R009,", "R002,yes,0,R004,R011,,", "R004,,1,R001,R002,R012,R015", "R007,,1,R001,R016,,"],
    ks: ["expert_id,value,recruited", "E001,12,yes", "E002,7,no", "E003,15,yes", "E004,3,no", "E005,9,yes"],
    bias: ["respondent_id,degree,outcome", "R001,4,1", "R002,9,0", "R003,2,1", "R004,6,0"],
  };
  const TEMPLATE_NAMES = { interim: "interim_nominations_template.csv", ks: "distribution_check_template.csv", bias: "degree_weighting_template.csv" };

  function setKsColumns(sample, population) {
    const body = $("ksGridBody");
    body.innerHTML = "";
    const rows = Math.max(sample.length, population.length) + 2;
    for (let i = 0; i < rows; i++) appendKsRow(sample[i] ?? "", population[i] ?? "");
  }

  async function importSpreadsheet(input, kind) {
    const file = input.files && input.files[0];
    if (!file) return;
    const S = window.PESTSheets;
    const target = { interim: "iParseAlerts", ks: "ksAlerts", bias: "bParseAlerts" }[kind];
    try {
      const sheets = await S.readSpreadsheet(file);
      if (kind === "interim") {
        const sh = S.pickSheet(sheets, /nomin|interim|wave/i);
        const r = S.toNominations(sh.rows);
        if (!r.respondents) throw new Error("No respondents found in the sheet.");
        $("iNoms").value = r.text;
        if (r.seeds.length) $("iInitial").value = r.seeds.join(", ");
        $("iNomsHelp").textContent = `Imported from ${file.name}.`;
        importNotes.interim = [{ level: "info", html: `Imported ${r.respondents} respondents and ${r.nominations} nominations from “${esc(file.name)}” (sheet “${esc(sh.name)}”, ${esc(r.format)})${r.seeds.length ? `; ${r.seeds.length} seeds marked` : ""}.` }].concat(r.warnings.map((w) => ({ level: "warn", html: esc(w) })));
        scheduleInterim();
      } else if (kind === "ks") {
        const sh = S.pickSheet(sheets, /distribution|ks|check/i);
        const r = S.toDistribution(sh.rows);
        if (r.sample.length < 2 || r.population.length < 2) throw new Error("Could not find at least two sample values and two population values in the sheet.");
        setKsColumns(r.sample, r.population);
        $("ksFromPop").checked = true;
        importNotes.ks = [{ level: "info", html: `Imported ${r.sample.length} sample and ${r.population.length} population values from “${esc(file.name)}” (sheet “${esc(sh.name)}”, ${esc(r.format)}).` }].concat(r.warnings.map((w) => ({ level: "warn", html: esc(w) })));
        renderKs();
      } else {
        const sh = S.pickSheet(sheets, /degree|weight|bias/i);
        const r = S.toDegreeOutcome(sh.rows);
        if (!r.n) throw new Error("No degree/outcome rows found in the sheet.");
        $("bData").value = r.text;
        importNotes.bias = [{ level: "info", html: `Imported ${r.n} respondents from “${esc(file.name)}” (sheet “${esc(sh.name)}”).` }].concat(r.warnings.map((w) => ({ level: "warn", html: esc(w) })));
        renderBias();
      }
      announce(`Imported ${file.name}.`);
    } catch (e) {
      renderAlerts($(target), [{ level: "risk", html: `Could not import “${esc(file.name)}”: ${esc(e.message || e)}` }]);
    }
    input.value = "";
  }

  /* ------------------------------------------------------------------ */
  /* Step-by-step guide                                                  */
  /* ------------------------------------------------------------------ */

  const GUIDE_KEY = "pestSnowballGuide";
  function updateGuide(save) {
    const cbs = Array.from(document.querySelectorAll(".stage-done"));
    const done = cbs.filter((c) => c.checked).length;
    $("guideStatus").textContent = `${done} of ${cbs.length} stages done`;
    $("guideProgress").style.width = `${(100 * done) / cbs.length}%`;
    cbs.forEach((c) => c.closest(".stage").classList.toggle("done", c.checked));
    if (save) {
      const s = {};
      cbs.forEach((c) => (s[c.dataset.stage] = c.checked));
      try {
        localStorage.setItem(GUIDE_KEY, JSON.stringify(s));
      } catch (e) {
        /* storage unavailable: ticks last for this visit only */
      }
    }
  }
  function loadGuide() {
    let s = {};
    try {
      s = JSON.parse(localStorage.getItem(GUIDE_KEY) || "{}") || {};
    } catch (e) {
      s = {};
    }
    document.querySelectorAll(".stage-done").forEach((cb) => {
      cb.checked = !!s[cb.dataset.stage];
      cb.addEventListener("change", () => updateGuide(true));
    });
    updateGuide(false);
  }

  /* ------------------------------------------------------------------ */
  /* Design effect (supplement). Not part of the published method: this  */
  /* page reads its own inputs only and writes to nothing else.          */
  /* ------------------------------------------------------------------ */

  const DE_ROWS = [1, 1.5, 2, 2.33, 3, 4];

  function initDeffPresets() {
    $("dePresets").innerHTML =
      "<span>From the literature:</span>" +
      DE.PRESETS.map((pr) => `<button class="btn" type="button" data-d="${pr.value}" aria-pressed="false" title="${esc(pr.source)}">D = ${esc(pr.label)}</button>`).join("");
    $("dePresets").querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        $("deD").value = b.dataset.d;
        renderDeff();
      })
    );
  }

  function degreesFromText(text) {
    const vals = [];
    let bad = 0;
    text.split(/[\s,;]+/).forEach((t) => {
      if (!t) return;
      const v = Number(t);
      if (Number.isFinite(v)) vals.push(v);
      else bad++;
    });
    return { vals, bad };
  }

  function renderDeff() {
    const N = num("deN");
    const z = Number($("deConf").value);
    const E = num("deMoe") / 100;
    const p = num("deP") / 100;
    const resp = num("deResp") / 100;
    const D = num("deD");
    const achieved = num("deAchieved");
    const confLabel = $("deConf").selectedOptions[0].textContent;
    const r = DE.correctedSampleSize({ N, z, E, p, deff: D });
    const inv = (n) => Math.ceil(n / resp - 1e-9);
    $("deM1").textContent = fmtInt(r.nMethod);
    $("deM1Note").textContent = `completed responses (Section 2.6); ${fmtInt(inv(r.nMethod))} invitations`;
    $("deM2").textContent = fmtInt(r.n);
    $("deM2Note").textContent = `completed responses at D = ${fmtNum(D, 2)}; ${fmtInt(inv(r.n))} invitations`;
    const match = DE.PRESETS.find((pr) => Math.abs(pr.value - D) < 1e-9);
    $("dePresets").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(Math.abs(Number(b.dataset.d) - D) < 1e-9)));
    $("dePresetNote").textContent = match ? `D = ${match.label} — ${match.source}.` : "A value of your own: state its source when you report it.";

    if (achieved) {
      const nEff = DE.effectiveSampleSize(achieved, D);
      const e1 = DE.marginOfError({ N, n: Math.min(achieved, N), z, p, deff: 1 });
      const eD = DE.marginOfError({ N, n: Math.min(achieved, N), z, p, deff: D });
      const dMax = DE.maxDesignEffect({ N, n: Math.min(achieved, N), z, E, p });
      $("deM3").textContent = fmtNum(nEff, 1);
      $("deM3Note").textContent = `${fmtInt(achieved)} responses ÷ D = ${fmtNum(D, 2)}`;
      $("deM4").textContent = `±${fmtNum(100 * eD, 1)} pts`;
      $("deM4Note").textContent = `±${fmtNum(100 * e1, 1)} pts without a design effect; ±${fmtNum(100 * E, 1)} holds up to D = ${Number.isFinite(dMax) ? fmtNum(dMax, 2) : "any"}`;
    } else {
      ["deM3", "deM4"].forEach((id) => ($(id).textContent = "–"));
      $("deM3Note").textContent = $("deM4Note").textContent = "enter the responses achieved";
    }

    const rows = [...new Set([...DE_ROWS, Math.round(D * 100) / 100])].sort((a, b) => a - b);
    $("deTable").innerHTML =
      `<thead><tr><th scope="col">Design effect D</th><th scope="col">Completed responses</th><th scope="col">Invitations</th><th scope="col">Effective sample (n ÷ D)</th><th scope="col">Extra responses</th></tr></thead><tbody>` +
      rows
        .map((d) => {
          const c = DE.correctedSampleSize({ N, z, E, p, deff: d });
          const lbl = d === 1 ? "1 (published method)" : fmtNum(d, 2);
          const hl = Math.abs(d - D) < 1e-9 ? ' class="hl"' : "";
          return `<tr${hl}><td>${lbl}</td><td>${fmtInt(c.n)}</td><td>${fmtInt(inv(c.n))}${inv(c.n) > N ? " (exceeds N)" : ""}</td><td>${fmtNum(c.n / d, 1)}</td><td>${c.n === c.nMethod ? "–" : "+" + fmtInt(c.n - c.nMethod)}</td></tr>`;
        })
        .join("") +
      "</tbody>";

    const alerts = [];
    if (r.n >= N) alerts.push({ level: "warn", html: `At D = ${fmtNum(D, 2)} the requirement equals the whole population: only a census meets it, and even a census of a referral sample does not remove the dependence between respondents.` });
    if (inv(r.n) > N) alerts.push({ level: "risk", html: `At a ${fmtNum(100 * resp, 0)}% response rate, ${fmtInt(r.n)} completed responses need ${fmtInt(inv(r.n))} invitations — more than the ${fmtInt(N)} experts in the population.` });
    alerts.push({ level: "info", html: `In a population of ${fmtInt(N)}, D = ${fmtNum(D, 2)} raises the requirement from ${fmtInt(r.nMethod)} to ${fmtInt(r.n)}, not to ${fmtInt(Math.min(N, Math.ceil(r.nMethod * D - 1e-9)))}: the finite population correction is applied after the design effect.` });
    alerts.push({ level: "info", html: "This page is a supplement. The Sample size, Snowball design and Degree weighting pages follow the published method and use no design effect." });
    renderAlerts($("deAlerts"), alerts);

    // Kish components
    const deg = degreesFromText($("deDegrees").value);
    const w = DE.weightingDeffFromDegrees(deg.vals);
    const dc = DE.clusteringDeff(num("deB"), num("deRho"));
    $("deDegrees-msg").textContent = (deg.bad ? `${deg.bad} entr${deg.bad === 1 ? "y" : "ies"} not a number, ignored. ` : "") + (w.excluded ? `${w.excluded} degree(s) of 0 or less left out.` : "");
    $("deW").textContent = Number.isFinite(w.deff) ? fmtNum(w.deff, 2) : "–";
    $("deWNote").textContent = Number.isFinite(w.deff) ? `${w.n} respondents, weights 1/degree` : "enter at least two degrees";
    $("deC").textContent = fmtNum(dc, 2);
    $("deCNote").textContent = `b = ${fmtNum(num("deB"), 1)}, ρ = ${fmtNum(num("deRho"), 2)}`;
    const k = DE.combinedDeff(w.deff, dc);
    $("deK").textContent = fmtNum(k, 2);
    $("deKNote").textContent = Number.isFinite(w.deff) ? "weighting × clustering" : "clustering only (no degrees entered)";
    $("deApply").dataset.value = String(Math.round(Math.max(1, k) * 100) / 100);
    $("deffStatus").textContent = `Supplement · D = ${fmtNum(D, 2)}`;
    saveHash();
  }

  function copySampleToDeff() {
    [["ssN", "deN"], ["ssConf", "deConf"], ["ssMoe", "deMoe"], ["ssP", "deP"], ["ssResp", "deResp"]].forEach(([a, b]) => ($(b).value = $(a).value));
    renderDeff();
  }

  function useBiasDegrees() {
    const degs = [];
    $("bData").value.split(/\r?\n/).forEach((line, i) => {
      const parts = line.trim().split(/[\s,;\t]+/).filter(Boolean);
      if (!parts.length) return;
      const d = Number(parts[0]);
      if (Number.isFinite(d)) degs.push(d);
    });
    $("deDegrees").value = degs.join(", ");
    renderDeff();
  }

  /* ------------------------------------------------------------------ */
  /* Wiring                                                              */
  /* ------------------------------------------------------------------ */

  function on(ids, evt, fn) {
    ids.forEach((id) => $(id).addEventListener(evt, fn));
  }

  on(["ssN", "ssConf", "ssMoe", "ssP", "ssResp", "ssTarget", "ssAttained", "ssSensMin", "ssSensMax"], "input", renderSample);
  $("ssSensParam").addEventListener("change", resetSensRange);
  on(["dN", "dK", "dDelta", "dSeeds", "dWaves", "dTarget", "dSat", "dMoe", "dNets", "dRuns", "dRand"], "input", scheduleDesign);
  on(["dSeedRule", "dConf", "dFamily"], "change", scheduleDesign);
  on(["sN", "sK", "sDelta", "sSeeds", "sWaves", "sRho", "sNets", "sRuns", "sRand"], "input", scheduleSeeds);
  $("sAll").addEventListener("change", scheduleSeeds);
  $("sFamily").addEventListener("change", onSeedFamilyChange);
  $("sExportCsv").addEventListener("click", exportSeedsCsv);
  on(["iNoms", "iInitial", "iDelta", "iWavesDone", "iTarget", "iSims", "iNmax", "iRand"], "input", scheduleInterim);
  $("iSeedRule").addEventListener("change", scheduleInterim);
  on(["bData", "bPriorMean", "bPriorStrength", "bKnown"], "input", renderBias);
  on(["ksDraws"], "input", scheduleKs);
  on(["deN", "deMoe", "deP", "deResp", "deD", "deAchieved", "deDegrees", "deB", "deRho"], "input", renderDeff);
  $("deConf").addEventListener("change", renderDeff);
  $("deCopy").addEventListener("click", copySampleToDeff);
  $("deUseBias").addEventListener("click", useBiasDegrees);
  $("deApply").addEventListener("click", (e) => {
    $("deD").value = e.currentTarget.dataset.value || "1";
    renderDeff();
  });
  $("ksFromPop").addEventListener("change", renderKs);
  $("ksAddRows").addEventListener("click", () => {
    for (let i = 0; i < 5; i++) appendKsRow();
  });
  $("iUseN").addEventListener("click", useInterimInDesign);
  $("iFile").addEventListener("change", (e) => importSpreadsheet(e.currentTarget, "interim"));
  $("ksFile").addEventListener("change", (e) => importSpreadsheet(e.currentTarget, "ks"));
  $("bFile").addEventListener("change", (e) => importSpreadsheet(e.currentTarget, "bias"));
  [["iTplCsv", "interim"], ["ksTplCsv", "ks"], ["bTplCsv", "bias"]].forEach(([id, kind]) =>
    $(id).addEventListener("click", () => download(TEMPLATE_NAMES[kind], TEMPLATES[kind].join("\n") + "\n", "text/csv"))
  );
  $("iNoms").addEventListener("input", () => (importNotes.interim = null));
  $("bData").addEventListener("input", () => (importNotes.bias = null));
  $("ksGridBody").addEventListener("input", () => (importNotes.ks = null));
  loadGuide();
  $("dExportJson").addEventListener("click", exportDesignJson);
  $("dExportCsv").addEventListener("click", exportDesignCsv);
  $("dCopyLink").addEventListener("click", (e) => {
    saveHash();
    setTimeout(() => copyText(location.href, e.currentTarget), 250);
  });
  $("copyCite").addEventListener("click", (e) => copyText(CITATION, e.currentTarget));
  $("copyBib").addEventListener("click", (e) => copyText($("citeBib").textContent, e.currentTarget));
  document.querySelectorAll(".app-version").forEach((el) => (el.textContent = M.VERSION));

  const startTab = loadHash();
  hashReady = true;
  selectTab(startTab || "guide");
  renderSample();
  initKsGrid();
  renderKs();
  renderBias();
  initDeffPresets();
  renderDeff();
  renderInterim();
  runDesign();
  setTimeout(runSeeds, 50);
})();
