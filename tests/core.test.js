const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const DATA = require("../js/data.js");
const C = require("../js/core.js");
const MAP = require("../js/map-data.js");

test("data passes every rule (sources, both languages, totals add up)", () => {
  assert.deepEqual(C.validate(DATA), []);
});

test("curb ramp totals match the City's FY26 report", () => {
  const t = C.curbTotals(DATA.CURB);
  assert.equal(t.built, 4112);
  assert.equal(t.pct, 41.1);
  assert.equal(t.asOf, "2026-06-30");
  assert.deepEqual(C.cumulative(DATA.CURB).map(c => c.total), [104, 949, 2650, 4112]);
});

test("milestones 1 and 2 met early, by the year they were reached; later ones ahead", () => {
  const m = C.milestones(DATA.CURB);
  assert.equal(m[0].status, "met"); assert.equal(m[0].metBy, "2025-06-30"); assert.equal(m[0].metTotal, 2650);
  assert.equal(m[1].status, "met"); assert.equal(m[1].metBy, "2026-06-30");
  assert.equal(m[2].status, "ahead"); assert.equal(m[2].remaining, 1888);
});

test("pace to the next milestone and for the whole settlement", () => {
  const p = C.nextMilestonePace(DATA.CURB);
  assert.equal(p.milestone, 3);
  assert.equal(p.remaining, 1888);
  assert.ok(p.perYearNeeded > 300 && p.perYearNeeded < 400, String(p.perYearNeeded));
  assert.equal(p.onPace, true);
  assert.equal(C.settlementPace(DATA.CURB), 667);
});

test("station status: on time, early, late, under construction, past the promised date", () => {
  const by = id => DATA.STATIONS.find(s => s.id === id);
  const susq = C.stationStatus(by("susquehanna-dauphin"), "2026-12-12");
  assert.equal(susq.status, "delivered"); assert.equal(susq.onTime, true); assert.equal(susq.early, false);
  assert.equal(C.stationStatus(by("15th-st"), "2026-12-12").early, true);
  const tm = C.stationStatus(by("tasker-morris"), "2026-12-12");
  assert.equal(tm.status, "delivered"); assert.equal(tm.onTime, false); assert.equal(tm.monthsVsFirst, 22);
  const erie = C.stationStatus(by("erie"), "2026-12-12");
  assert.equal(erie.status, "past"); assert.equal(erie.costChangePct, 65);
  const erieEarly = C.stationStatus(by("erie"), "2026-06-01");
  assert.equal(erieEarly.status, "construction");
  const eleventh = C.stationStatus(by("11th-st"), "2026-12-12");
  assert.equal(eleventh.status, "construction"); assert.equal(eleventh.costChangePct, 85);
});

test("months between dates", () => {
  assert.equal(C.monthsBetween("2023-12-31", "2025-10-24"), 22);
  assert.equal(C.monthsBetween("2021-03-19", "2019-10-21"), -17);
  assert.equal(C.monthsBetween("2026-01-15", "2026-01-15"), 0);
});

test("published CSV files match js/data.js", () => {
  const dir = path.join(__dirname, "..", "data");
  assert.equal(fs.readFileSync(path.join(dir, "curb-ramps-by-year.csv"), "utf8"), C.curbCsv(DATA));
  assert.equal(fs.readFileSync(path.join(dir, "septa-station-promises.csv"), "utf8"), C.stationsCsv(DATA));
  assert.equal(fs.readFileSync(path.join(dir, "septa-station-pipeline.csv"), "utf8"), C.pipelineCsv(DATA));
  assert.equal(fs.readFileSync(path.join(dir, "curb-ramp-locations.csv"), "utf8"), C.rampLocationsCsv(MAP));
  assert.equal(fs.readFileSync(path.join(dir, "curb-ramps-by-council-district.csv"), "utf8"), C.rampsByDistrictCsv(MAP));
});

test("CSV cells are quoted when needed", () => {
  assert.equal(C.csvCell('He said "hi", then left'), '"He said ""hi"", then left"');
  assert.equal(C.csvCell(null), "");
});

test("watcher: finds report PDFs, project pages and project lines", () => {
  const city = '<a href="/media/2025/FY25.pdf">FY25</a> <a href="https://www.phila.gov/media/2026/FY26.pdf?x=1">FY26</a> <a href="/about">x</a>';
  assert.deepEqual(C.pdfLinks(city, "https://www.phila.gov/documents/x/"), ["https://www.phila.gov/media/2025/FY25.pdf", "https://www.phila.gov/media/2026/FY26.pdf"]);
  const septa = '<a href="/initiatives/station-accessibility-program/erie-station-improvements/">Erie</a><a href="/news/">n</a>';
  assert.deepEqual(C.linksUnder(septa, "https://www.septa.org/initiatives/station-accessibility-program/", "https://www.septa.org/initiatives/station-accessibility-program/"), ["https://www.septa.org/initiatives/station-accessibility-program/erie-station-improvements"]);
  const tip = "<ul><li>Erie Station on the Broad Street Line - $38M (Prior Years &ndash; FY 2027)</li><li>Bicycle program - $3M</li></ul>";
  assert.deepEqual(C.projectLines(tip), ["Erie Station on the Broad Street Line - $38M (Prior Years - FY 2027)"]);
  assert.deepEqual(C.diff(["a", "b"], ["b", "c"]), { added: ["c"], removed: ["a"] });
});

test("ramp map: sourced, 10 districts, every listed ramp ID accounted for", () => {
  assert.deepEqual(C.validateMap(MAP), []);
  assert.deepEqual(MAP.years.map(y => y.fy), ["FY24", "FY25", "FY26"]);
  for (const y of MAP.years) {
    const s = C.mapSummary(MAP, y.fy);
    assert.equal(s.placed + s.unplaced, y.listedIds);
    assert.ok(s.placed / y.listedIds > 0.97, y.fy + " places at least 97% of listed ramps");
  }
});

test("ramp map: district counts include border ramps in each district they touch", () => {
  const fixture = {
    years: [{ fy: "FY26", listedIds: 6, statedTotal: 6 }],
    districts: [{ d: 1 }, { d: 2 }],
    points: [["FY26", "A & B", 2, [1], 0, 0], ["FY26", "C & D", 3, [1, 2], 0, 0], ["FY26", "E & F", 1, null, null, null]]
  };
  assert.deepEqual(C.mapDistricts(fixture, "FY26"), [
    { d: 1, inside: 2, border: 3, total: 5, spots: 2 },
    { d: 2, inside: 0, border: 3, total: 3, spots: 1 }
  ]);
  const s = C.mapSummary(fixture, "FY26");
  assert.equal(s.placed, 5); assert.equal(s.unplaced, 1); assert.equal(s.border, 3);
  assert.equal(s.most.d, 1); assert.equal(s.least.d, 2);
});

test("ramp map: placed points stay close to the City's yearly built totals", () => {
  const built = Object.fromEntries(DATA.CURB.years.map(y => [y.fy, y.built]));
  for (const y of MAP.years) assert.ok(Math.abs(y.listedIds - built[y.fy]) / built[y.fy] < 0.05, y.fy);
});
