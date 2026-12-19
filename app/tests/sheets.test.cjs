// Run from the app folder:  node --test   (Node 18 or later)
// Spreadsheet import: reads the shipped .xlsx templates and delimited text.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const S = require("../js/sheets.js");

const load = async (name) => {
  const buf = fs.readFileSync(path.join(__dirname, "..", "templates", name));
  return S.readSpreadsheet({ name, buffer: buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) });
};

test("nominations template: wide and long layouts", async () => {
  const sheets = await load("interim_nominations_template.xlsx");
  const wide = S.toNominations(S.pickSheet(sheets, /nomin/i).rows);
  assert.equal(wide.respondents, 30);
  assert.equal(wide.nominations, 217);
  assert.equal(wide.seeds.length, 5);
  const long = S.toNominations(sheets.find((s) => /long/.test(s.name)).rows);
  assert.equal(long.format, "long (one row per nomination)");
  assert.ok(long.respondents >= 2);
});

test("distribution template: indicator and two-column layouts", async () => {
  const sheets = await load("distribution_check_template.xlsx");
  const a = S.toDistribution(sheets[0].rows);
  assert.equal(a.sample.length, 12);
  assert.equal(a.population.length, 30);
  const b = S.toDistribution(sheets.find((s) => /two/.test(s.name)).rows);
  assert.deepEqual([b.sample.length, b.population.length], [12, 30]);
});

test("degree-weighting template", async () => {
  const sheets = await load("degree_weighting_template.xlsx");
  const r = S.toDegreeOutcome(sheets[0].rows);
  assert.equal(r.n, 40);
});

test("delimited text: delimiter detection and quoted fields", () => {
  assert.deepEqual(S.parseDelimited('a;b;c\n1;"x;y";3\n'), [["a", "b", "c"], ["1", "x;y", "3"]]);
  assert.deepEqual(S.parseDelimited("a\tb\n1\t2"), [["a", "b"], ["1", "2"]]);
  const r = S.toNominations(S.parseDelimited("respondent_id,seed,nominee_1,nominee_2\nA,yes,B,C\nB,,A,\n"));
  assert.deepEqual([r.respondents, r.nominations, r.seeds], [2, 3, ["A"]]);
});
