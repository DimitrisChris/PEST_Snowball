/*
 * PEST Snowball — spreadsheet import (.xlsx, .csv, .tsv), no dependencies.
 *
 * .xlsx files are ZIP archives of XML. They are unpacked with the browser's
 * built-in DecompressionStream("deflate-raw") and read with a small XML reader.
 * Everything happens locally; no file leaves the computer.
 * Exposes window.PESTSheets in the browser; module.exports in Node (>= 18).
 * MIT licence — see LICENSE.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.PESTSheets = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  /* ---------------------------- delimited text ---------------------------- */

  function parseDelimited(text) {
    text = String(text).replace(/^\uFEFF/, "");
    const firstLines = text.split(/\r?\n/).slice(0, 5).join("\n");
    const count = (ch) => (firstLines.match(new RegExp(ch === "|" ? "\\|" : ch, "g")) || []).length;
    const candidates = ["\t", ";", ",", "|"];
    let delim = ",";
    let best = -1;
    for (const c of candidates) {
      const n = count(c);
      if (n > best) {
        best = n;
        delim = c;
      }
    }
    const rows = [];
    let row = [];
    let cell = "";
    let inQ = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQ) {
        if (ch === '"') {
          if (text[i + 1] === '"') {
            cell += '"';
            i++;
          } else inQ = false;
        } else cell += ch;
      } else if (ch === '"') inQ = true;
      else if (ch === delim) {
        row.push(cell);
        cell = "";
      } else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && text[i + 1] === "\n") i++;
        row.push(cell);
        rows.push(row);
        row = [];
        cell = "";
      } else cell += ch;
    }
    if (cell !== "" || row.length) {
      row.push(cell);
      rows.push(row);
    }
    return rows.map((r) => r.map((c) => c.trim())).filter((r) => r.some((c) => c !== ""));
  }

  /* --------------------------------- zip ---------------------------------- */

  async function inflateRaw(bytes) {
    if (typeof DecompressionStream === "undefined") throw new Error("This browser cannot unpack .xlsx files. Save the sheet as .csv and import that instead.");
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }

  async function unzip(buffer, wanted) {
    const u8 = new Uint8Array(buffer);
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    let eocd = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) {
      if (dv.getUint32(i, true) === 0x06054b50) {
        eocd = i;
        break;
      }
    }
    if (eocd < 0) throw new Error("Not a valid .xlsx file (no ZIP directory found). Older .xls files are not supported: save as .xlsx or .csv.");
    const entries = dv.getUint16(eocd + 10, true);
    let p = dv.getUint32(eocd + 16, true);
    const dec = new TextDecoder();
    const out = {};
    for (let e = 0; e < entries; e++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      const method = dv.getUint16(p + 10, true);
      const csize = dv.getUint32(p + 20, true);
      const nlen = dv.getUint16(p + 28, true);
      const xlen = dv.getUint16(p + 30, true);
      const clen = dv.getUint16(p + 32, true);
      const local = dv.getUint32(p + 42, true);
      const name = dec.decode(u8.subarray(p + 46, p + 46 + nlen));
      p += 46 + nlen + xlen + clen;
      if (wanted && !wanted(name)) continue;
      const lnlen = dv.getUint16(local + 26, true);
      const lxlen = dv.getUint16(local + 28, true);
      const start = local + 30 + lnlen + lxlen;
      const data = u8.subarray(start, start + csize);
      if (method === 0) out[name] = dec.decode(data);
      else if (method === 8) out[name] = dec.decode(await inflateRaw(data));
      else throw new Error(`Unsupported compression in ${name}.`);
    }
    return out;
  }

  /* ------------------------------ xlsx reader ----------------------------- */

  function decodeXml(s) {
    return s.replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (m, e) => {
      if (e === "amp") return "&";
      if (e === "lt") return "<";
      if (e === "gt") return ">";
      if (e === "quot") return '"';
      if (e === "apos") return "'";
      if (e[1] === "x") return String.fromCodePoint(parseInt(e.slice(2), 16));
      return String.fromCodePoint(parseInt(e.slice(1), 10));
    });
  }
  const attr = (tag, name) => {
    const m = tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`));
    return m ? decodeXml(m[1]) : null;
  };
  const textOf = (xml) => {
    let s = "";
    const re = /<t(?:\s[^>]*)?>([\s\S]*?)<\/t>|<t(?:\s[^>]*)?\/>/g;
    let m;
    while ((m = re.exec(xml))) s += m[1] ? decodeXml(m[1]) : "";
    return s;
  };
  function colIndex(ref) {
    const letters = ref.replace(/[^A-Z]/gi, "").toUpperCase();
    let n = 0;
    for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64);
    return n - 1;
  }
  function formatNumber(v) {
    const x = Number(v);
    if (!Number.isFinite(x)) return v;
    return Number.isInteger(x) ? String(x) : String(+x.toPrecision(15));
  }

  function parseSheetXml(xml, shared) {
    const rows = [];
    const rowRe = /<row\b([^>]*)>([\s\S]*?)<\/row>|<row\b[^>]*\/>/g;
    let rm;
    let implicitRow = 0;
    while ((rm = rowRe.exec(xml))) {
      const rAttr = rm[1] ? attr(rm[1], "r") : null;
      const rIdx = rAttr ? parseInt(rAttr, 10) - 1 : implicitRow;
      implicitRow = rIdx + 1;
      const cells = [];
      const body = rm[2] || "";
      const cRe = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
      let cm;
      let implicitCol = 0;
      while ((cm = cRe.exec(body))) {
        const ref = attr(cm[1], "r");
        const ci = ref ? colIndex(ref) : implicitCol;
        implicitCol = ci + 1;
        const t = attr(cm[1], "t");
        const inner = cm[2] || "";
        const vm = inner.match(/<v>([\s\S]*?)<\/v>/);
        let val = "";
        if (t === "s") val = vm ? shared[parseInt(vm[1], 10)] ?? "" : "";
        else if (t === "inlineStr") val = textOf(inner);
        else if (t === "b") val = vm && vm[1] === "1" ? "TRUE" : "FALSE";
        else if (t === "str" || t === "e") val = vm ? decodeXml(vm[1]) : "";
        else val = vm ? formatNumber(decodeXml(vm[1])) : "";
        cells[ci] = String(val).trim();
      }
      for (let i = 0; i < cells.length; i++) if (cells[i] === undefined) cells[i] = "";
      rows[rIdx] = cells;
    }
    const dense = [];
    for (const r of rows) if (r && r.some((c) => c !== "")) dense.push(r);
    return dense;
  }

  async function readXlsx(buffer) {
    const files = await unzip(buffer, (n) => n === "xl/workbook.xml" || n === "xl/_rels/workbook.xml.rels" || n === "xl/sharedStrings.xml" || /^xl\/worksheets\/[^/]+\.xml$/.test(n));
    if (!files["xl/workbook.xml"]) throw new Error("Not an Excel workbook (xl/workbook.xml missing).");
    const shared = [];
    if (files["xl/sharedStrings.xml"]) {
      const siRe = /<si\b[^>]*>([\s\S]*?)<\/si>/g;
      let m;
      while ((m = siRe.exec(files["xl/sharedStrings.xml"]))) shared.push(textOf(m[1]));
    }
    const rels = {};
    const relRe = /<Relationship\b([^>]*)\/?>/g;
    let rm;
    while ((rm = relRe.exec(files["xl/_rels/workbook.xml.rels"] || ""))) {
      const id = attr(rm[1], "Id");
      let target = attr(rm[1], "Target") || "";
      target = target.replace(/^\/?xl\//, "").replace(/^\//, "");
      rels[id] = "xl/" + target;
    }
    const sheets = [];
    const shRe = /<sheet\b([^>]*)\/?>/g;
    let sm;
    while ((sm = shRe.exec(files["xl/workbook.xml"]))) {
      const name = attr(sm[1], "name");
      const rid = attr(sm[1], "r:id");
      const path = rels[rid];
      if (path && files[path]) sheets.push({ name, rows: parseSheetXml(files[path], shared) });
    }
    if (!sheets.length) throw new Error("No worksheets found.");
    return sheets;
  }

  // Read a File/Blob (browser) or {name, buffer} (Node) into sheets.
  async function readSpreadsheet(file) {
    const name = (file.name || "").toLowerCase();
    if (/\.(xls|ods|numbers)$/.test(name)) throw new Error("Only .xlsx, .csv and .tsv files can be read. Save the sheet as .xlsx or .csv.");
    const buffer = file.buffer || (await file.arrayBuffer());
    const u8 = new Uint8Array(buffer);
    const isZip = u8[0] === 0x50 && u8[1] === 0x4b;
    if (isZip) return readXlsx(buffer);
    return [{ name: file.name || "data", rows: parseDelimited(new TextDecoder().decode(u8)) }];
  }

  function pickSheet(sheets, pattern) {
    return sheets.find((s) => pattern.test(s.name)) || sheets[0];
  }

  /* --------------------------- table interpreters ------------------------- */

  const truthy = (v) => /^(1|yes|y|true|t|x|seed|✓)$/i.test(String(v).trim());
  const looksLikeHeader = (row, re) => row.some((c) => re.test(String(c)));

  // Nominations: wide (respondent, [seed], [wave], nominee_1, nominee_2, ...)
  // or long (respondent, nominee, [seed]) — one row per nomination.
  function toNominations(rows) {
    const warnings = [];
    if (!rows.length) return { text: "", seeds: [], warnings: ["The sheet is empty."], respondents: 0, nominations: 0, format: "" };
    const header = rows[0].map((c) => String(c).toLowerCase());
    const hasHeader = looksLikeHeader(header, /respondent|expert|ego|^id$|seed|nomin|named|contact|alter|wave|referr/);
    const body = hasHeader ? rows.slice(1) : rows;
    let rCol = 0;
    let seedCol = -1;
    let waveCol = -1;
    let nomCols = [];
    if (hasHeader) {
      const find = (re) => header.findIndex((h) => re.test(h));
      const r = find(/respondent|expert|ego|^id$|^name$/);
      rCol = r >= 0 ? r : 0;
      seedCol = find(/seed/);
      waveCol = find(/wave/);
      nomCols = header.map((h, i) => i).filter((i) => i !== rCol && i !== seedCol && i !== waveCol && /nomin|named|contact|alter|referr|peer/.test(header[i]));
      if (!nomCols.length) nomCols = header.map((h, i) => i).filter((i) => i !== rCol && i !== seedCol && i !== waveCol);
    } else {
      nomCols = (rows[0] || []).map((c, i) => i).filter((i) => i !== 0);
    }
    const map = new Map();
    const seeds = new Set();
    let nominationCount = 0;
    let selfNom = 0;
    for (const row of body) {
      const id = String(row[rCol] ?? "").trim();
      if (!id) continue;
      if (!map.has(id)) map.set(id, []);
      if (seedCol >= 0 && truthy(row[seedCol])) seeds.add(id);
      if (waveCol >= 0 && String(row[waveCol]).trim() === "0") seeds.add(id);
      const list = map.get(id);
      for (const c of nomCols) {
        for (const raw of String(row[c] ?? "").split(/[,;]+/)) {
          const nm = raw.trim();
          if (!nm) continue;
          if (nm === id) {
            selfNom++;
            continue;
          }
          if (!list.includes(nm)) {
            list.push(nm);
            nominationCount++;
          }
        }
      }
    }
    const repeated = body.length > map.size;
    const format = nomCols.length === 1 && repeated ? "long (one row per nomination)" : "wide (one row per respondent)";
    if (selfNom) warnings.push(`${selfNom} self-nomination(s) ignored.`);
    if (!hasHeader) warnings.push("No header row recognised: the first column was read as the respondent and the others as people named.");
    if (hasHeader && seedCol < 0 && waveCol < 0) warnings.push("No “seed” or “wave” column: enter the seed IDs by hand.");
    const text = [...map].map(([id, l]) => `${id}: ${l.join(", ")}`).join("\n");
    return { text, seeds: [...seeds], warnings, respondents: map.size, nominations: nominationCount, format };
  }

  const numOrNull = (v) => {
    const t = String(v ?? "").trim().replace(",", ".");
    if (t === "") return null;
    const x = Number(t);
    return Number.isFinite(x) ? x : NaN;
  };

  // Distribution check: (sample, population) columns, or (value, recruited)
  // where the population is every row and the sample the recruited rows.
  function toDistribution(rows) {
    const warnings = [];
    if (!rows.length) return { sample: [], population: [], fromPopulation: true, warnings: ["The sheet is empty."], format: "" };
    const header = rows[0].map((c) => String(c).toLowerCase());
    const hasHeader = header.some((h) => h !== "" && !Number.isFinite(Number(h.replace(",", "."))));
    const body = hasHeader ? rows.slice(1) : rows;
    const find = (re) => header.findIndex((h) => re.test(h));
    let sample = [];
    let population = [];
    let format;
    let fromPopulation = true;
    let bad = 0;
    const sCol = hasHeader ? find(/^sample|recruited value|sample value/) : -1;
    const pCol = hasHeader ? find(/^population|population value/) : -1;
    const vCol = hasHeader ? find(/value|expertise|score|attribute|measure/) : -1;
    const iCol = hasHeader ? find(/recruit|in.?sample|selected|responded|respondent|sampled/) : -1;
    if (sCol >= 0 && pCol >= 0) {
      for (const r of body) {
        const a = numOrNull(r[sCol]);
        const b = numOrNull(r[pCol]);
        if (a !== null) Number.isNaN(a) ? bad++ : sample.push(a);
        if (b !== null) Number.isNaN(b) ? bad++ : population.push(b);
      }
      format = "two columns: sample and population";
    } else if (vCol >= 0 && iCol >= 0 && vCol !== iCol) {
      for (const r of body) {
        const v = numOrNull(r[vCol]);
        if (v === null) continue;
        if (Number.isNaN(v)) {
          bad++;
          continue;
        }
        population.push(v);
        if (truthy(r[iCol])) sample.push(v);
      }
      format = "population list with a recruited indicator";
    } else {
      for (const r of body) {
        const a = numOrNull(r[0]);
        const b = numOrNull(r[1]);
        if (a !== null) Number.isNaN(a) ? bad++ : sample.push(a);
        if (b !== null) Number.isNaN(b) ? bad++ : population.push(b);
      }
      format = "first column sample, second column population";
      if (hasHeader) warnings.push("Columns not recognised by name: the first was read as the sample and the second as the population.");
    }
    if (bad) warnings.push(`${bad} non-numeric cell(s) ignored.`);
    return { sample, population, fromPopulation, warnings, format };
  }

  // Degree weighting: (degree, outcome) columns.
  function toDegreeOutcome(rows) {
    const warnings = [];
    if (!rows.length) return { text: "", warnings: ["The sheet is empty."], n: 0 };
    const header = rows[0].map((c) => String(c).toLowerCase());
    const hasHeader = header.some((h) => /degree|contact|outcome|network|y\b/.test(h));
    const body = hasHeader ? rows.slice(1) : rows;
    const find = (re) => header.findIndex((h) => re.test(h));
    const dCol = hasHeader && find(/degree|contacts|network size/) >= 0 ? find(/degree|contacts|network size/) : 0;
    const oCol = hasHeader && find(/outcome|^y$|response|indicator|attribute/) >= 0 ? find(/outcome|^y$|response|indicator|attribute/) : 1;
    const lines = [];
    for (const r of body) {
      const d = String(r[dCol] ?? "").trim();
      const o = String(r[oCol] ?? "").trim();
      if (d === "" && o === "") continue;
      lines.push(`${d}, ${o}`);
    }
    return { text: "degree, outcome\n" + lines.join("\n"), warnings, n: lines.length };
  }

  return { parseDelimited, readXlsx, readSpreadsheet, pickSheet, toNominations, toDistribution, toDegreeOutcome };
});
