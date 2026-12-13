/* Follow the Ramp Money — pure logic, no DOM. Browser: window.FRM_CORE. Node: require("./core.js"). */
(function (root) {
  "use strict";
  var DAY = 86400000;

  function parseDate(s) {
    if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
    var p = s.split("-").map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2], 12));
    return (d.getUTCFullYear() === p[0] && d.getUTCMonth() === p[1] - 1 && d.getUTCDate() === p[2]) ? d : null;
  }
  function daysBetween(a, b) { var x = parseDate(a), y = parseDate(b); return x && y ? Math.round((y - x) / DAY) : null; }
  /* Whole months from a to b (negative if b is earlier), counting a partial month as a month. */
  function monthsBetween(a, b) {
    var x = parseDate(a), y = parseDate(b);
    if (!x || !y) return null;
    var m = (y.getUTCFullYear() - x.getUTCFullYear()) * 12 + (y.getUTCMonth() - x.getUTCMonth());
    if (m >= 0 && y.getUTCDate() > x.getUTCDate()) m += 1;
    if (m < 0 && y.getUTCDate() < x.getUTCDate()) m -= 1;
    return m;
  }

  /* ---------- Curb ramps ---------- */
  function curbTotals(CURB) {
    var built = 0, asOf = null;
    CURB.years.forEach(function (y) { built += y.built; asOf = y.end; });
    return { built: built, asOf: asOf, pct: Math.round((built / CURB.goal) * 1000) / 10, matchesReport: built === CURB.reportedCumulative };
  }

  /* Running totals at the end of each reported year. */
  function cumulative(CURB) {
    var sum = 0;
    return CURB.years.map(function (y) { sum += y.built; return { fy: y.fy, end: y.end, total: sum }; });
  }

  /* A milestone is met when a year-end total first reaches it; early if that year ended before the due date. */
  function milestones(CURB) {
    var cum = cumulative(CURB), t = curbTotals(CURB);
    return CURB.milestones.map(function (m) {
      var hit = null;
      for (var i = 0; i < cum.length; i++) if (cum[i].total >= m.count) { hit = cum[i]; break; }
      var status = hit ? (daysBetween(hit.end, m.due) >= 0 ? "met" : "metLate") : (daysBetween(t.asOf, m.due) < 0 ? "unknown" : "ahead");
      return { n: m.n, count: m.count, due: m.due, status: status, remaining: Math.max(0, m.count - t.built), metBy: hit ? hit.end : null, metTotal: hit ? hit.total : null };
    });
  }

  /* What it takes to reach the next milestone, compared with the most recent full year. */
  function nextMilestonePace(CURB) {
    var t = curbTotals(CURB);
    var next = null;
    for (var i = 0; i < CURB.milestones.length; i++) if (CURB.milestones[i].count > t.built) { next = CURB.milestones[i]; break; }
    if (!next) return null;
    var years = daysBetween(t.asOf, next.due) / 365.25;
    var last = CURB.years[CURB.years.length - 1];
    var needed = Math.ceil((next.count - t.built) / years);
    return { milestone: next.n, count: next.count, due: next.due, remaining: next.count - t.built, perYearNeeded: needed, lastYear: last.fy, lastYearBuilt: last.built, onPace: last.built >= needed };
  }

  /* Average built per year that the whole settlement needs: 10,000 over 15 years. */
  function settlementPace(CURB) {
    var years = daysBetween(CURB.periodStart, CURB.periodEnd) / 365.25;
    return Math.round(CURB.goal / years);
  }

  /* ---------- SEPTA stations ---------- */
  function stationStatus(st, today) {
    var first = st.promises[0], latest = st.promises[st.promises.length - 1];
    var firstCost = null, latestCost = null;
    st.promises.forEach(function (p) { if (p.cost != null) { if (firstCost == null) firstCost = p.cost; latestCost = p.cost; } });
    if (st.deliveredCost != null) latestCost = st.deliveredCost;
    if (st.latestCost != null) latestCost = st.latestCost;
    var out = {
      id: st.id, firstPromise: first, latestPromise: latest,
      firstCost: firstCost, latestCost: latestCost,
      costChangePct: (firstCost && latestCost) ? Math.round(((latestCost - firstCost) / firstCost) * 100) : null,
      promiseCount: st.promises.length
    };
    if (st.delivered) {
      out.status = "delivered";
      out.monthsVsFirst = monthsBetween(first.by, st.delivered);
      out.onTime = out.monthsVsFirst <= 0;
      out.early = out.monthsVsFirst <= -12;
    } else if (parseDate(today) && daysBetween(latest.by, today) > 0) {
      out.status = "past";
      out.monthsPast = monthsBetween(latest.by, today);
    } else {
      out.status = st.status || "planned";
    }
    return out;
  }

  /* ---------- Data rules ---------- */
  function validate(DATA) {
    var e = [];
    function bi(o, w) { if (!o || !o.en || !o.es) e.push(w + ": needs English and Spanish"); else if (/—/.test(o.en + o.es)) e.push(w + ": no em dashes"); }
    function https(u, w) { if (!/^https:\/\//.test(u || "")) e.push(w + ": needs an https source"); }
    var C = DATA.CURB;
    if (!curbTotals(C).matchesReport) e.push("curb: yearly totals don't add up to the reported cumulative " + C.reportedCumulative);
    C.years.forEach(function (y) { https(y.source, "curb " + y.fy); bi(y.label, "curb " + y.fy + " label"); if (!parseDate(y.end)) e.push("curb " + y.fy + ": bad end date"); });
    var H = C.latestHow, sumHow = H.items.reduce(function (a, b) { return a + b.count; }, 0);
    var hy = C.years.filter(function (y) { return y.fy === H.fy; })[0];
    if (!hy) e.push("curb: latestHow year " + H.fy + " is not in years");
    else if (sumHow !== hy.built) e.push("curb: " + H.fy + " delivery methods (" + sumHow + ") don't add up to " + hy.built);
    https(H.source, "curb latestHow");
    H.items.forEach(function (h) { bi(h.label, "curb how " + h.key); });
    if (C.reportNote) { bi(C.reportNote, "curb reportNote"); https(C.reportNoteSource, "curb reportNote"); }
    C.years.forEach(function (y) { if (y.firstReported != null) https(y.firstReportedSource, "curb " + y.fy + " firstReported"); });
    C.milestones.forEach(function (m, i) { if (!parseDate(m.due)) e.push("milestone " + m.n + ": bad date"); if (i && m.count <= C.milestones[i - 1].count) e.push("milestones must increase"); });
    C.reports.forEach(function (r) { https(r.source, "report " + r.fy); });
    C.requestPromise.forEach(function (r, i) { bi(r.settlement, "request " + i + " settlement"); bi(r.three11, "request " + i + " 311"); });
    bi(C.underlyingData, "curb underlyingData");
    DATA.STATIONS.forEach(function (s) {
      if (!s.promises || !s.promises.length) e.push(s.id + ": needs a promise");
      (s.promises || []).forEach(function (p, i) {
        var w = s.id + " promise " + (i + 1);
        if (!parseDate(p.said) || !parseDate(p.by)) e.push(w + ": bad dates"); bi(p.text, w + " text"); https(p.source, w); if (!p.who) e.push(w + ": who said it?");
        if (p.saidLabel) bi(p.saidLabel, w + " saidLabel");
        if (i && parseDate(p.said) && daysBetween(s.promises[i - 1].said, p.said) < 0) e.push(w + ": promises must be in date order");
      });
      if (s.delivered) { if (!parseDate(s.delivered)) e.push(s.id + ": bad delivered date"); https(s.deliveredSource, s.id + " delivered"); }
      if (s.notes) bi(s.notes, s.id + " notes");
      if (s.latestCost != null) https(s.latestCostSource, s.id + " latest cost");
    });
    DATA.PIPELINE.forEach(function (p) { if (!(p.then.cost > 0) || !(p.now.cost > 0) || !p.then.year) e.push("pipeline " + p.name + ": incomplete"); });
    https(DATA.PIPELINE_SOURCES.then, "pipeline then"); https(DATA.PIPELINE_SOURCES.now, "pipeline now");
    DATA.CLAIMS.forEach(function (c, i) {
      bi(c.topic, "claim " + i);
      c.items.forEach(function (x, j) { bi(x.quote, "claim " + i + "." + j); https(x.source, "claim " + i + "." + j); if (!parseDate(x.said)) e.push("claim " + i + "." + j + ": bad date"); });
    });
    return e;
  }

  /* ---------- CSV (published in data/) ---------- */
  function csvCell(v) {
    if (v == null) return "";
    var s = String(v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function toCsv(rows) { return rows.map(function (r) { return r.map(csvCell).join(","); }).join("\n") + "\n"; }

  function curbCsv(DATA) {
    var rows = [["fiscal_year", "period", "period_end", "ramps_built_and_deemed_compliant", "ramps_released_for_construction", "first_reported_built", "source"]];
    DATA.CURB.years.forEach(function (y) { rows.push([y.fy, y.label.en, y.end, y.built, y.released, y.firstReported, y.source]); });
    return toCsv(rows);
  }
  function stationsCsv(DATA) {
    var rows = [["station", "line", "record", "date_said", "promise_or_event", "promised_by", "cost_millions_usd", "who", "source"]];
    DATA.STATIONS.forEach(function (s) {
      s.promises.forEach(function (p) { rows.push([s.name, s.line, "promise", p.said, p.text.en, p.by, p.cost, p.who, p.source]); });
      if (s.delivered) rows.push([s.name, s.line, "delivered", s.delivered, "Completed", "", s.deliveredCost, "Completion report", s.deliveredSource]);
    });
    return toCsv(rows);
  }
  function pipelineCsv(DATA) {
    var rows = [["station", "line", "target_year_2022", "cost_2022_millions_usd", "current_plan_years", "current_plan_cost_millions_usd", "source_2022", "source_current"]];
    DATA.PIPELINE.forEach(function (p) { rows.push([p.name, p.line, p.then.year, p.then.cost, p.now.span, p.now.cost, DATA.PIPELINE_SOURCES.then, DATA.PIPELINE_SOURCES.now]); });
    return toCsv(rows);
  }

  /* ---------- Source watcher helpers (used by scripts/check-sources.js) ---------- */
  function absolute(href, base) { try { return new URL(href, base).href; } catch (e) { return null; } }
  /* Every PDF link on a page, sorted and de-duplicated. A new report shows up as a new link. */
  function pdfLinks(html, base) {
    var out = {}, re = /href\s*=\s*["']([^"']+\.pdf)(?:[?#][^"']*)?["']/gi, m;
    while ((m = re.exec(html))) { var u = absolute(m[1], base); if (u) out[u] = true; }
    return Object.keys(out).sort();
  }
  /* Lines of visible text that mention a station, a dollar amount and a fiscal year. */
  function projectLines(html) {
    var text = String(html).replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<(br|\/p|\/li|\/div|\/tr|\/h\d)[^>]*>/gi, "\n").replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#8211;|&ndash;/g, "-").replace(/&#8217;|&rsquo;/g, "'");
    var lines = text.split("\n").map(function (l) { return l.replace(/\s+/g, " ").trim(); });
    return lines.filter(function (l) { return /Station/.test(l) && /\$\s?\d/.test(l) && /FY\s?\d{4}/.test(l); });
  }
  /* Links under a path, such as SEPTA's station accessibility program pages. */
  function linksUnder(html, base, prefix) {
    var out = {}, re = /href\s*=\s*["']([^"']+)["']/gi, m;
    while ((m = re.exec(html))) {
      var u = absolute(m[1], base);
      if (u && u.indexOf(prefix) === 0) out[u.replace(/[#?].*$/, "").replace(/\/$/, "")] = true;
    }
    return Object.keys(out).sort();
  }
  function diff(before, after) {
    var b = {}, a = {};
    (before || []).forEach(function (x) { b[x] = true; });
    (after || []).forEach(function (x) { a[x] = true; });
    return { added: (after || []).filter(function (x) { return !b[x]; }), removed: (before || []).filter(function (x) { return !a[x]; }) };
  }

  /* ---- Ramp map (js/map-data.js) ---- */
  // fy is "FY24", "FY25", "FY26" or "all". A point on a district line counts in each district it touches.
  function mapPoints(MAP, fy) { return MAP.points.filter(function (p) { return fy === "all" || p[0] === fy; }); }
  function mapDistricts(MAP, fy) {
    var by = {};
    MAP.districts.forEach(function (d) { by[d.d] = { d: d.d, inside: 0, border: 0, total: 0, spots: 0 }; });
    mapPoints(MAP, fy).forEach(function (p) {
      if (!p[3]) return;
      p[3].forEach(function (d) {
        var r = by[d];
        if (p[3].length > 1) r.border += p[2]; else r.inside += p[2];
        r.total += p[2]; r.spots += 1;
      });
    });
    return MAP.districts.map(function (d) { return by[d.d]; });
  }
  function mapSummary(MAP, fy) {
    var s = { listedIds: 0, statedTotal: 0, placed: 0, unplaced: 0, border: 0, spots: 0 };
    MAP.years.forEach(function (y) { if (fy === "all" || y.fy === fy) { s.listedIds += y.listedIds; s.statedTotal += y.statedTotal; } });
    mapPoints(MAP, fy).forEach(function (p) {
      if (!p[3]) { s.unplaced += p[2]; return; }
      s.placed += p[2]; s.spots += 1;
      if (p[3].length > 1) s.border += p[2];
    });
    var tops = mapDistricts(MAP, fy).slice().sort(function (a, b) { return b.total - a.total || a.d - b.d; });
    s.most = tops[0]; s.least = tops[tops.length - 1];
    return s;
  }
  function validateMap(MAP) {
    var errs = [], ds = {};
    MAP.districts.forEach(function (d) { ds[d.d] = true; if (!/^M[\d. LMZ-]+$/.test(d.path)) errs.push("district " + d.d + " path"); });
    if (MAP.districts.length !== 10) errs.push("expected 10 Council districts");
    ["centerlines", "districts"].forEach(function (k) { if (!/^https:\/\//.test((MAP.sources || {})[k] || "")) errs.push("missing source: " + k); });
    MAP.years.forEach(function (y) {
      if (!/^https:\/\/www\.phila\.gov\//.test(y.source)) errs.push(y.fy + " source");
      var sum = 0;
      mapPoints(MAP, y.fy).forEach(function (p) { sum += p[2]; });
      if (sum !== y.listedIds) errs.push(y.fy + " points add to " + sum + ", not " + y.listedIds);
    });
    MAP.points.forEach(function (p, i) {
      if (!p[3]) { if (p[4] !== null) errs.push("point " + i + " has a spot but no district"); return; }
      p[3].forEach(function (d) { if (!ds[d]) errs.push("point " + i + " district " + d); });
      if (!(p[4] >= 0 && p[4] <= MAP.width && p[5] >= 0 && p[5] <= MAP.height)) errs.push("point " + i + " off the map");
    });
    return errs;
  }
  function rampLocationsCsv(MAP) {
    var src = {};
    MAP.years.forEach(function (y) { src[y.fy] = y.source; });
    var rows = [["fiscal_year", "intersection_as_listed", "ramp_ids_listed", "council_districts", "longitude", "latitude", "source"]];
    MAP.points.forEach(function (p) { rows.push([p[0], p[1], p[2], p[3] ? p[3].join(" ") : "", p[6], p[7], src[p[0]]]); });
    return toCsv(rows);
  }
  function rampsByDistrictCsv(MAP) {
    var rows = [["council_district", "fiscal_year", "ramps_inside", "ramps_on_district_line", "ramps_total", "intersections"]];
    MAP.years.map(function (y) { return y.fy; }).concat(["all"]).forEach(function (fy) {
      mapDistricts(MAP, fy).forEach(function (r) { rows.push([r.d, fy === "all" ? "FY24-FY26" : fy, r.inside, r.border, r.total, r.spots]); });
    });
    return toCsv(rows);
  }

  var CORE = {
    parseDate: parseDate, daysBetween: daysBetween, monthsBetween: monthsBetween,
    curbTotals: curbTotals, cumulative: cumulative, milestones: milestones, nextMilestonePace: nextMilestonePace, settlementPace: settlementPace,
    stationStatus: stationStatus, validate: validate,
    csvCell: csvCell, curbCsv: curbCsv, stationsCsv: stationsCsv, pipelineCsv: pipelineCsv,
    pdfLinks: pdfLinks, projectLines: projectLines, linksUnder: linksUnder, diff: diff,
    mapPoints: mapPoints, mapDistricts: mapDistricts, mapSummary: mapSummary, validateMap: validateMap,
    rampLocationsCsv: rampLocationsCsv, rampsByDistrictCsv: rampsByDistrictCsv
  };
  root.FRM_CORE = CORE;
  if (typeof module !== "undefined" && module.exports) module.exports = CORE;
})(typeof globalThis !== "undefined" ? globalThis : this);
