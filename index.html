
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <!-- Stand-alone page: the browser is told not to let it open network connections, submit forms, or load images, fonts, frames, workers or plugins from elsewhere. Data stay in the browser. -->
  <meta http-equiv="Content-Security-Policy" content="connect-src 'none'; form-action 'none'; object-src 'none'; frame-src 'none'; worker-src 'none'; media-src 'none'; font-src 'none'; manifest-src 'none'; img-src data: blob:; base-uri 'none'">
  <link rel="icon" href="data:,">
  <title>Sampling Design Calculator — PEST Snowball</title>
  <meta name="description" content="Planning tool for snowball (peer-nomination) samples of experts, implementing Christopoulos, Jose & Campi (2026), PLOS One.">
  <style>
    :root {
      --ink: #182026;
      --muted: #56616b;
      --line: #d9e1e7;
      --panel: #f7f9fb;
      --accent: #147c74;
      --ok: #1c7c45;
      --warn: #8a5300;
      --risk: #b42318;
      --white: #ffffff;
      --c-er: #3f6ea8;
      --c-pl: #b54433;
      --c-sf: #147c74;
      --c-sw: #8a5300;
    }
    * { box-sizing: border-box; }
    body { margin: 0; color: var(--ink); background: #edf2f5; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; line-height: 1.45; }
    button, input, select, textarea { font: inherit; }
    a { color: var(--accent); }
    .app { min-height: 100vh; display: grid; grid-template-columns: 256px minmax(0, 1fr); }
    aside { background: #16242a; color: #eef5f6; padding: 28px 20px; border-right: 1px solid #0f1a1f; }
    .brand { display: grid; gap: 8px; margin-bottom: 28px; }
    .brand strong { font-size: 20px; line-height: 1.1; }
    .brand span { color: #abc2c8; font-size: 13px; }
    .tabs { display: grid; gap: 8px; }
    .tab-button { width: 100%; display: flex; align-items: center; gap: 10px; border: 1px solid transparent; border-radius: 8px; padding: 10px 12px; color: #d7e6e8; background: transparent; cursor: pointer; text-align: left; }
    .tab-button[aria-selected="true"] { border-color: #4c6d73; background: #21363d; color: #fff; }
    .tab-button:focus-visible { outline: 3px solid #7fc6bf; outline-offset: 1px; }
    .tab-button svg { width: 18px; height: 18px; stroke-width: 2; flex: 0 0 auto; }
    .side-note { margin-top: 24px; font-size: 12px; color: #abc2c8; }
    .side-note a { color: #cfe6e3; }
    main { padding: 28px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 18px; align-content: start; min-width: 0; }
    .topbar { display: flex; justify-content: space-between; align-items: end; gap: 16px; flex-wrap: wrap; }
    h1 { margin: 0; font-size: clamp(24px, 3vw, 32px); line-height: 1.08; }
    .lede { max-width: 820px; margin: 8px 0 0; color: var(--muted); }
    .status-pill { display: inline-flex; align-items: center; gap: 8px; min-height: 36px; padding: 7px 11px; border: 1px solid var(--line); border-radius: 8px; background: var(--white); color: var(--muted); white-space: nowrap; }
    .layout { display: grid; grid-template-columns: minmax(0, 420px) minmax(0, 1fr); gap: 18px; align-items: start; }
    .panel { background: var(--white); border: 1px solid var(--line); border-radius: 8px; box-shadow: 0 16px 36px rgba(31, 48, 57, 0.08); min-width: 0; }
    .panel header { padding: 16px 18px 8px; border-bottom: 1px solid var(--line); }
    .panel h2, .panel h3 { margin: 0; font-size: 17px; }
    .panel header p { margin: 6px 0 0; color: var(--muted); font-size: 13px; }
    .form-grid { padding: 16px 18px 18px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
    label { display: grid; gap: 6px; color: var(--muted); font-size: 13px; }
    input, select, textarea { width: 100%; min-height: 38px; border: 1px solid #c8d3da; border-radius: 6px; background: #fff; color: var(--ink); padding: 8px 10px; }
    textarea { min-height: 180px; resize: vertical; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12.5px; }
    input[type="checkbox"] { width: auto; min-height: 0; }
    input[type="range"] { padding: 0; }
    input:focus, select:focus, textarea:focus, button:focus-visible { outline: 3px solid rgba(20, 124, 116, 0.25); outline-offset: 1px; }
    .field-msg { color: var(--warn); font-size: 12px; min-height: 0; }
    .field-msg:empty { display: none; }
    .full { grid-column: 1 / -1; }
    .check { display: flex; gap: 8px; align-items: center; color: var(--ink); }
    .results { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-bottom: 18px; }
    .metric { min-height: 112px; background: var(--white); border: 1px solid var(--line); border-radius: 8px; padding: 14px; display: grid; align-content: space-between; min-width: 0; }
    .metric span { color: var(--muted); font-size: 12px; }
    .metric strong { font-size: clamp(20px, 2.6vw, 28px); line-height: 1.05; margin-top: 10px; overflow-wrap: break-word; hyphens: auto; }
    .metric strong.text { font-size: clamp(16px, 1.6vw, 19px); line-height: 1.2; }
    .metric em { color: var(--muted); font-size: 12px; font-style: normal; }
    .chart-wrap { padding: 14px 16px 10px; }
    canvas { display: block; width: 100%; height: 300px; }
    .legend { display: flex; flex-wrap: wrap; gap: 6px 16px; padding: 0 16px 14px; font-size: 12.5px; color: var(--muted); }
    .legend span { display: inline-flex; align-items: center; gap: 6px; }
    .legend i { display: inline-block; width: 26px; height: 0; border-top-width: 3px; border-top-style: solid; }
    .grid2 { margin-top: 18px; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 18px; }
    .body { padding: 14px 18px 18px; }
    .note { color: var(--muted); font-size: 13px; padding: 0 18px 16px; margin: 0; }
    .body .note { padding: 0; margin-top: 10px; }
    .callout { border: 1px solid #c8d3da; border-radius: 8px; background: var(--panel); padding: 12px 14px; display: grid; gap: 6px; }
    .callout strong { font-size: 20px; line-height: 1.15; }
    .callout span { color: var(--muted); font-size: 13px; }
    .alerts { display: grid; gap: 8px; }
    .alert { border-left: 4px solid var(--warn); background: #fff8ec; padding: 8px 12px; border-radius: 4px; font-size: 13px; }
    .alert.risk { border-color: var(--risk); background: #fdf0ee; }
    .alert.info { border-color: var(--accent); background: #eef7f6; }
    table.data { width: 100%; border-collapse: collapse; font-size: 13px; }
    table.data th, table.data td { border-bottom: 1px solid var(--line); padding: 6px 8px; text-align: right; white-space: nowrap; }
    table.data th:first-child, table.data td:first-child { text-align: left; }
    table.data th { color: var(--muted); font-weight: 600; background: var(--panel); }
    table.data tr.hl td { background: #eef7f6; font-weight: 600; }
    table.data .hlc { background: #eef7f6; font-weight: 600; }
    table.data tfoot td { color: var(--muted); }
    table.data small { color: var(--muted); font-weight: 400; }
    .table-wrap { overflow-x: auto; }
    .crit { display: grid; gap: 6px; font-size: 13.5px; }
    .crit div { display: flex; gap: 8px; align-items: baseline; }
    .crit b { min-width: 22px; text-align: center; }
    .yes { color: var(--ok); }
    .no { color: var(--risk); }
    .btn-row { display: flex; gap: 8px; flex-wrap: wrap; }
    .btn { min-height: 34px; border: 1px solid #c8d3da; border-radius: 6px; background: #fff; color: var(--ink); padding: 6px 12px; cursor: pointer; }
    .btn.primary { background: var(--accent); border-color: var(--accent); color: #fff; }
    .acknowledgement { padding: 14px 18px; color: var(--muted); font-size: 13px; background: var(--white); border: 1px solid var(--line); border-radius: 8px; }
    .acknowledgement strong { color: var(--ink); }
    .excel-widget { grid-column: 1 / -1; border: 1px solid var(--line); border-radius: 8px; overflow: hidden; background: #fff; }
    .excel-toolbar { display: flex; gap: 8px; justify-content: space-between; align-items: center; padding: 10px; border-bottom: 1px solid var(--line); background: var(--panel); color: var(--muted); font-size: 13px; }
    .excel-table-wrap { overflow: auto; max-height: 360px; }
    .excel-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 13px; }
    .excel-table th, .excel-table td { border: 1px solid var(--line); padding: 0; background: #fff; }
    .excel-table th { height: 34px; background: #edf2f5; color: var(--muted); font-weight: 600; text-align: left; padding: 7px 9px; }
    .excel-table th:first-child, .excel-table td:first-child { width: 46px; text-align: center; color: var(--muted); background: #f7f9fb; }
    .excel-table input { min-height: 34px; border: 0; border-radius: 0; padding: 6px 8px; }
    .prose { padding: 16px 18px 18px; font-size: 14px; }
    .prose h3 { font-size: 15px; margin: 18px 0 6px; }
    .prose h3:first-child { margin-top: 0; }
    .prose ul { padding-left: 20px; margin: 6px 0; }
    .prose li { margin: 4px 0; }
    pre.cite { white-space: pre-wrap; background: var(--panel); border: 1px solid var(--line); border-radius: 6px; padding: 10px 12px; font-size: 12.5px; }
    .privacy-note { margin: 0; display: flex; gap: 10px; align-items: flex-start; font-size: 12.5px; line-height: 1.5; color: var(--ink); background: #f1f5f8; border: 1px solid var(--line); border-left: 4px solid #56616b; border-radius: 6px; padding: 9px 12px; }
    .sat-defs p { margin: 0 0 8px; }
    .sat-now { margin-top: 10px !important; padding: 8px 10px; background: #eef7f6; border-left: 4px solid var(--accent); border-radius: 4px; }
    .sat-now:empty { display: none; }
    .privacy-note svg { flex: 0 0 auto; margin-top: 2px; color: #56616b; }
    details.method { background: var(--white); border: 1px solid var(--line); border-radius: 8px; }
    details.method > summary { cursor: pointer; padding: 12px 18px; font-weight: 600; color: var(--ink); list-style: none; display: flex; gap: 10px; align-items: center; }
    details.method > summary::-webkit-details-marker { display: none; }
    details.method > summary::before { content: "▸"; color: var(--accent); }
    details.method[open] > summary::before { content: "▾"; }
    details.method > summary .tag { font-weight: 500; font-size: 12px; border: 1px solid var(--line); border-radius: 999px; padding: 2px 8px; color: var(--muted); }
    details.method > summary .tag.bayes { border-color: var(--accent); color: var(--accent); }
    details.method .prose { padding-top: 0; }
    details.method ol.refs, .refs { font-size: 13px; color: var(--muted); padding-left: 18px; overflow-wrap: anywhere; }
    .file-btn { position: relative; overflow: hidden; display: inline-flex; align-items: center; }
    .file-btn input[type=file] { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
    .stages { display: grid; gap: 14px; }
    .supp-badge { display: inline-block; vertical-align: middle; margin-left: 8px; font-size: 12px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; color: #6b4e00; background: #fff4d6; border: 1px solid #e8cf86; border-radius: 999px; padding: 3px 10px; }
    .supp-banner { margin: 0 0 16px; padding: 10px 14px; border: 1px solid #e8cf86; border-left: 5px solid #c79a1c; border-radius: 8px; background: #fffaf0; font-size: 14px; line-height: 1.5; }
    .preset-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; font-size: 13px; color: var(--muted); }
    .preset-row .btn { min-height: 30px; padding: 4px 10px; }
    .preset-row .btn[aria-pressed="true"] { border-color: var(--accent); background: #eef7f6; font-weight: 600; }
    .tab-button .supp { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: #8a6a10; margin-left: 4px; }
    .guide-note { background: var(--white); border: 1px solid var(--line); border-left: 5px solid var(--accent); border-radius: 8px; padding: 14px 18px; }
    .guide-note.thematic { border-left-color: var(--c-sw); }
    .guide-note h3 { margin: 0 0 6px; font-size: 16px; }
    .guide-note p, .guide-note ul { margin: 0 0 8px; font-size: 14px; line-height: 1.55; }
    .guide-note ul { padding-left: 20px; }
    .guide-note .kicker { display: inline-block; font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--accent); margin-bottom: 4px; }
    .guide-note.thematic .kicker { color: var(--c-sw); }
    .stage { display: grid; grid-template-columns: 54px minmax(0, 1fr); gap: 14px; background: var(--white); border: 1px solid var(--line); border-radius: 8px; padding: 16px 18px; }
    .stage .badge { width: 44px; height: 44px; border-radius: 50%; background: #16242a; color: #fff; display: grid; place-items: center; font-weight: 700; font-size: 18px; }
    .stage.done .badge { background: var(--ok); }
    .stage h3 { margin: 0 0 4px; font-size: 17px; }
    .stage .sub { color: var(--muted); font-size: 13px; margin: 0 0 8px; }
    .stage dl { display: grid; grid-template-columns: 120px minmax(0, 1fr); gap: 4px 12px; margin: 8px 0; font-size: 14px; }
    .stage dt { color: var(--muted); font-weight: 600; }
    .stage dd { margin: 0; }
    .stage .btn-row { margin-top: 8px; }
    .progress { height: 8px; border-radius: 999px; background: #e3e9ee; overflow: hidden; }
    .progress span { display: block; height: 100%; background: var(--ok); width: 0; }
    @media (max-width: 620px) { .stage { grid-template-columns: 1fr; } .stage dl { grid-template-columns: 1fr; } }
    footer.app-footer { color: var(--muted); font-size: 12px; border-top: 1px solid var(--line); padding-top: 12px; }
    .tab-view { display: none; }
    .tab-view.active { display: block; }
    .tab-view > * + * { margin-top: 18px; }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
    @media (max-width: 1020px) {
      .app { grid-template-columns: minmax(0, 1fr); }
      aside { padding: 12px 14px; min-width: 0; }
      .brand { margin-bottom: 10px; }
      .brand span, .side-note { display: none; }
      .tabs { display: flex; overflow-x: auto; gap: 6px; padding-bottom: 4px; }
      .tab-button { width: auto; white-space: nowrap; padding: 8px 10px; }
      .tab-button svg { display: none; }
      .layout, .grid2 { grid-template-columns: minmax(0, 1fr); }
      .results { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 620px) {
      main { padding: 16px; }
      .form-grid { grid-template-columns: 1fr; }
      .results { grid-template-columns: minmax(0, 1fr); }
      canvas { height: 240px; }
    }
    @media print {
      aside, .btn-row, .status-pill { display: none; }
      .app { grid-template-columns: 1fr; }
      .tab-view { display: block !important; page-break-after: always; }
    }
  </style>
</head>
<body>
<div class="app">
  <aside>
    <div class="brand">
      <strong>Sampling Design Calculator</strong>
      <span>Snowball designs for expert surveys — implements Christopoulos, Jose &amp; Campi (2026), <em>PLOS One</em></span>
    </div>
    <nav class="tabs" role="tablist" aria-label="Calculator sections">
      <button class="tab-button" type="button" role="tab" id="tab-guide" aria-controls="guide" data-tab="guide">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M9 6h11"/><path d="M9 12h11"/><path d="M9 18h11"/><path d="m3 6 1.5 1.5L7 5"/><path d="m3 12 1.5 1.5L7 11"/><path d="M4 18h1"/></svg>
        <span>Step-by-step guide</span>
      </button>
      <button class="tab-button" type="button" role="tab" id="tab-sample" aria-controls="sample" data-tab="sample">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M4 19V5"/><path d="M4 19h16"/><path d="M8 15V9"/><path d="M13 15V7"/><path d="M18 15v-4"/></svg>
        <span>Sample size</span>
      </button>
      <button class="tab-button" type="button" role="tab" id="tab-design" aria-controls="design" data-tab="design">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="6" cy="12" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="m8.7 10.7 6.6-3.4"/><path d="m8.7 13.3 6.6 3.4"/></svg>
        <span>Snowball design</span>
      </button>
      <button class="tab-button" type="button" role="tab" id="tab-seeds" aria-controls="seeds" data-tab="seeds">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="5" cy="6" r="2"/><circle cx="12" cy="4" r="2"/><circle cx="19" cy="7" r="2"/><circle cx="8" cy="17" r="2"/><circle cx="17" cy="18" r="2"/><path d="M5 8v4h14V9"/><path d="M12 12v-6"/></svg>
        <span>Seed selection</span>
      </button>
      <button class="tab-button" type="button" role="tab" id="tab-interim" aria-controls="interim" data-tab="interim">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="3"/><circle cx="5" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 7l3 3"/><path d="m17 7-3 3"/><path d="m7 17 3-3"/><path d="m17 17-3-3"/></svg>
        <span>Interim analysis</span>
      </button>
      <button class="tab-button" type="button" role="tab" id="tab-bias" aria-controls="bias" data-tab="bias">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M4 19h16"/><path d="M5 5v14"/><path d="m6 15 4-4 3 2 5-7"/></svg>
        <span>Degree weighting</span>
      </button>
      <button class="tab-button" type="button" role="tab" id="tab-ks" aria-controls="ks" data-tab="ks">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M4 19h16"/><path d="M4 5v14"/><path d="M6 15c3-7 6-7 9 0"/><path d="M7 11c3 6 6 6 10 0"/></svg>
        <span>Distribution check (KS)</span>
      </button>
      <button class="tab-button" type="button" role="tab" id="tab-deff" aria-controls="deff" data-tab="deff">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M4 12h4"/><path d="M16 12h4"/><path d="M12 4v4"/><path d="M12 16v4"/><circle cx="12" cy="12" r="3"/><path d="M5 5l2 2"/><path d="M17 17l2 2"/></svg>
        <span>Design effect <span class="supp">supplement</span></span>
      </button>
      <button class="tab-button" type="button" role="tab" id="tab-about" aria-controls="about" data-tab="about">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><path d="M12 7.5v.5"/></svg>
        <span>About, citation &amp; licence</span>
      </button>
    </nav>
    <p class="side-note">Planning aid only — no warranty. Please cite the paper if you use the results. <a href="#about" data-goto="about">Details</a></p>
  </aside>

  <main>
    <div class="sr-only" aria-live="polite" id="liveRegion"></div>

    <!-- ============================ GUIDE ============================ -->
    <section id="guide" class="tab-view" role="tabpanel" aria-labelledby="tab-guide">
      <div class="topbar">
        <div>
          <h1>Step-by-step guide</h1>
          <p class="lede">The sequence of the research design in Table 1 of Christopoulos, Jose &amp; Campi (2026), stages A–H, with a planning step before fieldwork. Each stage says what to do in the field, what to record, which part of this calculator to use and what to report. Ticks are kept in this browser only.</p>
        </div>
        <div class="status-pill" id="guideStatus">0 of 9 stages done</div>
      </div>
      <div class="progress" aria-hidden="true"><span id="guideProgress"></span></div>
      <div class="stages">
        <article class="stage" id="stage-p">
          <div class="badge" aria-hidden="true">P</div>
          <div>
            <h3>Before fieldwork: plan the design</h3>
            <p class="sub">Set the stopping criteria and assumptions before any expert is contacted.</p>
            <dl><dt>In the field</dt><dd>Define the expert community and who counts as an expert. If a list or register exists, note its size as a first estimate of N.</dd><dt>In the app</dt><dd><b>Sample size</b>: the number of responses a simple random sample would need (Section 2.6). <b>Snowball design</b>: expected coverage by wave for an assumed N, mean number of contacts (e.g. 6) and recruitment rate (the paper uses 30% and 50%). <b>Seed selection</b>: how the choice of seeds changes coverage and representativeness.</dd><dt>Decide</dt><dd>Coverage threshold for threshold saturation (default 50%), gain limit for coverage saturation (default 5 points per wave), number of seeds — <b>at least about 10</b>, so that the Frank–Snijders estimate at stage D is usable — and how seeds will be chosen. If the aim is thematic saturation, read the note on it below the stages first.</dd><dt>Report</dt><dd>Planned seeds, waves, coverage threshold and gain limit, and the assumptions behind them.</dd></dl>
            <div class="btn-row"><button class="btn" type="button" data-goto="sample">Sample size</button><button class="btn" type="button" data-goto="design">Snowball design</button><button class="btn" type="button" data-goto="seeds">Seed selection</button><label class="check"><input type="checkbox" class="stage-done" data-stage="p"> Done</label></div>
          </div>
        </article>
        <article class="stage" id="stage-a">
          <div class="badge" aria-hidden="true">A</div>
          <div>
            <h3>Stage A: Wave 0 — select seeds and elicit first referrals</h3>
            <p class="sub">n<sub>s</sub> &gt; 1 members of the underlying population recruited.</p>
            <dl><dt>In the field</dt><dd>Approach the seeds and ask each to name the experts in the field. Ask for all relevant peers rather than a fixed small number: capped lists weaken the size and architecture estimates.</dd><dt>Record</dt><dd>One row per respondent: code, <code>seed = yes</code> (or <code>wave = 0</code>), and the codes of everyone named — see the nominations template.</dd><dt>Data protection</dt><dd>Record codes, not names, from the first contact. Keep the key linking codes to people separately and securely, and follow the anonymisation and data-protection protocols of your ethics approval. The calculator never sends data out of your browser, but the spreadsheets you keep are your responsibility.</dd><dt>In the app</dt><dd><b>Seed selection</b> to justify the seed strategy.</dd></dl>
            <div class="btn-row"><button class="btn" type="button" data-goto="seeds">Seed selection</button><label class="check"><input type="checkbox" class="stage-done" data-stage="a"> Done</label></div>
          </div>
        </article>
        <article class="stage" id="stage-b">
          <div class="badge" aria-hidden="true">B</div>
          <div>
            <h3>Stage B: Wave 1 — elicit expert referrals</h3>
            <p class="sub">n<sub>w1</sub> experts elicited from the n<sub>s</sub> seeds.</p>
            <dl><dt>In the field</dt><dd>Invite the experts named by the seeds; ask each respondent for their nominations.</dd><dt>Record</dt><dd>Add the wave-1 respondents and their nominations to the sheet. Keep count of invitations and responses: responses ÷ invitations is the achieved recruitment rate δ.</dd></dl>
            <div class="btn-row"><label class="check"><input type="checkbox" class="stage-done" data-stage="b"> Done</label></div>
          </div>
        </article>
        <article class="stage" id="stage-c">
          <div class="badge" aria-hidden="true">C</div>
          <div>
            <h3>Stage C: Wave 2 — elicit expert referrals</h3>
            <p class="sub">n<sub>w2</sub> experts elicited from the n<sub>w1</sub>.</p>
            <dl><dt>In the field</dt><dd>As in wave 1, for those named in wave 1.</dd><dt>Record</dt><dd>Add the wave-2 respondents and their nominations; update the response count.</dd></dl>
            <div class="btn-row"><label class="check"><input type="checkbox" class="stage-done" data-stage="c"> Done</label></div>
          </div>
        </article>
        <article class="stage" id="stage-d">
          <div class="badge" aria-hidden="true">D</div>
          <div>
            <h3>Stage D: Analyse cross-referrals to estimate the size of the hidden population</h3>
            <p class="sub">The paper applies Frank &amp; Snijders (1994); the calculator adds a simulation-calibrated estimate.</p>
            <dl><dt>In the app</dt><dd><b>Interim analysis</b>: import the nominations spreadsheet, enter the achieved δ and how seeds were chosen. Read the population size (simulation-calibrated, with an 80% interval) and the Frank–Snijders estimates.</dd><dt>Caution</dt><dd>Frank–Snijders is likely to under-estimate here: it assumes a random initial sample and homogeneous ties, is unstable with fewer than about 10 seeds, and is biased downwards when applied to referral respondents. See the warning on the Interim analysis tab.</dd><dt>Report</dt><dd>N and its interval, with the method used.</dd></dl>
            <div class="btn-row"><button class="btn" type="button" data-goto="interim">Interim analysis</button><label class="check"><input type="checkbox" class="stage-done" data-stage="d"> Done</label></div>
          </div>
        </article>
        <article class="stage" id="stage-e">
          <div class="badge" aria-hidden="true">E</div>
          <div>
            <h3>Stage E: Apply the simulation guideline: how many waves</h3>
            <p class="sub">Use the revealed network structure and recruitment rate to estimate the waves needed for threshold saturation.</p>
            <dl><dt>In the app</dt><dd><b>Interim analysis</b>: architecture probabilities, reliability, and the wave plan (chance of threshold saturation by each wave, and the wave of coverage saturation). “Send to the Snowball design tab” to compare one more wave with more seeds.</dd><dt>Report</dt><dd>Most likely architecture and its probability, the reliability figure, and the number of waves planned (with an 80% chance of threshold saturation).</dd></dl>
            <div class="btn-row"><button class="btn" type="button" data-goto="interim">Interim analysis</button><button class="btn" type="button" data-goto="design">Snowball design</button><label class="check"><input type="checkbox" class="stage-done" data-stage="e"> Done</label></div>
          </div>
        </article>
        <article class="stage" id="stage-f">
          <div class="badge" aria-hidden="true">F</div>
          <div>
            <h3>Stage F: Waves 3, 4, … — proceed to the number of waves set at stage E</h3>
            <p class="sub"></p>
            <dl><dt>In the field</dt><dd>Continue recruitment. If the response rate changes markedly, update δ and repeat stages D–E with the new data.</dd><dt>Stop when</dt><dd><b>Threshold saturation</b> is reached (coverage at the threshold, 50% by default), ideally also <b>coverage saturation</b> (each further wave adds less than 5 points). Threshold saturation is a recommended minimum: coverage saturation <em>before</em> the threshold is not a reason to stop (see the stipulation below the stages). If fieldwork must stop earlier, report the shortfall as a limitation on coverage, not as saturation.</dd></dl>
            <div class="btn-row"><button class="btn" type="button" data-goto="design">Snowball design</button><label class="check"><input type="checkbox" class="stage-done" data-stage="f"> Done</label></div>
          </div>
        </article>
        <article class="stage" id="stage-g">
          <div class="badge" aria-hidden="true">G</div>
          <div>
            <h3>Stage G: Kolmogorov–Smirnov test of the expertise distribution</h3>
            <p class="sub">Does the recruited sample reproduce the population’s distribution of an attribute?</p>
            <dl><dt>In the field</dt><dd>You need an attribute known for the whole population list (e.g. seniority, sector, publications), or for the sample and a reference population.</dd><dt>In the app</dt><dd><b>Distribution check</b>: import the population list with a recruited yes/no column (template provided).</dd><dt>Report</dt><dd>D, D against those not recruited, and the Monte Carlo p-value — read descriptively.</dd></dl>
            <div class="btn-row"><button class="btn" type="button" data-goto="ks">Distribution check</button><label class="check"><input type="checkbox" class="stage-done" data-stage="g"> Done</label></div>
          </div>
        </article>
        <article class="stage" id="stage-h">
          <div class="badge" aria-hidden="true">H</div>
          <div>
            <h3>Stage H: Estimate sampling bias and report performance, efficiency and saturation (threshold and coverage)</h3>
            <p class="sub"></p>
            <dl><dt>In the app</dt><dd><b>Degree weighting</b> for key proportions (raw vs degree-weighted); <b>Snowball design</b> for coverage, the waves of threshold and coverage saturation, and referral accounting (duplicate share = efficiency); <b>Sample size</b> to check the benchmark.</dd><dt>Report</dt><dd>Coverage achieved, the waves of threshold saturation and coverage saturation (and which came first), duplicate share, benchmark met or not, weighted and raw estimates, the KS results, and the citation of the paper. Exports: design JSON and CSV tables.</dd></dl>
            <div class="btn-row"><button class="btn" type="button" data-goto="bias">Degree weighting</button><button class="btn" type="button" data-goto="design">Snowball design</button><button class="btn" type="button" data-goto="sample">Sample size</button><label class="check"><input type="checkbox" class="stage-done" data-stage="h"> Done</label></div>
          </div>
        </article>
      </div>
      <div class="stages" style="margin-top:14px">
        <section class="guide-note" id="note-threshold" aria-labelledby="noteThresholdTitle">
          <span class="kicker">Stipulation on saturation</span>
          <h3 id="noteThresholdTitle">Threshold saturation is a recommended minimum</h3>
          <p>The coverage threshold (50% by default) is the least coverage the method recommends, not a point at which to stop as soon as recruitment slows. Coverage saturation that comes <em>before</em> threshold saturation is therefore <b>not a reason to end fieldwork</b>.</p>
          <p>This matters most when the recruitment rate is low. Each wave then adds few new experts, coverage can level off well below the threshold, and the gain per wave can fall under the 5-point limit early. The method does not suggest terminating early in that case:</p>
          <ul>
            <li>continue with further waves until threshold saturation is reached;</li>
            <li>raise the yield of each wave: add seeds (preferably well connected ones) and follow up non-respondents to lift the recruitment rate;</li>
            <li>re-run stages D–E with the achieved rate to see how many waves the threshold now needs;</li>
            <li>if fieldwork has to end before the threshold, report the coverage achieved and the shortfall as a limitation on coverage, not as saturation.</li>
          </ul>
          <p>Once the threshold is reached, coverage saturation indicates when further waves have stopped paying off.</p>
        </section>
        <section class="guide-note thematic" id="note-thematic" aria-labelledby="noteThematicTitle">
          <span class="kicker">Separate note</span>
          <h3 id="noteThematicTitle">If the aim is thematic saturation</h3>
          <p>Thematic saturation — the point at which further interviews add no new themes (refs 44–47 of the paper) — is a different criterion from threshold and coverage saturation. <b>The method gives no threshold for it.</b> What it provides is guidance on the <b>network topology</b> (stage D, Interim analysis), and the topology bears on how to sample.</p>
          <p>In a highly clustered <b>small-world</b> network, referrals stay within local communities: the paper finds that such networks need the most waves for a given coverage and give the least representative samples at equal effort. For thematic saturation this means:</p>
          <ul>
            <li>themes can appear saturated because interviews keep returning to the same community, while other communities have not been reached — a false or premature saturation;</li>
            <li>seed in several communities rather than in one (the Seed selection page compares dispersed and concentrated seeds), and record which seed’s referral chain each respondent belongs to;</li>
            <li>judge thematic saturation within each community and across communities, not only on the pooled interviews, and expect to need more waves or more seeds than in less clustered networks.</li>
          </ul>
          <div class="btn-row"><button class="btn" type="button" data-goto="interim">Interim analysis</button><button class="btn" type="button" data-goto="seeds">Seed selection</button></div>
        </section>
      </div>
      <section class="acknowledgement"><strong>Templates.</strong> <a href="templates/interim_nominations_template.xlsx" download>Nominations (.xlsx)</a> · <a href="templates/distribution_check_template.xlsx" download>Distribution check (.xlsx)</a> · <a href="templates/degree_weighting_template.xlsx" download>Degree weighting (.xlsx)</a>. CSV versions are offered next to each import button. Files are read in your browser and never uploaded. Enter codes, not names: see the data-protection note on each data page.</section>
    </section>

    <!-- ============================ SAMPLE SIZE ============================ -->
    <section id="sample" class="tab-view" role="tabpanel" aria-labelledby="tab-sample">
      <div class="topbar">
        <div>
          <h1>Sample size benchmark</h1>
          <p class="lede">The number of completed responses a simple random sample would need for a stated precision (Section 2.6 of the paper). A snowball sample that reaches this size meets one of the two pseudo-representativeness conditions; reaching it is necessary for that precision, not sufficient.</p>
        </div>
        <div class="status-pill" id="sampleStatus">Ready</div>
      </div>

      <div class="layout">
        <section class="panel" aria-labelledby="ssInputsTitle">
          <header><h2 id="ssInputsTitle">Inputs</h2><p>Proportion estimate with finite population correction, as in Section 2.6 of the paper (no design effect).</p></header>
          <div class="form-grid">
            <label>Population size (N)<input id="ssN" type="number" min="2" max="1000000" step="1" value="200"><small class="field-msg" id="ssN-msg"></small></label>
            <label>Confidence level
              <select id="ssConf"><option value="1.645">90%</option><option value="1.96" selected>95%</option><option value="2.576">99%</option></select>
            </label>
            <label>Margin of error (%)<input id="ssMoe" type="number" min="0.5" max="50" step="0.5" value="10"><small class="field-msg" id="ssMoe-msg"></small></label>
            <label>Expected proportion (%)<input id="ssP" type="number" min="1" max="99" step="1" value="50"><small class="field-msg" id="ssP-msg"></small></label>
            <label>Response rate (%)<input id="ssResp" type="number" min="1" max="100" step="1" value="60"><small class="field-msg" id="ssResp-msg"></small></label>
            <label>Coverage threshold (%)<input id="ssTarget" type="number" min="1" max="100" step="1" value="50"><small class="field-msg" id="ssTarget-msg"></small></label>
            <label>Coverage attained (%): <output id="ssAttainedOut" for="ssAttained">50</output>
              <input id="ssAttained" type="range" min="0" max="100" step="1" value="50">
            </label>
          </div>
          <p class="note">“Coverage attained” is the share of the estimated population with completed, valid responses — not the share contacted or nominated.</p>
        </section>

        <div>
          <div class="results">
            <div class="metric"><span>Completed responses needed</span><strong id="ssCompleted">–</strong><em id="ssCompletedNote">simple random sample, FPC</em></div>
            <div class="metric"><span>Invitations needed</span><strong id="ssInvites">–</strong><em>at the stated response rate</em></div>
            <div class="metric"><span>Responses at attained coverage</span><strong id="ssRecruited">–</strong><em id="ssRecruitedNote">of the population</em></div>
            <div class="metric"><span>Pseudo-representativeness</span><strong id="ssVerdict">–</strong><em>both conditions of Section 2.6</em></div>
          </div>
          <section class="panel" aria-labelledby="ssCritTitle">
            <header><h2 id="ssCritTitle">Conditions</h2><p>Neither condition establishes statistical validity; they are planning benchmarks.</p></header>
            <div class="body">
              <div class="crit" id="ssCriteria"></div>
              <div class="alerts" id="ssAlerts" style="margin-top:10px"></div>
            </div>
          </section>
        </div>
      </div>

      <div class="grid2">
        <section class="panel" aria-labelledby="ssSensTitle">
          <header><h3 id="ssSensTitle">Sensitivity</h3><p>How the requirement changes across a range of one input.</p></header>
          <div class="form-grid">
            <label class="full">Parameter
              <select id="ssSensParam"><option value="moe">Margin of error (%)</option><option value="resp">Response rate (%)</option></select>
            </label>
            <label>From<input id="ssSensMin" type="number" step="0.1" value="5"><small class="field-msg" id="ssSensMin-msg"></small></label>
            <label>To<input id="ssSensMax" type="number" step="0.1" value="15"><small class="field-msg" id="ssSensMax-msg"></small></label>
          </div>
          <div class="body table-wrap"><table class="data" id="ssSensTable" aria-label="Sensitivity checkpoints"></table></div>
        </section>
        <section class="panel" aria-labelledby="ssChartTitle">
          <header><h3 id="ssChartTitle">Completed responses and invitations</h3><p id="ssChartSub">Across the selected range.</p></header>
          <div class="chart-wrap"><canvas id="ssChart" role="img" aria-label="Line chart of completed responses and invitations needed across the selected range; the values are listed in the sensitivity table."></canvas></div>
          <div class="legend" id="ssLegend"></div>
        </section>
      </div>
      <details class="method">
        <summary>Method and references <span class="tag">Design-based, not Bayesian</span></summary>
        <div class="prose">
          <p><b>What is computed.</b> The completed responses a simple random sample would need to estimate a proportion p within ±E at confidence 1 − α: n₀ = z²·p(1 − p)/E², corrected for the finite population, n = n₀ / (1 + (n₀ − 1)/N) (Cochran 1977, ch. 4), as in Section 2.6 of the paper. Invitations = n ÷ response rate.</p>
          <p><b>No design effect.</b> The published method uses the simple-random-sample benchmark without a design effect, and so does this page. An optional correction for the extra variance of referral samples is on the separate <a href="#deff" data-goto="deff">Design effect (supplement)</a> page; it does not change any result here.</p>
          <p><b>Pseudo-representativeness.</b> The two conditions of Section 2.6 of the paper: threshold saturation — coverage at least the coverage threshold (50% by default) — and at least n responses. Both are planning benchmarks: a referral sample attains a stated precision only under explicit assumptions about selection.</p>
          <ol class="refs"><li>Christopoulos D, Jose A, Campi M (2026). Optimizing snowball referrals in expert surveys. <em>PLOS One</em> e0344430. doi:10.1371/journal.pone.0344430</li><li>Cochran WG (1977). <em>Sampling Techniques</em>, 3rd ed. New York: Wiley.</li></ol>
        </div>
      </details>
    </section>

    <!-- ============================ SNOWBALL DESIGN ============================ -->
    <section id="design" class="tab-view" role="tabpanel" aria-labelledby="tab-design">
      <div class="topbar">
        <div>
          <h1>Snowball research design</h1>
          <p class="lede">Simulates the paper’s recruitment routine on the four network families and reports expected coverage by wave and two kinds of saturation: threshold saturation (coverage reaches the threshold) and coverage saturation (further waves add little), plus the wave at which the sample-size benchmark is met. Settings that match Table 4 of the paper are loaded by default.</p>
        </div>
        <div class="status-pill" id="designStatus" role="status">Ready</div>
      </div>

      <div class="layout">
        <section class="panel" aria-labelledby="dInputsTitle">
          <header><h2 id="dInputsTitle">Design inputs</h2><p>Estimate the population size early (by wave 2) on the next tab and update these values.</p></header>
          <div class="form-grid">
            <label>Estimated population (N)<input id="dN" type="number" min="10" max="2000" step="1" value="200"><small class="field-msg" id="dN-msg"></small></label>
            <label>Mean contacts per expert (mean degree)<input id="dK" type="number" min="2" max="20" step="2" value="6"><small class="field-msg" id="dK-msg"></small></label>
            <label>Recruitment rate δ (% of contacts recruited)<input id="dDelta" type="number" min="5" max="100" step="5" value="50"><small class="field-msg" id="dDelta-msg"></small></label>
            <label>Seeds<input id="dSeeds" type="number" min="1" max="50" step="1" value="5"><small class="field-msg" id="dSeeds-msg"></small></label>
            <label>Seed selection
              <select id="dSeedRule"><option value="random" selected>Random</option><option value="degree">Most connected (degree-maximal)</option><option value="distance">Most dispersed (distance-maximised)</option><option value="distance-min">Most concentrated (distance-minimised)</option></select>
            </label>
            <label>Waves to simulate<input id="dWaves" type="number" min="1" max="10" step="1" value="6"><small class="field-msg" id="dWaves-msg"></small></label>
            <label>Coverage threshold (%) — threshold saturation<input id="dTarget" type="number" min="1" max="100" step="1" value="50"><small class="field-msg" id="dTarget-msg"></small></label>
            <label>Gain limit (points per wave) — coverage saturation<input id="dSat" type="number" min="0.5" max="20" step="0.5" value="5"><small class="field-msg" id="dSat-msg"></small></label>
            <label>Benchmark confidence
              <select id="dConf"><option value="1.645">90%</option><option value="1.96" selected>95%</option><option value="2.576">99%</option></select>
            </label>
            <label>Benchmark margin of error (%)<input id="dMoe" type="number" min="1" max="50" step="1" value="10"><small class="field-msg" id="dMoe-msg"></small></label>
            <label class="full">Network structure to highlight
              <select id="dFamily"><option value="erdos-renyi">Erdős–Rényi (random baseline)</option><option value="power-law" selected>Power law (γ = 2.5)</option><option value="scale-free">Scale-free (preferential attachment)</option><option value="small-world">Small-world (β = 0.2)</option></select>
            </label>
            <label>Simulated networks<input id="dNets" type="number" min="1" max="40" step="1" value="20"><small class="field-msg" id="dNets-msg"></small></label>
            <label>Runs per network<input id="dRuns" type="number" min="1" max="10" step="1" value="5"><small class="field-msg" id="dRuns-msg"></small></label>
            <label class="full">Random seed (same seed and inputs give the same results)<input id="dRand" type="number" min="1" max="999999999" step="1" value="1"><small class="field-msg" id="dRand-msg"></small></label>
          </div>
          <div class="body" style="padding-top:0">
            <div class="btn-row">
              <button class="btn" type="button" id="dCopyLink">Copy link to this design</button>
              <button class="btn" type="button" id="dExportJson">Download design (JSON)</button>
              <button class="btn" type="button" id="dExportCsv">Download coverage table (CSV)</button>
            </div>
          </div>
        </section>

        <div>
          <div class="results">
            <div class="metric"><span id="dM1Label">Coverage after final wave</span><strong id="dM1">–</strong><em id="dM1Note">–</em></div>
            <div class="metric"><span>Threshold saturation</span><strong id="dM2">–</strong><em id="dM2Note">–</em></div>
            <div class="metric"><span>Coverage saturation</span><strong id="dM3">–</strong><em id="dM3Note">–</em></div>
            <div class="metric"><span>Both Section 2.6 conditions met</span><strong id="dM4">–</strong><em id="dM4Note">–</em></div>
          </div>
          <section class="panel" aria-labelledby="dSatTitle">
            <header><h2 id="dSatTitle">Threshold saturation and coverage saturation</h2><p>Two stopping criteria that answer different questions.</p></header>
            <div class="body prose sat-defs">
              <p><b>Threshold saturation</b> is a <em>level</em>: the first wave at which cumulative coverage reaches the coverage threshold, 50% by default (the paper’s convention for pseudo-representativeness, Section 2.6). It says that <em>enough</em> of the population has been recruited.</p>
              <p><b>Coverage saturation</b> is a <em>rate</em>: the first wave after which every further wave adds less than the gain limit, 5 percentage points by default (Section 3.3). It says that further waves have <em>stopped paying off</em>, not that enough experts have been reached.</p>
              <p>Either can come first, and either can happen without the other. Threshold saturation is a recommended minimum: coverage saturation before the threshold, typical of a low recruitment rate, is not a reason to stop early. Report both, and which came first. Neither is the thematic saturation of qualitative research, for which the method gives no threshold (see the note in the Step-by-step guide).</p>
              <p id="dSatExplain" class="sat-now" aria-live="polite"></p>
            </div>
          </section>
          <section class="panel" aria-labelledby="dChartTitle">
            <header><h2 id="dChartTitle">Cumulative coverage by wave</h2><p id="dChartSub">Mean over simulated networks and runs. Dashed horizontal line: coverage threshold.</p></header>
            <div class="chart-wrap"><canvas id="dChart" role="img" aria-label="Line chart of cumulative coverage by wave for the four network families; the values are listed in the coverage table below."></canvas></div>
            <div class="legend" id="dLegend"></div>
          </section>
        </div>
      </div>

      <div class="alerts" id="dAlerts"></div>

      <section class="panel" aria-labelledby="dTableTitle">
        <header><h3 id="dTableTitle">Coverage by wave (mean ± Monte Carlo standard error across networks)</h3><p>The highlighted column is the structure selected above. Seed coverage is the share of the population that the seeds themselves make up.</p></header>
        <div class="body table-wrap"><table class="data" id="dTable"></table></div>
      </section>

      <div class="grid2">
        <section class="panel" aria-labelledby="dEffortTitle">
          <header><h3 id="dEffortTitle">Where should the next unit of effort go?</h3><p>One more wave versus two more seeds, for the highlighted structure (Section 3.4).</p></header>
          <div class="body table-wrap"><table class="data" id="dEffort"></table>
            <p class="note">The comparison is in coverage only. Waves and seeds have different costs in the field (calendar time versus access), which the model does not include.</p>
          </div>
        </section>
        <section class="panel" aria-labelledby="dAcctTitle">
          <header><h3 id="dAcctTitle">Referral accounting</h3><p>Per wave, for the highlighted structure: nominations (all contacts named), recruitment events and the distinct new experts they yield.</p></header>
          <div class="body table-wrap"><table class="data" id="dAccounting"></table>
            <p class="note">Duplicate share = recruitment events that reach someone already in the sample. It rises with clustering and with the share of the population already sampled, so projecting referral counts forward overstates the sample.</p>
          </div>
        </section>
      </div>

      <section class="acknowledgement">
        <strong>Model and assumptions.</strong> Networks are generated as in Table 2 of the paper (Erdős–Rényi G(N,M); static power-law model with γ = 2.5 and finite-size correction; Barabási–Albert preferential attachment; Watts–Strogatz with rewiring probability 0.2). Each recruiter names all its contacts and round(k·δ) of them are recruited, drawn at random; every recruitment event recruits at the next wave, as in the published R routine. Networks are static and δ is the same for every expert; in the field, response varies with seniority and visibility, and later waves reach less prominent experts. Coverage is not representativeness: in heavy-tailed networks high coverage can coexist with omission of the periphery.
      </section>
      <details class="method">
        <summary>Method and references <span class="tag">Monte Carlo simulation, not Bayesian</span></summary>
        <div class="prose">
          <p><b>Networks</b> (Table 2 of the paper): Erdős–Rényi G(N, M); the static power-law model of Goh, Kahng &amp; Kim (2001) with the finite-size correction of Cho et al. (2009), as in igraph’s <code>sample_fitness_pl</code>; Barabási–Albert preferential attachment; and igraph’s Watts–Strogatz variant (both endpoints of each edge rewired with probability 0.2). The generators follow igraph (Csárdi &amp; Nepusz 2006) and were checked against it.</p>
          <p><b>Recruitment</b> (Section 2.2): link-tracing in waves (Goodman 1961). Each recruiter names all its k contacts and round(k·δ) of them are recruited at random. Every recruitment event recruits at the next wave, as in the published R routine.</p>
          <p><b>Outputs</b>: mean coverage over networks and runs, with Monte Carlo standard errors across networks. Stopping rules: <b>threshold saturation</b>, the first wave at which coverage reaches the coverage threshold (Section 2.6); the Section 2.6 sample-size benchmark; and <b>coverage saturation</b>, the first wave after which every gain in coverage stays below the gain limit (Section 3.3). The second meaning of “saturation” in the paper is coverage saturation; the 50% convention is what the calculator calls threshold saturation.</p>
          <ol class="refs"><li>Christopoulos D, Jose A, Campi M (2026). Optimizing snowball referrals in expert surveys. <em>PLOS One</em> e0344430. doi:10.1371/journal.pone.0344430</li><li>Goodman LA (1961). Snowball sampling. <em>Annals of Mathematical Statistics</em> 32:148–170.</li><li>Erdős P, Rényi A (1961). On the strength of connectedness of a random graph. <em>Acta Mathematica Hungarica</em> 12:261–267.</li><li>Goh K-I, Kahng B, Kim D (2001). Universal behavior of load distribution in scale-free networks. <em>Physical Review Letters</em> 87:278701.</li><li>Cho YS, Kim JS, Park J, Kahng B, Kim D (2009). Percolation transitions in scale-free networks under the Achlioptas process. <em>Physical Review Letters</em> 103:135702.</li><li>Barabási A-L, Albert R (1999). Emergence of scaling in random networks. <em>Science</em> 286:509–512.</li><li>Watts DJ, Strogatz SH (1998). Collective dynamics of ‘small-world’ networks. <em>Nature</em> 393:440–442.</li><li>Csárdi G, Nepusz T (2006). The igraph software package for complex network research. <em>InterJournal Complex Systems</em> 1695.</li></ol>
        </div>
      </details>
    </section>

    <!-- ============================ SEED SELECTION ============================ -->
    <section id="seeds" class="tab-view" role="tabpanel" aria-labelledby="tab-seeds">
      <div class="topbar">
        <div>
          <h1>Seed-selection strategies</h1>
          <p class="lede">Compares four ways of choosing the first experts to approach, on the same simulated networks: at random, the most connected, the most dispersed (distance-maximised) and the most concentrated (distance-minimised). Each is judged on coverage and on how faithfully the recruited sample reproduces the population (Sections 2.4 and 3.5; Table 7). Settings that match Table 7 are loaded by default.</p>
        </div>
        <div class="status-pill" id="seedsStatus" role="status">Ready</div>
      </div>

      <div class="layout">
        <section class="panel" aria-labelledby="sInputsTitle">
          <header><h2 id="sInputsTitle">Inputs</h2><p>Results are reported at the final wave.</p></header>
          <div class="form-grid">
            <label>Estimated population (N)<input id="sN" type="number" min="10" max="2000" step="1" value="200"><small class="field-msg" id="sN-msg"></small></label>
            <label>Mean contacts per expert (mean degree)<input id="sK" type="number" min="2" max="20" step="2" value="6"><small class="field-msg" id="sK-msg"></small></label>
            <label>Recruitment rate δ (%)<input id="sDelta" type="number" min="5" max="100" step="5" value="50"><small class="field-msg" id="sDelta-msg"></small></label>
            <label>Seeds<input id="sSeeds" type="number" min="1" max="50" step="1" value="5"><small class="field-msg" id="sSeeds-msg"></small></label>
            <label>Waves<input id="sWaves" type="number" min="1" max="10" step="1" value="3"><small class="field-msg" id="sWaves-msg"></small></label>
            <label>Correlation of expertise with visibility (ρ)<input id="sRho" type="number" min="-0.9" max="0.9" step="0.1" value="0"><small class="field-msg" id="sRho-msg"></small></label>
            <label class="full">Network structure shown in detail
              <select id="sFamily"><option value="erdos-renyi">Erdős–Rényi (random baseline)</option><option value="power-law" selected>Power law (γ = 2.5)</option><option value="scale-free">Scale-free (preferential attachment)</option><option value="small-world">Small-world (β = 0.2)</option></select>
            </label>
            <label class="full check"><input id="sAll" type="checkbox" checked> Also compare all four structures (Table 7 layout)</label>
            <label>Simulated networks<input id="sNets" type="number" min="1" max="40" step="1" value="20"><small class="field-msg" id="sNets-msg"></small></label>
            <label>Runs per network and strategy<input id="sRuns" type="number" min="1" max="10" step="1" value="6"><small class="field-msg" id="sRuns-msg"></small></label>
            <label class="full">Random seed<input id="sRand" type="number" min="1" max="999999999" step="1" value="1"><small class="field-msg" id="sRand-msg"></small></label>
          </div>
          <p class="note">ρ = 0 is the paper’s assumption: expertise independent of network position. A positive ρ makes the better-connected experts more expert — the case in which seeding on visibility might trade representativeness for coverage, which the paper names as the natural next study.</p>
          <div class="body" style="padding-top:0"><div class="btn-row"><button class="btn" type="button" id="sExportCsv">Download comparison (CSV)</button></div></div>
        </section>

        <div>
          <div class="results">
            <div class="metric"><span>Highest coverage</span><strong id="sM1" class="text">–</strong><em id="sM1Note">–</em></div>
            <div class="metric"><span>Least distortion of expertise</span><strong id="sM2" class="text">–</strong><em id="sM2Note">–</em></div>
            <div class="metric"><span>Best reach into the periphery</span><strong id="sM3" class="text">–</strong><em id="sM3Note">–</em></div>
            <div class="metric"><span>Random seeds, for reference</span><strong id="sM4">–</strong><em id="sM4Note">–</em></div>
          </div>
          <section class="panel" aria-labelledby="sChartTitle">
            <header><h2 id="sChartTitle">Cumulative coverage by wave and strategy</h2><p id="sChartSub">–</p></header>
            <div class="chart-wrap"><canvas id="sChart" role="img" aria-label="Line chart of cumulative coverage by wave for the four seed-selection strategies; the values are listed in the strategy table below."></canvas></div>
            <div class="legend" id="sLegend"></div>
          </section>
        </div>
      </div>

      <div class="alerts" id="sAlerts"></div>

      <section class="panel" aria-labelledby="sTableTitle">
        <header><h3 id="sTableTitle">Strategies compared</h3><p id="sTableSub">–</p></header>
        <div class="body table-wrap"><table class="data" id="sTable"></table>
          <p class="note"><b>D</b>: Kolmogorov–Smirnov distance between the expertise of the recruited and of the whole population (0 = identical). Because D falls as coverage rises whatever the strategy, <b>excess D</b> subtracts the D of a random subset of the same size: values near 0 mean the strategy adds no distortion beyond sample size. <b>Expertise shift</b>: mean expertise of the recruited minus the population mean, in standard deviations (positive = more expert). <b>Periphery</b>: the quarter of experts with the fewest contacts.</p>
        </div>
      </section>

      <section class="panel" id="sGridPanel" aria-labelledby="sGridTitle">
        <header><h3 id="sGridTitle">All structures: coverage / D at the final wave</h3><p>The layout of Table 7 of the paper.</p></header>
        <div class="body table-wrap"><table class="data" id="sGrid"></table></div>
      </section>

      <div class="grid2">
        <section class="panel" aria-labelledby="sFieldTitle">
          <header><h3 id="sFieldTitle">Applying a strategy in the field</h3><p>The network is not observed before fieldwork, so each rule can only be approximated; read the results as bounds on what seed choice can buy.</p></header>
          <div class="prose">
            <ul>
              <li><b>Random:</b> draw seeds from a membership list, register or conference roster of the field.</li>
              <li><b>Degree-maximal:</b> approach the most visible experts — the most cited, most often invited or holding central positions.</li>
              <li><b>Distance-maximised:</b> spread seeds across sub-fields, institutions, countries and career stages, so that they are unlikely to know one another.</li>
              <li><b>Distance-minimised:</b> what happens when seeds come from one circle — the researcher’s own contacts, one institution or one sub-field. Included as a cautionary benchmark.</li>
            </ul>
          </div>
        </section>
        <section class="panel" aria-labelledby="sAssumpTitle">
          <header><h3 id="sAssumpTitle">How the rules are simulated</h3></header>
          <div class="prose">
            <ul>
              <li>Degree-maximal: the experts with the most contacts.</li>
              <li>Distance-maximised: greedily, the expert farthest (by shortest path) from the seeds already chosen, within the largest connected part of the network, from a random first seed. This approximates the paper’s rule, whose code is not published; it reproduces Table 7 for Erdős–Rényi and small-world networks but not exactly for power-law networks.</li>
              <li>Distance-minimised: from a random first seed, each further seed is drawn at random from the experts closest to the seeds already chosen.</li>
              <li>Each network is used for every strategy (a paired comparison), so differences between strategies are not swamped by differences between networks. Expertise is drawn from a standard normal distribution, correlated with log(1 + degree) when ρ ≠ 0.</li>
            </ul>
          </div>
        </section>
      </div>
      <details class="method">
        <summary>Method and references <span class="tag">Monte Carlo simulation, not Bayesian</span></summary>
        <div class="prose">
          <p><b>Design.</b> A paired comparison: each simulated network is used for every seed rule (Section 2.4), so the comparison is not swamped by differences between networks.</p>
          <p><b>Representativeness.</b> The two-sample Kolmogorov–Smirnov distance (Kolmogorov 1933; Smirnov 1948) between the attribute among the recruited and in the whole population (Section 3.6). “Excess D” subtracts the distance of a random subset of the same size. This is an adjustment introduced in this calculator: the paper shows that D falls with coverage whatever the strategy.</p>
          <p><b>Expertise.</b> Drawn from N(0, 1), independent of network position as in the paper, or correlated with log(1 + degree) when ρ ≠ 0 (an extension).</p>
          <ol class="refs"><li>Christopoulos D, Jose A, Campi M (2026). Optimizing snowball referrals in expert surveys. <em>PLOS One</em> e0344430. doi:10.1371/journal.pone.0344430</li><li>Kolmogorov A (1933). Sulla determinazione empirica di una legge di distribuzione. <em>Giornale dell’Istituto Italiano degli Attuari</em> 4:83–91.</li><li>Smirnov N (1948). Table for estimating the goodness of fit of empirical distributions. <em>Annals of Mathematical Statistics</em> 19:279–281.</li></ol>
        </div>
      </details>
    </section>

    <!-- ============================ INTERIM: SIZE, ARCHITECTURE, WAVE PLAN ============================ -->
    <section id="interim" class="tab-view" role="tabpanel" aria-labelledby="tab-interim">
      <div class="topbar">
        <div>
          <h1>Interim analysis: size, architecture and wave plan</h1>
          <p class="lede">From the cross-nominations collected by wave 2, estimate the size of the expert population and which of the four network architectures the nominations most resemble, then project how many waves are needed for the seeds, recruitment rate and nomination rate actually achieved (stages D and E of the paper’s Table 1).</p>
        </div>
        <div class="status-pill" id="interimStatus" role="status">Ready</div>
      </div>

      <div class="layout">
        <section class="panel" aria-labelledby="iInputsTitle">
          <header><h2 id="iInputsTitle">Interim data</h2><p>One line per respondent who has returned nominations: their ID, then the IDs of the people they named. “A: B, C”, “A B C” (SNOWBALL.DAT format) and comma-separated lines are accepted. Use codes, not names.</p></header>
          <div class="form-grid">
            <label class="full">Nominations
              <textarea id="iNoms" spellcheck="false" aria-describedby="iNomsHelp">X158: X091, X039, X103, X099, X196, X248, X132, X016, X191, X036, X051, X130
X136: X070
X147: X214, X215
X248: X008, X151, X158, X165, X197, X223, X245, X051, X062
X078: X023, X073, X223, X108, X169, X033, X151
X132: X027, X087, X158, X080, X142, X020, X070
X036: X073, X158, X160, X007, X130, X039
X051: X248, X120, X158, X068, X020
X191: X069, X008, X158, X169, X095, X093, X022
X016: X158, X218, X222, X063, X143, X071
X103: X158, X025, X250, X107
X215: X147, X060, X245, X230, X211, X202, X011, X056, X080, X021
X062: X205, X144, X039, X130, X134, X029, X185, X248
X165: X248, X089, X125, X119, X111, X229
X245: X215, X150, X248, X033, X182
X033: X021, X245, X219, X041, X176, X078
X073: X250, X036, X078, X020, X161, X188, X169, X058, X129
X169: X101, X111, X039, X049, X112, X191, X073, X078, X116, X067, X107, X244
X223: X249, X009, X248, X046, X078, X184, X004, X066
X027: X132, X181, X244, X043
X142: X183, X206, X117, X166, X217, X039, X132, X207
X020: X200, X073, X209, X205, X015, X132, X100, X058, X051
X039: X026, X158, X169, X142, X171, X062, X246, X219, X080, X237, X048, X036
X130: X070, X151, X178, X097, X062, X174, X170, X013, X160, X064, X120, X158, X036
X160: X197, X036, X130, X181
X120: X012, X085, X021, X163, X246, X145, X071, X117, X133, X195, X051, X171, X040, X130, X203, X243
X068: X010, X109, X097, X232, X051, X186
X093: X243, X201, X123, X112, X129, X191, X157, X219
X069: X191, X175, X241, X030
X022: X058, X105, X191</textarea>
              <small id="iNomsHelp">Example: synthetic wave-2 data — 30 respondents reached from 5 random seeds in a power-law network of 250 experts (mean degree 6, δ = 50%).</small>
            </label>
            <div class="full btn-row">
              <label class="btn primary file-btn">Import spreadsheet (.xlsx, .csv)<input type="file" id="iFile" accept=".xlsx,.csv,.tsv,.txt"></label>
              <a class="btn" href="templates/interim_nominations_template.xlsx" download>Template (.xlsx)</a>
              <button class="btn" type="button" id="iTplCsv">Template (.csv)</button>
            </div>
            <p class="privacy-note full" role="note"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><span><b>Data protection.</b> Enter or import only anonymised or pseudonymised data: replace names with codes (e.g. R001), keep the key that links codes to people separately and securely, and follow the anonymisation and data-protection protocols of your ethics approval and institution. This is a stand-alone web application: what you type or import is processed only in this browser. Nothing is uploaded, sent to a server or shared, and the app does not save it.</span></p>
            <label class="full">Seed IDs (comma-separated)
              <input id="iInitial" type="text" value="X158, X136, X147, X248, X078" placeholder="e.g. X158, X136, X147" spellcheck="false">
            </label>
            <label>How the seeds were chosen
              <select id="iSeedRule"><option value="random" selected>At random</option><option value="degree">Most connected / visible</option><option value="distance">Most dispersed</option><option value="distance-min">From one circle</option></select>
            </label>
            <label>Achieved recruitment rate δ (% of nominated who responded)<input id="iDelta" type="number" min="5" max="100" step="5" value="50"><small class="field-msg" id="iDelta-msg"></small></label>
            <label>Waves completed so far<input id="iWavesDone" type="number" min="1" max="9" step="1" value="2"><small class="field-msg" id="iWavesDone-msg"></small></label>
            <label>Coverage threshold (%)<input id="iTarget" type="number" min="1" max="100" step="1" value="50"><small class="field-msg" id="iTarget-msg"></small></label>
            <label>Reference simulations<input id="iSims" type="number" min="500" max="10000" step="500" value="2000"><small class="field-msg" id="iSims-msg"></small></label>
            <label>Largest plausible population (blank = automatic)<input id="iNmax" type="number" min="20" max="4000" step="10" placeholder="automatic"><small class="field-msg" id="iNmax-msg"></small></label>
            <label class="full">Random seed<input id="iRand" type="number" min="1" max="999999999" step="1" value="1"><small class="field-msg" id="iRand-msg"></small></label>
          </div>
          <div class="body" style="padding-top:0"><div class="alerts" id="iParseAlerts"></div></div>
        </section>

        <div>
          <div class="results">
            <div class="metric"><span>Most likely architecture</span><strong id="iTopo" class="text">–</strong><em id="iTopoNote">–</em></div>
            <div class="metric"><span>Population size (simulation-calibrated)</span><strong id="iNcal">–</strong><em id="iNcalNote">–</em></div>
            <div class="metric"><span>Mean contacts per expert</span><strong id="iKcal">–</strong><em id="iKcalNote">–</em></div>
            <div class="metric"><span>Waves needed in total</span><strong id="iWavesRec">–</strong><em id="iWavesRecNote">–</em></div>
          </div>
          <section class="panel" aria-labelledby="iPlanTitle">
            <header><h2 id="iPlanTitle">Wave plan</h2><p id="iPlanSub">Projected coverage, averaged over the architectures in proportion to their probability; the band covers 80% of plausible combinations of architecture, size and density.</p></header>
            <div class="chart-wrap"><canvas id="iChart" role="img" aria-label="Projected cumulative coverage by wave given the interim data; the values are listed in the wave plan table."></canvas></div>
            <div class="legend" id="iLegend"></div>
          </section>
        </div>
      </div>

      <div class="alerts" id="iAlerts"></div>

      <div class="grid2">
        <section class="panel" aria-labelledby="iArchTitle">
          <header><h3 id="iArchTitle">Architecture</h3><p>Approximate posterior probabilities (equal prior weight on the four) and, for each architecture, the population size and mean degree consistent with the data.</p></header>
          <div class="body table-wrap"><table class="data" id="iArchTable"></table>
            <p class="note" id="iReliability"></p>
          </div>
        </section>
        <section class="panel" aria-labelledby="iPlanTableTitle">
          <header><h3 id="iPlanTableTitle">Coverage by wave</h3><p>Counting from the seeds; the highlighted row is the recommended total number of waves.</p></header>
          <div class="body table-wrap"><table class="data" id="iPlanTable"></table>
            <div class="btn-row" style="margin-top:12px"><button class="btn primary" type="button" id="iUseN">Send to the Snowball design tab</button></div>
          </div>
        </section>
      </div>

      <section class="panel" aria-labelledby="iStatsTitle">
        <header><h3 id="iStatsTitle">What the classification rests on</h3><p>Observed statistics, and their medians in the 25 simulations of each architecture that come closest to the data. An architecture that cannot get close on several rows is unlikely.</p></header>
        <div class="body table-wrap"><table class="data" id="iStatsTable"></table></div>
      </section>

      <section class="panel" aria-labelledby="iFsTitle">
        <header><h2 id="iFsTitle">Frank &amp; Snijders estimates</h2><p>Port of Snijders’ SNOWBALL program; jackknife standard errors as in the original. They assume a random initial sample: computed on the seeds they are valid but very uncertain; computed on all respondents of a snowball sample they are biased downwards, because later respondents were reached through the ties being counted. The simulation-calibrated size above corrects for this.</p></header>
        <div class="body">
          <div class="alert risk" id="iFsCaveat"><strong>Warning: likely under-estimation of population size.</strong> Frank &amp; Snijders’ estimators are likely to under-estimate N in expert snowball surveys, for three reasons:
            <ol style="margin:6px 0 0 18px;padding:0">
              <li><b>Referral samples.</b> They assume the initial sample is a random sample. Applied to all respondents of a snowball sample — later respondents were reached through the very ties being counted — they under-estimate every time: in simulations with N = 250, v5 gave about 0.3·N, 0.5·N and 0.75·N with 15, 30 and 60 respondents.</li>
              <li><b>Too few seeds.</b> With fewer than about 10 seeds, usually no seed names another (k = 0) and the estimator divides by 1 instead of a fraction; with 5 random seeds the median v5 was about 0.45·N. From about 10 random seeds the median is close to N, though the spread is wide.</li>
              <li><b>The random-network assumption.</b> v3 assumes homogeneous ties, as in a random network. Where nominations concentrate on a few visible experts (heavy-tailed networks) it tends to under-estimate; in clustered networks it can over-estimate.</li>
            </ol>
            Prefer the simulation-calibrated estimate above, which simulates the same seeds, referral process and architectures. Computed on all respondents, Frank–Snijders is best read as a lower bound.</div>
          <div class="alerts" id="iFsAlerts" style="margin-top:10px"></div>
          <div class="table-wrap" style="margin-top:10px"><table class="data" id="iFsTable"></table></div>
        </div>
      </section>

      <details class="method">
        <summary>Method and references <span class="tag bayes">Bayesian: approximate Bayesian computation</span></summary>
        <div class="prose">
          <p><b>This is where the Bayesian estimation is.</b> The unknowns are θ = (architecture, population size N, mean degree k).</p>
          <ul>
            <li><b>Prior.</b> The four architectures are equally likely. N is log-uniform between the number of people already observed and the largest plausible population. k is uniform over even values around the observed nomination rate. The prior ranges are shown under “Reliability”.</li>
            <li><b>Likelihood, replaced by simulation.</b> For snowball data on a network the likelihood has no usable closed form, so it is replaced by simulation: approximate Bayesian computation (ABC; Tavaré et al. 1997; Pritchard et al. 1999). θ is drawn from the prior, the interim fieldwork is simulated (same seeds, seed rule, recruitment rate and number of respondents), and the result is summarised by the ten statistics in “What the classification rests on”.</li>
            <li><b>Posterior.</b> The 3% of draws closest to the observed statistics (scaled Euclidean distance) are kept and weighted with an Epanechnikov kernel (Beaumont, Zhang &amp; Balding 2002; Marin et al. 2012). The share of each architecture among the kept draws is its posterior probability (ABC model choice). The kept N and k values give the posterior medians and 80% intervals.</li>
            <li><b>Wave plan.</b> The posterior predictive distribution of coverage: recruitment is re-simulated from the seeds for the kept draws, so the plan carries the uncertainty about architecture, N and k.</li>
            <li><b>Caveat and check.</b> ABC model probabilities depend on the chosen summary statistics and can be poorly approximated (Robert et al. 2011). The calculator therefore reports the error rate of the whole procedure on simulated data of the same design (Pudlo et al. 2016), shown as “Reliability”.</li>
          </ul>
          <p><b>Related approaches.</b> A fully Bayesian population-size estimator for respondent-driven sampling data is SS-PSE (Handcock, Gile &amp; Mar 2014; R package <i>sspse</i>). <b>Frank &amp; Snijders</b> (1994) estimators are moment estimators with jackknife standard errors (Efron &amp; Tibshirani 1993), ported from Snijders’ SNOWBALL program; they are not Bayesian.</p>
          <p><b>Assumptions.</b> Respondents name all their relevant contacts; the network is static; one recruitment rate applies to all experts.</p>
          <ol class="refs"><li>Tavaré S, Balding DJ, Griffiths RC, Donnelly P (1997). Inferring coalescence times from DNA sequence data. <em>Genetics</em> 145:505–518.</li><li>Pritchard JK, Seielstad MT, Pérez-Lezaun A, Feldman MW (1999). Population growth of human Y chromosomes: a study of Y chromosome microsatellites. <em>Molecular Biology and Evolution</em> 16:1791–1798.</li><li>Beaumont MA, Zhang W, Balding DJ (2002). Approximate Bayesian computation in population genetics. <em>Genetics</em> 162:2025–2035.</li><li>Marin J-M, Pudlo P, Robert CP, Ryder RJ (2012). Approximate Bayesian computational methods. <em>Statistics and Computing</em> 22:1167–1180.</li><li>Robert CP, Cornuet J-M, Marin J-M, Pillai NS (2011). Lack of confidence in approximate Bayesian computation model choice. <em>PNAS</em> 108:15112–15117.</li><li>Pudlo P, Marin J-M, Estoup A, Cornuet J-M, Gautier M, Robert CP (2016). Reliable ABC model choice via random forests. <em>Bioinformatics</em> 32:859–866.</li><li>Handcock MS, Gile KJ, Mar CM (2014). Estimating hidden population size using respondent-driven sampling data. <em>Electronic Journal of Statistics</em> 8:1491–1521.</li><li>Frank O, Snijders TAB (1994). Estimating the size of hidden populations using snowball sampling. <em>Journal of Official Statistics</em> 10:53–67.</li><li>Efron B, Tibshirani RJ (1993). <em>An Introduction to the Bootstrap</em>. New York: Chapman &amp; Hall (jackknife, ch. 11).</li><li>Christopoulos D, Jose A, Campi M (2026). Optimizing snowball referrals in expert surveys. <em>PLOS One</em> e0344430. doi:10.1371/journal.pone.0344430</li></ol>
        </div>
      </details>
    </section>

    <!-- ============================ DEGREE WEIGHTING ============================ -->
    <section id="bias" class="tab-view" role="tabpanel" aria-labelledby="tab-bias">
      <div class="topbar">
        <div>
          <h1>Degree weighting of a proportion</h1>
          <p class="lede">Referral samples over-represent well-connected experts. If an outcome is related to how connected experts are, the raw sample proportion is biased. The Volz–Heckathorn (RDS-II) estimator weights each respondent by the inverse of their reported number of contacts.</p>
        </div>
        <div class="status-pill" id="biasStatus" role="status">Ready</div>
      </div>
      <div class="layout">
        <section class="panel" aria-labelledby="bInputsTitle">
          <header><h2 id="bInputsTitle">Respondent data</h2><p>One line per respondent: reported number of contacts (degree), then outcome (1/0, yes/no). Pasting two columns from Excel works.</p></header>
          <div class="form-grid">
            <div class="full btn-row">
              <label class="btn file-btn">Import spreadsheet (.xlsx, .csv)<input type="file" id="bFile" accept=".xlsx,.csv,.tsv,.txt"></label>
              <a class="btn" href="templates/degree_weighting_template.xlsx" download>Template (.xlsx)</a>
              <button class="btn" type="button" id="bTplCsv">Template (.csv)</button>
            </div>
            <p class="privacy-note full" role="note"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><span><b>Data protection.</b> Enter or import only anonymised or pseudonymised data: replace names with codes (e.g. R001), keep the key that links codes to people separately and securely, and follow the anonymisation and data-protection protocols of your ethics approval and institution. This is a stand-alone web application: what you type or import is processed only in this browser. Nothing is uploaded, sent to a server or shared, and the app does not save it.</span></p>
            <label class="full">Degree, outcome
              <textarea id="bData" spellcheck="false">degree, outcome
4, 0
2, 0
4, 0
13, 1
4, 0
2, 0
6, 1
1, 0
2, 0
11, 1
5, 1
5, 0
1, 0
10, 0
7, 0
2, 0
3, 1
7, 1
3, 0
6, 0
3, 0
16, 1
7, 1
4, 1
1, 0
3, 0
2, 1
7, 0
1, 1
1, 1
6, 0
2, 0
2, 0
22, 1
2, 1
1, 0
11, 1
4, 1
2, 0
10, 1</textarea>
            </label>
            <label>Prior mean (%)<input id="bPriorMean" type="number" min="0" max="100" step="1" value="50"><small class="field-msg" id="bPriorMean-msg"></small></label>
            <label>Prior strength (pseudo-observations; 0 = none)<input id="bPriorStrength" type="number" min="0" max="1000" step="1" value="0"><small class="field-msg" id="bPriorStrength-msg"></small></label>
            <label>Known population value (%; optional)<input id="bKnown" type="number" min="0" max="100" step="0.1" placeholder="leave blank if unknown"><small class="field-msg" id="bKnown-msg"></small></label>
          </div>
          <div class="body" style="padding-top:0"><div class="alerts" id="bParseAlerts"></div></div>
        </section>
        <div>
          <div class="results">
            <div class="metric"><span>Raw sample proportion</span><strong id="bRaw">–</strong><em id="bRawNote">–</em></div>
            <div class="metric"><span>Degree-weighted (Volz–Heckathorn)</span><strong id="bVH">–</strong><em id="bVHNote">–</em></div>
            <div class="metric"><span>With prior</span><strong id="bPost">–</strong><em id="bPostNote">–</em></div>
            <div class="metric"><span>Difference from known value</span><strong id="bKnownErr">–</strong><em id="bKnownNote">–</em></div>
          </div>
          <section class="panel" aria-labelledby="bDetailTitle">
            <header><h2 id="bDetailTitle">Details</h2></header>
            <div class="body table-wrap"><table class="data" id="bTable"></table>
              <p class="note">The weighted estimate assumes RDS-like recruitment (approximately a random walk, sampling with replacement) and accurately reported degrees; for snowball designs read it as a sensitivity check on the raw proportion. The interval is a Beta-posterior interval that treats respondents as independent (no design effect; see the Design effect supplement). For successive-sampling estimators (Gile 2011) and population-size estimation from RDS data, use the R packages <em>RDS</em> and <em>sspse</em>.</p>
            </div>
          </section>
        </div>
      </div>
      <details class="method">
        <summary>Method and references <span class="tag bayes">Weighting is design-based; the optional prior step is Bayesian</span></summary>
        <div class="prose">
          <p><b>Degree weighting.</b> The Volz–Heckathorn (RDS-II) estimator weights each respondent by the inverse of their reported number of contacts, treating inclusion probability as proportional to degree (Salganik &amp; Heckathorn 2004; Volz &amp; Heckathorn 2008). Equivalently, it compares harmonic-mean degrees between the outcome groups.</p>
          <p><b>The Bayesian step (optional).</b> A Beta prior on the proportion, with mean m and strength s pseudo-observations, is combined with the weighted estimate counted as n observations. This is conjugate Beta–binomial updating (Gelman et al. 2013, ch. 2), and the interval is an equal-tailed Beta posterior interval. With prior strength 0 it reduces to the weighted estimate with its Beta interval. No design effect is applied: the interval treats the respondents as independent and is therefore too narrow for a referral sample. The separate <a href="#deff" data-goto="deff">Design effect (supplement)</a> page shows how much wider it would be under an assumed design effect.</p>
          <p><b>Not implemented here.</b> Successive-sampling estimators (Gile 2011) and population-size estimation from RDS data; see the R packages <i>RDS</i> and <i>sspse</i>.</p>
          <ol class="refs"><li>Volz E, Heckathorn DD (2008). Probability based estimation theory for respondent driven sampling. <em>Journal of Official Statistics</em> 24:79–97.</li><li>Salganik MJ, Heckathorn DD (2004). Sampling and estimation in hidden populations using respondent-driven sampling. <em>Sociological Methodology</em> 34:193–239.</li><li>Gelman A, Carlin JB, Stern HS, Dunson DB, Vehtari A, Rubin DB (2013). <em>Bayesian Data Analysis</em>, 3rd ed. Boca Raton: CRC Press.</li><li>Gile KJ (2011). Improved inference for respondent-driven sampling data with application to HIV prevalence estimation. <em>Journal of the American Statistical Association</em> 106:135–146.</li><li>Handcock MS, Gile KJ, Mar CM (2014). Estimating hidden population size using respondent-driven sampling data. <em>Electronic Journal of Statistics</em> 8:1491–1521.</li></ol>
        </div>
      </details>
    </section>

    <!-- ============================ KS ============================ -->
    <section id="ks" class="tab-view" role="tabpanel" aria-labelledby="tab-ks">
      <div class="topbar">
        <div>
          <h1>Distribution check (Kolmogorov–Smirnov)</h1>
          <p class="lede">Compares the distribution of an attribute among recruited experts with its distribution in the population (Section 3.6). The distance D runs from 0 (identical) to 1.</p>
        </div>
        <div class="status-pill" id="ksStatus" role="status">Ready</div>
      </div>
      <div class="layout">
        <section class="panel" aria-labelledby="ksInputsTitle">
          <header><h2 id="ksInputsTitle">Values</h2><p>Type values or paste two columns from Excel.</p></header>
          <div class="form-grid">
            <p class="privacy-note full" role="note"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><span><b>Data protection.</b> Enter or import only anonymised or pseudonymised data: replace names with codes (e.g. R001), keep the key that links codes to people separately and securely, and follow the anonymisation and data-protection protocols of your ethics approval and institution. This is a stand-alone web application: what you type or import is processed only in this browser. Nothing is uploaded, sent to a server or shared, and the app does not save it.</span></p>
            <div class="excel-widget">
              <div class="excel-toolbar"><span>Column A = sample, column B = population</span><span class="btn-row"><label class="btn file-btn">Import spreadsheet<input type="file" id="ksFile" accept=".xlsx,.csv,.tsv,.txt"></label><a class="btn" href="templates/distribution_check_template.xlsx" download>Template (.xlsx)</a><button class="btn" type="button" id="ksTplCsv">Template (.csv)</button><button class="btn" id="ksAddRows" type="button">Add rows</button></span></div>
              <div class="excel-table-wrap">
                <table class="excel-table" aria-label="Values for the distribution check">
                  <thead><tr><th scope="col">#</th><th scope="col">Sample</th><th scope="col">Population</th></tr></thead>
                  <tbody id="ksGridBody"></tbody>
                </table>
              </div>
            </div>
            <label class="full check"><input id="ksFromPop" type="checkbox" checked> The sample was drawn from this population (the population column includes the sample members)</label>
            <label>Monte Carlo draws<input id="ksDraws" type="number" min="200" max="20000" step="100" value="2000"><small class="field-msg" id="ksDraws-msg"></small></label>
          </div>
        </section>
        <div>
          <div class="results">
            <div class="metric"><span>D (sample vs population)</span><strong id="ksD">–</strong><em>largest gap between the two distributions</em></div>
            <div class="metric"><span>D (sample vs not recruited)</span><strong id="ksDRest">–</strong><em id="ksDRestNote">–</em></div>
            <div class="metric"><span>p-value</span><strong id="ksP">–</strong><em id="ksPNote">–</em></div>
            <div class="metric"><span>Sizes</span><strong id="ksSizes">–</strong><em>sample / population</em></div>
          </div>
          <section class="panel" aria-labelledby="ksReadTitle">
            <header><h2 id="ksReadTitle">Reading</h2></header>
            <div class="body"><div class="alerts" id="ksAlerts"></div>
              <p class="note">When the sample is part of the population, D(sample, population) = (1 − f) × D(sample, not recruited), where f is the share recruited: the distance shrinks as coverage rises whatever the recruitment process, and the usual two-sample p-value is too lenient. The p-value here therefore compares D with random subsets of the same size drawn from the population. Read D as a descriptive distance; a small D does not show that the sample is representative of attributes that were not compared.</p>
            </div>
          </section>
        </div>
      </div>
      <details class="method">
        <summary>Method and references <span class="tag">Frequentist test, not Bayesian</span></summary>
        <div class="prose">
          <p><b>Statistic.</b> The two-sample Kolmogorov–Smirnov distance D, the largest gap between the two empirical distribution functions (Kolmogorov 1933; Smirnov 1948).</p>
          <p><b>p-value.</b> When the sample is part of the population, the p-value is a Monte Carlo test against B random subsets of the same size drawn without replacement, p = (b + 1)/(B + 1), where b subsets are at least as distant (Phipson &amp; Smyth 2010). For independent samples, the asymptotic Kolmogorov distribution with Stephens’ (1970) small-sample adjustment is used.</p>
          <p><b>Identity used.</b> When the sample is a fraction f of the population, the population’s distribution is a mixture of the sample’s and the remainder’s, so D(sample, population) = (1 − f)·D(sample, remainder).</p>
          <ol class="refs"><li>Kolmogorov A (1933). Sulla determinazione empirica di una legge di distribuzione. <em>Giornale dell’Istituto Italiano degli Attuari</em> 4:83–91.</li><li>Smirnov N (1948). Table for estimating the goodness of fit of empirical distributions. <em>Annals of Mathematical Statistics</em> 19:279–281.</li><li>Stephens MA (1970). Use of the Kolmogorov–Smirnov, Cramér–von Mises and related statistics without extensive tables. <em>Journal of the Royal Statistical Society B</em> 32:115–122.</li><li>Phipson B, Smyth GK (2010). Permutation p-values should never be zero: calculating exact p-values when permutations are randomly drawn. <em>Statistical Applications in Genetics and Molecular Biology</em> 9(1): Article 39.</li><li>Christopoulos D, Jose A, Campi M (2026). Optimizing snowball referrals in expert surveys. <em>PLOS One</em> e0344430. doi:10.1371/journal.pone.0344430</li></ol>
        </div>
      </details>
    </section>

    <!-- ============================ ABOUT ============================ -->
    <section id="deff" class="tab-view" role="tabpanel" aria-labelledby="tab-deff">
      <div class="topbar">
        <div>
          <h1>Design effect <span class="supp-badge">Supplement</span></h1>
          <p class="lede">An optional correction of the sample-size benchmark and of the precision of an achieved sample for the extra variance of referral samples.</p>
        </div>
        <div class="status-pill" id="deffStatus" role="status">Ready</div>
      </div>
      <p class="supp-banner" role="note"><b>Not part of the published method.</b> Christopoulos, Jose &amp; Campi (2026) use the simple-random-sample benchmark of Section 2.6 without a design effect, and the method does not discuss one. Nothing on this page feeds into any other page of the calculator. Use it as a sensitivity check alongside the paper’s benchmark, and if you report a corrected figure, state the design effect assumed and its source.</p>

      <div class="layout">
        <section class="panel" aria-labelledby="deInputsTitle">
          <header><h2 id="deInputsTitle">Benchmark and design effect</h2><p>The benchmark inputs mirror the Sample size page.</p></header>
          <div class="form-grid">
            <label>Population size (N)<input id="deN" type="number" min="2" max="1000000" step="1" value="200"><small class="field-msg" id="deN-msg"></small></label>
            <label>Confidence level
              <select id="deConf"><option value="1.645">90%</option><option value="1.96" selected>95%</option><option value="2.576">99%</option></select>
            </label>
            <label>Margin of error (%)<input id="deMoe" type="number" min="0.5" max="50" step="0.5" value="10"><small class="field-msg" id="deMoe-msg"></small></label>
            <label>Expected proportion (%)<input id="deP" type="number" min="1" max="99" step="1" value="50"><small class="field-msg" id="deP-msg"></small></label>
            <label>Response rate (%)<input id="deResp" type="number" min="1" max="100" step="1" value="60"><small class="field-msg" id="deResp-msg"></small></label>
            <div class="btn-row" style="align-self:end"><button class="btn" type="button" id="deCopy">Copy from Sample size page</button></div>
            <label class="full">Assumed design effect D (1 = simple random sample)<input id="deD" type="number" min="1" max="20" step="0.01" value="2"><small class="field-msg" id="deD-msg"></small></label>
            <div class="full preset-row" id="dePresets" role="group" aria-label="Design effects reported in the literature"></div>
            <p class="full note" id="dePresetNote" style="margin:0"></p>
            <label class="full">Completed responses achieved (optional)<input id="deAchieved" type="number" min="1" max="1000000" step="1" placeholder="e.g. 80"><small class="field-msg" id="deAchieved-msg"></small></label>
          </div>
        </section>

        <div>
          <div class="results">
            <div class="metric"><span>Published method (no design effect)</span><strong id="deM1">–</strong><em id="deM1Note">completed responses, Section 2.6</em></div>
            <div class="metric"><span>With design effect D</span><strong id="deM2">–</strong><em id="deM2Note">–</em></div>
            <div class="metric"><span>Effective sample of the responses achieved</span><strong id="deM3">–</strong><em id="deM3Note">enter the responses achieved</em></div>
            <div class="metric"><span>Margin of error achieved</span><strong id="deM4">–</strong><em id="deM4Note">enter the responses achieved</em></div>
          </div>
          <section class="panel" aria-labelledby="deTableTitle">
            <header><h2 id="deTableTitle">Required responses by design effect</h2><p>Same benchmark, different assumed design effects. The first row is the published method.</p></header>
            <div class="body table-wrap"><table class="data" id="deTable"></table></div>
            <div class="body" style="padding-top:0"><div class="alerts" id="deAlerts"></div></div>
          </section>
        </div>
      </div>

      <section class="panel" aria-labelledby="deCompTitle">
        <header><h2 id="deCompTitle">Approximating D from its components (Kish)</h2><p>Optional. Builds an assumed design effect from the variation of the weights and from clustering of respondents by recruiter.</p></header>
        <div class="grid2" style="padding:0 16px 16px">
          <div class="form-grid" style="padding:0">
            <p class="privacy-note full" role="note"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><span><b>Data protection.</b> Enter or import only anonymised or pseudonymised data: replace names with codes (e.g. R001), keep the key that links codes to people separately and securely, and follow the anonymisation and data-protection protocols of your ethics approval and institution. This is a stand-alone web application: what you type or import is processed only in this browser. Nothing is uploaded, sent to a server or shared, and the app does not save it.</span></p>
            <label class="full">Reported degrees of respondents (one per line, or separated by commas)
              <textarea id="deDegrees" rows="5" spellcheck="false" placeholder="e.g. 4, 7, 2, 12, 5 …"></textarea>
              <small class="field-msg" id="deDegrees-msg"></small>
            </label>
            <div class="full btn-row"><button class="btn" type="button" id="deUseBias">Use the degrees from the Degree weighting page</button></div>
            <label>Respondents per recruiter (b)<input id="deB" type="number" min="1" max="20" step="0.1" value="3"><small class="field-msg" id="deB-msg"></small></label>
            <label>Correlation within recruiter (ρ)<input id="deRho" type="number" min="0" max="1" step="0.01" value="0.1"><small class="field-msg" id="deRho-msg"></small></label>
          </div>
          <div>
            <div class="results" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">
              <div class="metric"><span>Weighting, 1 + CV² of 1/degree</span><strong id="deW">–</strong><em id="deWNote">enter degrees</em></div>
              <div class="metric"><span>Clustering, 1 + (b − 1)ρ</span><strong id="deC">–</strong><em id="deCNote">–</em></div>
              <div class="metric"><span>Combined (Kish)</span><strong id="deK">–</strong><em id="deKNote">weighting × clustering</em></div>
            </div>
            <div class="btn-row" style="margin-top:10px"><button class="btn" type="button" id="deApply">Use the combined value as D</button></div>
            <p class="note" style="margin-top:10px">b is the mean number of respondents recruited by the same recruiter (about the number of contacts × the recruitment rate); ρ is how alike their answers are. Both are assumptions: ρ is rarely known before fieldwork. These are approximations derived for probability samples; they do not capture dependence that builds up along long referral chains.</p>
          </div>
        </div>
      </section>

      <details class="method">
        <summary>Method and references <span class="tag">Supplement — not part of the published method</span></summary>
        <div class="prose">
          <p><b>Design effect.</b> The design effect D is the variance of an estimate under the actual sampling design divided by its variance under a simple random sample of the same size (Kish 1965, 1995). A sample of n responses then carries the information of about n / D randomly chosen ones, the effective sample size.</p>
          <p><b>Corrected benchmark.</b> The simple-random-sample requirement n₀ = z²·p(1 − p)/E² is multiplied by D and only then corrected for the finite population, n = n₀D / (1 + (n₀D − 1)/N), capped at N (Kish 1965; Cochran 1977). Applying the correction first and multiplying afterwards would overstate the requirement and could exceed the population. With D = 1 this is the published benchmark.</p>
          <p><b>Precision achieved.</b> For n completed responses, the margin of error is z·√(D·p(1 − p)/n · (N − n)/(N − 1)), and the largest design effect still compatible with ±E is E²·n·(N − 1) / (z²·p(1 − p)·(N − n)).</p>
          <p><b>Why referral samples have D &gt; 1.</b> People recruited by the same recruiter tend to resemble one another, so each adds less independent information; and visible, well-connected experts are more likely to be recruited, so weighting by 1/degree (Volz &amp; Heckathorn 2008) adds variance. Kish’s components approximate these two sources: 1 + CV² of the weights (Kish 1965, 1992) and 1 + (b − 1)ρ for clusters of mean size b with intraclass correlation ρ (Kish 1965), combined as a product, which is conservative under the model of Gabler, Häder &amp; Lahiri (1999). The weighting component can mislead when the outcome is correlated with the weights (Spencer 2000).</p>
          <p><b>What value to assume.</b> There are no published design effects for expert networks. In respondent-driven sampling of hidden populations, Salganik (2006) recommends planning for twice the simple-random-sample size (D = 2); Wejnert et al. (2012) found 2 too low in US studies of people who inject drugs and suggest 4; Johnston et al. (2013) report design effects from 1.2 to 5.9 across nine studies, with a mean of 2.33. Goel &amp; Salganik (2010) show that the variance of RDS estimates on real networks can be far larger than assumed. Rohe (2019) shows that when each respondent refers many others in a strongly clustered network, the design effect is not a constant but grows with the sample size. A design effect is specific to each estimate and each study, and can only be measured after fieldwork (Wejnert et al. 2012).</p>
          <ol class="refs">
            <li>Christopoulos D, Jose A, Campi M (2026). Optimizing snowball referrals in expert surveys. <em>PLOS One</em> e0344430. doi:10.1371/journal.pone.0344430 (the published method, which uses no design effect)</li>
            <li>Kish L (1965). <em>Survey Sampling</em>. New York: Wiley.</li>
            <li>Kish L (1992). Weighting for unequal P<sub>i</sub>. <em>Journal of Official Statistics</em> 8(2):183–200.</li>
            <li>Kish L (1995). Methods for design effects. <em>Journal of Official Statistics</em> 11(1):55–77.</li>
            <li>Cochran WG (1977). <em>Sampling Techniques</em>, 3rd ed. New York: Wiley.</li>
            <li>Gabler S, Häder S, Lahiri P (1999). A model based justification of Kish’s formula for design effects for weighting and clustering. <em>Survey Methodology</em> 25(1):105–106.</li>
            <li>Spencer BD (2000). An approximate design effect for unequal weighting when measurements may correlate with selection probabilities. <em>Survey Methodology</em> 26(2):137–138.</li>
            <li>Volz E, Heckathorn DD (2008). Probability based estimation theory for respondent driven sampling. <em>Journal of Official Statistics</em> 24(1):79–97.</li>
            <li>Salganik MJ (2006). Variance estimation, design effects, and sample size calculations for respondent-driven sampling. <em>Journal of Urban Health</em> 83(7 Suppl):i98–i112. doi:10.1007/s11524-006-9106-x</li>
            <li>Goel S, Salganik MJ (2010). Assessing respondent-driven sampling. <em>PNAS</em> 107(15):6743–6747. doi:10.1073/pnas.1000261107</li>
            <li>Wejnert C, Pham H, Krishna N, Le B, DiNenno E (2012). Estimating design effect and calculating sample size for respondent-driven sampling studies of injection drug users in the United States. <em>AIDS and Behavior</em> 16(4):797–806. doi:10.1007/s10461-012-0147-8</li>
            <li>Johnston LG, Chen YH, Silva-Santisteban A, Raymond HF (2013). An empirical examination of respondent driven sampling design effects among HIV risk groups from studies conducted around the world. <em>AIDS and Behavior</em> 17(6):2202–2210. doi:10.1007/s10461-012-0394-8</li>
            <li>Rohe K (2019). A critical threshold for design effects in network sampling. <em>Annals of Statistics</em> 47(1). doi:10.1214/18-AOS1700</li>
          </ol>
        </div>
      </details>
    </section>

    <section id="about" class="tab-view" role="tabpanel" aria-labelledby="tab-about">
      <div class="topbar">
        <div>
          <h1>About, citation &amp; licence</h1>
          <p class="lede">Sampling Design Calculator, version <span class="app-version">2.5.0</span>.</p>
        </div>
      </div>
      <section class="panel">
        <div class="prose">
          <h3>How to cite</h3>
          <p>If you use this calculator or its results, please cite the paper:</p>
          <pre class="cite" id="citeText">Christopoulos D, Jose A, Campi M. Optimizing snowball referrals in expert surveys. PLOS One. 2026. e0344430. https://doi.org/10.1371/journal.pone.0344430</pre>
          <pre class="cite" id="citeBib">@article{christopoulos2026snowball,
  title   = {Optimizing snowball referrals in expert surveys},
  author  = {Christopoulos, Dimitris and Jose, Alex and Campi, Marta},
  journal = {PLOS One},
  year    = {2026},
  pages   = {e0344430},
  doi     = {10.1371/journal.pone.0344430},
  url     = {https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0344430}
}</pre>
          <div class="btn-row"><button class="btn" type="button" id="copyCite">Copy citation</button><button class="btn" type="button" id="copyBib">Copy BibTeX</button>
            <a class="btn" href="https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0344430" target="_blank" rel="noopener">Read the paper (PLOS One)</a></div>

          <h3>Responsibility and limitations</h3>
          <ul>
            <li>This calculator is a planning aid. Its outputs are simulation-based expectations under stated assumptions (static networks, a fixed recruitment rate, the four generative network families of the paper). Real expert networks, response behaviour and fieldwork constraints differ.</li>
            <li>The coverage threshold (for threshold saturation), the gain limit (for coverage saturation) and the sample-size benchmark are conventions, not guarantees of representativeness or statistical validity. A non-probability sample attains a stated confidence level only under explicit, validated assumptions about selection.</li>
            <li>Users remain responsible for their research design, for its ethical approval and data protection, and for how results are interpreted and reported. Seek statistical advice where decisions are consequential.</li>
            <li>The software is provided “as is”, without warranty of any kind, express or implied; the authors accept no liability for its use (see the MIT licence below).</li>
          </ul>

          <h3>Data protection and privacy</h3>
          <ul>
            <li><b>Stand-alone.</b> The calculator is a stand-alone web application. Everything you type, paste or import is processed inside your browser: nothing is uploaded, sent to a server or shared with anyone, and the app does not store it (only the ticks of the step-by-step guide are remembered by this browser). The page instructs the browser to block network connections and form submissions from it (a Content-Security-Policy). Shareable links contain only the numeric design settings, never nominations or respondent data.</li>
            <li><b>Anonymise before you enter data.</b> Use codes (e.g. R001) rather than names, e-mail addresses or other identifiers, and keep the key that links codes to people separately and securely. Follow the anonymisation and data-protection protocols required by your ethics approval, your institution and the applicable law (for example the UK GDPR or the EU GDPR).</li>
            <li><b>Pseudonymised is not anonymous.</b> Coded nomination data remain personal data while a key exists, and network data can identify people through their pattern of ties even without names. Store and share the files you keep accordingly; the calculator’s privacy does not extend to them.</li>
          </ul>

          <h3>Licence</h3>
          <p>Released under the MIT Licence. Copyright © 2026 Dimitris Christopoulos.</p>
          <pre class="cite">Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.</pre>

          <h3>Three meanings of “saturation”</h3>
          <div class="table-wrap"><table class="data" style="margin:6px 0 10px">
            <thead><tr><th scope="col" style="text-align:left">Term</th><th scope="col" style="text-align:left">Criterion</th><th scope="col" style="text-align:left">What it tells you</th></tr></thead>
            <tbody>
              <tr><td style="text-align:left">Thematic saturation</td><td style="text-align:left;white-space:normal">Further interviews yield no new information (qualitative research; refs 44–47 of the paper)</td><td style="text-align:left;white-space:normal">No threshold from this method; the topology estimate indicates where it can be reached prematurely (clustered small-world networks). See the note in the guide.</td></tr>
              <tr><td style="text-align:left">Threshold saturation</td><td style="text-align:left;white-space:normal">First wave at which cumulative coverage reaches the coverage threshold, 50% by default (Section 2.6)</td><td style="text-align:left;white-space:normal">Enough of the population is recruited (a level)</td></tr>
              <tr><td style="text-align:left">Coverage saturation</td><td style="text-align:left;white-space:normal">First wave after which every gain in cumulative coverage stays below the gain limit, 5 points by default (Section 3.3)</td><td style="text-align:left;white-space:normal">More waves have stopped paying off (a rate)</td></tr>
            </tbody>
          </table></div>
          <p>Threshold and coverage saturation can occur in either order, or one without the other: with a low recruitment rate coverage can level off far below the threshold, and in a large population coverage can pass the threshold while each wave still adds 15–20 points. Threshold saturation is a recommended minimum, so coverage saturation below it is not a reason to stop.</p>

          <h3>Methods and where the Bayesian estimation is</h3>
          <div class="table-wrap"><table class="data" style="margin:6px 0 10px">
            <thead><tr><th scope="col">Page</th><th scope="col" style="text-align:left">Method</th><th scope="col" style="text-align:left">Bayesian?</th></tr></thead>
            <tbody>
              <tr><td>Sample size</td><td style="text-align:left;white-space:normal">Proportion sample size with finite population correction, as in the paper (Cochran 1977); no design effect</td><td style="text-align:left">No</td></tr>
              <tr><td>Snowball design</td><td style="text-align:left;white-space:normal">Monte Carlo simulation of link-tracing recruitment on four network families (the paper; Goodman 1961; network models as cited)</td><td style="text-align:left">No</td></tr>
              <tr><td>Seed selection</td><td style="text-align:left;white-space:normal">Paired simulation; Kolmogorov–Smirnov distance, with an adjustment for sample size</td><td style="text-align:left">No</td></tr>
              <tr><td>Interim analysis</td><td style="text-align:left;white-space:normal">Approximate Bayesian computation for architecture, N and mean degree, with a posterior-predictive wave plan (Tavaré et al. 1997; Pritchard et al. 1999; Beaumont et al. 2002); Frank &amp; Snijders (1994) moment estimators</td><td style="text-align:left"><b>Yes</b> (ABC); Frank–Snijders no</td></tr>
              <tr><td>Degree weighting</td><td style="text-align:left;white-space:normal">Volz–Heckathorn weighting; optional Beta-prior update (Gelman et al. 2013)</td><td style="text-align:left"><b>Optional prior step</b></td></tr>
              <tr><td>Distribution check</td><td style="text-align:left;white-space:normal">Kolmogorov–Smirnov distance; Monte Carlo p-value (Phipson &amp; Smyth 2010)</td><td style="text-align:left">No</td></tr>
              <tr><td>Design effect <em>(supplement)</em></td><td style="text-align:left;white-space:normal">Not part of the published method and not used by any other page: benchmark and precision under an assumed design effect; Kish’s weighting and clustering components (Kish 1965, 1992; Salganik 2006; Wejnert et al. 2012)</td><td style="text-align:left">No</td></tr>
            </tbody>
          </table></div>
          <p>Each page has a “Method and references” box with the details.</p>
          <h3>References</h3>
          <ol class="refs"><li>Christopoulos D, Jose A, Campi M (2026). Optimizing snowball referrals in expert surveys. <em>PLOS One</em> e0344430. doi:10.1371/journal.pone.0344430</li><li>Christopoulos D (2009). Peer Esteem Snowballing: a methodology for expert surveys. Eurostat Conference for New Techniques and Technologies for Statistics, Brussels, pp. 171–179.</li><li>Goodman LA (1961). Snowball sampling. <em>Annals of Mathematical Statistics</em> 32:148–170.</li><li>Frank O, Snijders TAB (1994). Estimating the size of hidden populations using snowball sampling. <em>Journal of Official Statistics</em> 10:53–67.</li><li>Efron B, Tibshirani RJ (1993). <em>An Introduction to the Bootstrap</em>. New York: Chapman &amp; Hall (jackknife, ch. 11).</li><li>Cochran WG (1977). <em>Sampling Techniques</em>, 3rd ed. New York: Wiley.</li><li>Kish L (1965). <em>Survey Sampling</em>. New York: Wiley.</li><li>Erdős P, Rényi A (1961). On the strength of connectedness of a random graph. <em>Acta Mathematica Hungarica</em> 12:261–267.</li><li>Goh K-I, Kahng B, Kim D (2001). Universal behavior of load distribution in scale-free networks. <em>Physical Review Letters</em> 87:278701.</li><li>Cho YS, Kim JS, Park J, Kahng B, Kim D (2009). Percolation transitions in scale-free networks under the Achlioptas process. <em>Physical Review Letters</em> 103:135702.</li><li>Barabási A-L, Albert R (1999). Emergence of scaling in random networks. <em>Science</em> 286:509–512.</li><li>Watts DJ, Strogatz SH (1998). Collective dynamics of ‘small-world’ networks. <em>Nature</em> 393:440–442.</li><li>Csárdi G, Nepusz T (2006). The igraph software package for complex network research. <em>InterJournal Complex Systems</em> 1695.</li><li>Tavaré S, Balding DJ, Griffiths RC, Donnelly P (1997). Inferring coalescence times from DNA sequence data. <em>Genetics</em> 145:505–518.</li><li>Pritchard JK, Seielstad MT, Pérez-Lezaun A, Feldman MW (1999). Population growth of human Y chromosomes: a study of Y chromosome microsatellites. <em>Molecular Biology and Evolution</em> 16:1791–1798.</li><li>Beaumont MA, Zhang W, Balding DJ (2002). Approximate Bayesian computation in population genetics. <em>Genetics</em> 162:2025–2035.</li><li>Marin J-M, Pudlo P, Robert CP, Ryder RJ (2012). Approximate Bayesian computational methods. <em>Statistics and Computing</em> 22:1167–1180.</li><li>Robert CP, Cornuet J-M, Marin J-M, Pillai NS (2011). Lack of confidence in approximate Bayesian computation model choice. <em>PNAS</em> 108:15112–15117.</li><li>Pudlo P, Marin J-M, Estoup A, Cornuet J-M, Gautier M, Robert CP (2016). Reliable ABC model choice via random forests. <em>Bioinformatics</em> 32:859–866.</li><li>Handcock MS, Gile KJ, Mar CM (2014). Estimating hidden population size using respondent-driven sampling data. <em>Electronic Journal of Statistics</em> 8:1491–1521.</li><li>Volz E, Heckathorn DD (2008). Probability based estimation theory for respondent driven sampling. <em>Journal of Official Statistics</em> 24:79–97.</li><li>Salganik MJ, Heckathorn DD (2004). Sampling and estimation in hidden populations using respondent-driven sampling. <em>Sociological Methodology</em> 34:193–239.</li><li>Gile KJ (2011). Improved inference for respondent-driven sampling data with application to HIV prevalence estimation. <em>Journal of the American Statistical Association</em> 106:135–146.</li><li>Gelman A, Carlin JB, Stern HS, Dunson DB, Vehtari A, Rubin DB (2013). <em>Bayesian Data Analysis</em>, 3rd ed. Boca Raton: CRC Press.</li><li>Kolmogorov A (1933). Sulla determinazione empirica di una legge di distribuzione. <em>Giornale dell’Istituto Italiano degli Attuari</em> 4:83–91.</li><li>Smirnov N (1948). Table for estimating the goodness of fit of empirical distributions. <em>Annals of Mathematical Statistics</em> 19:279–281.</li><li>Stephens MA (1970). Use of the Kolmogorov–Smirnov, Cramér–von Mises and related statistics without extensive tables. <em>Journal of the Royal Statistical Society B</em> 32:115–122.</li><li>Phipson B, Smyth GK (2010). Permutation p-values should never be zero: calculating exact p-values when permutations are randomly drawn. <em>Statistical Applications in Genetics and Molecular Biology</em> 9(1): Article 39.</li></ol>
          <p class="note" style="padding:0">The Frank–Snijders estimators are a port of Tom Snijders’ SNOWBALL program and reproduce its output.</p>

          <h3>Version</h3>
          <p>2.5.0 (December 2026): the design effect removed from the method’s calculations (Sample size and Degree weighting), as the published method uses none; a separate Design effect supplement page with the literature.</p>
          <p>2.4.0 (December 2026): threshold saturation and coverage saturation distinguished throughout, with a stipulation that threshold saturation is a recommended minimum and a note on thematic saturation in clustered networks; data-protection notice wherever data are entered, and a policy that blocks network connections from the page; spreadsheet import added to the Python package.</p>
          <p>2.3.0 (December 2026): step-by-step guide following Table 1; method and references on every page; spreadsheet import (.xlsx, .csv) with templates; warning on the downward bias of Frank–Snijders.</p>
          <p>2.2.0 (December 2026): interim analysis estimates the network architecture and a simulation-calibrated population size from wave-2 nominations, and projects the number of waves needed.</p>
          <p>2.1.0 (December 2026): Seed selection page comparing random, degree-maximal, distance-maximised and distance-minimised seeds on coverage and representativeness, with an optional correlation between expertise and visibility.</p>
          <p>2.0.0 (December 2026): wave projections from the paper’s recruitment routine; Frank–Snijders estimators; corrected sample-size, degree-weighting and KS calculations; input validation, shareable links and exports.</p>
        </div>
      </section>
    </section>

    <footer class="app-footer">
      Sampling Design Calculator v<span class="app-version">2.5.0</span> · Planning aid, provided without warranty (MIT licence) ·
      Cite: Christopoulos D, Jose A, Campi M (2026). Optimizing snowball referrals in expert surveys. <em>PLOS One</em>.
      <a href="https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0344430" target="_blank" rel="noopener">doi:10.1371/journal.pone.0344430</a>
    </footer>
  </main>
</div>
<script src="js/model.js"></script>
<script src="js/frank_snijders.js"></script>
<script src="js/sheets.js"></script>
<script src="js/design_effect.js"></script>
<script src="js/ui.js"></script>
</body>
</html>
