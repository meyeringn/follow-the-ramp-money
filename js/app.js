/* Follow the Ramp Money — DOM wiring only. */
(function () {
  "use strict";
  var D = window.FRM_DATA, C = window.FRM_CORE, I = window.FRM_I18N, M = window.FRM_MAP;
  var $ = function (s) { return document.querySelector(s); };
  var state = { lang: "en", filter: "all", fy: "FY26" };
  var SVGNS = "http://www.w3.org/2000/svg";

  function t() { return I.T[state.lang]; }
  function f(s, v) { return I.fmt(s, v); }
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "className") n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  function svg(tag, attrs) { var n = document.createElementNS(SVGNS, tag); Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); }); return n; }
  function num(n) { return new Intl.NumberFormat(state.lang === "es" ? "es-US" : "en-US").format(n); }
  function date(s, opts) {
    var d = C.parseDate(s);
    if (!d) return s;
    return new Intl.DateTimeFormat(state.lang === "es" ? "es-US" : "en-US", Object.assign({ year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }, opts || {})).format(d);
  }
  function money(n) { return f(t().millions, { n: (Math.round(n * 100) / 100).toString() }); }
  function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function src(url, label) { return el("a", { href: url, className: "src", text: label || t().srcLabel }); }
  function host(u) { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return u; } }
  function who(w) { return (state.lang === "es" && t().whoMap && t().whoMap[w]) || w; }
  function say(id, msg) { var s = $(id); s.textContent = ""; setTimeout(function () { s.textContent = msg; }, 60); }

  /* ---------- Curb ramps ---------- */
  function renderCurb() {
    var L = t(), CU = D.CURB, tot = C.curbTotals(CU);
    $("#curbSub").textContent = f(L.curbSub, { "case": CU.caseName, goal: num(CU.goal), start: date(CU.periodStart), end: date(CU.periodEnd) });

    var r = $("#curbReceipt");
    r.textContent = "";
    r.appendChild(el("p", { className: "receipt__head", text: L.rcptHead }));
    var tbl = el("table", { className: "lines" });
    var tb = el("tbody");
    CU.years.forEach(function (y) {
      tb.appendChild(el("tr", {}, [
        el("th", { scope: "row" }, [el("span", { className: "fy", text: y.fy }), " ", el("span", { className: "period", text: y.label[state.lang] })]),
        el("td", { className: "n" }, [num(y.built), " ", src(y.source, "↗"), y.firstReported != null ? el("span", { className: "revised" }, [f(L.revised, { n: num(y.firstReported) }), " ", src(y.firstReportedSource, "↗")]) : null])
      ]));
    });
    tb.appendChild(el("tr", { className: "total" }, [el("th", { scope: "row", text: L.rcptTotal }), el("td", { className: "n", text: num(tot.built) })]));
    tbl.appendChild(tb);
    r.appendChild(tbl);
    tb.querySelectorAll("a.src").forEach(function (a) { a.setAttribute("aria-label", L.srcLabel); });

    // Sidewalk waffle: 100 concrete squares, each one 100 ramps. Thick lines mark each 2,000 milestone.
    var squares = Math.round(tot.built / (CU.goal / 100) * 10) / 10;
    var grid = el("div", { className: "waffle", role: "img", "aria-label": f(L.rcptBar, { built: num(tot.built), goal: num(CU.goal), pct: tot.pct, date: date(tot.asOf) }) });
    for (var q = 0; q < 100; q++) {
      var fill = Math.max(0, Math.min(1, squares - q));
      var cls = "slab" + (fill >= 1 ? " slab--full" : fill > 0 ? " slab--part" : "") + (Math.floor(q / 10) % 2 === 1 && q < 90 ? " slab--ms" : "");
      grid.appendChild(el("span", { className: cls, "aria-hidden": "true" }));
    }
    r.appendChild(grid);
    r.appendChild(el("p", { className: "waffle__key", text: L.waffleKey }));
    r.appendChild(el("p", { className: "receipt__sum", text: f(L.rcptOf, { pct: tot.pct, goal: num(CU.goal), date: date(tot.asOf) }) }));

    r.appendChild(el("p", { className: "receipt__head receipt__head--small", text: L.msHead }));
    var ms = el("ol", { className: "milestones" });
    C.milestones(CU).forEach(function (m) {
      var status = m.status === "met"
        ? el("span", { className: "stamp stamp--ok", text: L.msMet })
        : el("span", { className: "status", text: m.status === "ahead" ? f(L.msAhead, { remaining: num(m.remaining) }) : L.msUnknown });
      var li = el("li", { className: "ms ms--" + m.status }, [el("span", { text: f(L.msLine, { n: m.n, count: num(m.count), due: date(m.due) }) }), " ", status]);
      if (m.status === "met") li.appendChild(el("span", { className: "status", text: " " + f(L.msMetDetail, { built: num(m.metTotal), asOf: date(m.metBy) }) }));
      ms.appendChild(li);
    });
    r.appendChild(ms);
    var p = C.nextMilestonePace(CU);
    if (p) {
      r.appendChild(el("p", { className: "receipt__note", text: f(L.pace, { count: num(p.count), due: date(p.due), per: num(p.perYearNeeded), last: num(p.lastYearBuilt), fy: p.lastYear }) + " " + (p.onPace ? L.paceOn : L.paceOff) }));
    }
    r.appendChild(el("p", { className: "receipt__note", text: f(L.avg, { avg: num(C.settlementPace(CU)) }) }));
    r.appendChild(el("p", { className: "srcline" }, [L.sources + ": ", src(CU.milestoneSource, L.sSettle4), " · ", src(CU.goalSource, L.sFY24), " · ", src(CU.reportedCumulativeSource, L.sFY26)]));

    renderReleased();
    renderHow();
    renderRequest();
    renderReports();
  }

  function renderReleased() {
    var L = t(), rows = D.CURB.years, max = 0;
    rows.forEach(function (y) { max = Math.max(max, y.built, y.released || 0); });
    var box = $("#releasedChart");
    box.textContent = "";
    var desc = rows.map(function (y) { return f(L.chartRow, { fy: y.fy, approved: y.released == null ? L.notReported : num(y.released), built: num(y.built) }); }).join(" ");
    var fig = el("div", { className: "bars", role: "img", "aria-label": f(L.chartLabel, { rows: desc }) });
    rows.forEach(function (y) {
      var g = el("div", { className: "bars__group", "aria-hidden": "true" }, [el("span", { className: "bars__fy", text: y.fy })]);
      [["approved", y.released], ["built", y.built]].forEach(function (b) {
        var w = b[1] == null ? 0 : Math.max(2, Math.round(100 * b[1] / max));
        var row = el("div", { className: "bars__row" }, [
          el("span", { className: "bars__label", text: L[b[0]] }),
          el("span", { className: "bars__track" }, [el("span", { className: "bars__bar bars__bar--" + b[0] })]),
          el("span", { className: "bars__n", text: b[1] == null ? L.notReported : num(b[1]) })
        ]);
        row.querySelector(".bars__bar").dataset.w = w;
        g.appendChild(row);
      });
      fig.appendChild(g);
    });
    box.appendChild(fig);
    // Widths set through CSSOM (allowed by the CSP), not inline style attributes.
    box.querySelectorAll(".bars__bar").forEach(function (b) { b.style.width = b.dataset.w + "%"; });
    box.appendChild(el("p", { className: "srcline" }, [t().sources + ": ", src(D.SRC.fy24Summary, t().sFY24), " · ", src(D.SRC.fy25, t().sFY25), " · ", src(D.SRC.fy26, t().sFY26)]));
  }

  function renderHow() {
    var L = t(), box = $("#howList"), total = 0;
    box.textContent = "";
    var H = D.CURB.latestHow;
    $("#howTitle").textContent = f(L.howTitle, { fy: H.fy });
    H.items.forEach(function (h) { total += h.count; });
    var dl = el("dl", { className: "how" });
    H.items.forEach(function (h) {
      dl.appendChild(el("dt", { text: h.label[state.lang] }));
      dl.appendChild(el("dd", {}, [el("span", { className: "big", text: num(h.count) }), " ", el("span", { className: "pct", text: "(" + Math.round(100 * h.count / total) + "%)" })]));
    });
    box.appendChild(dl);
    box.appendChild(el("p", { className: "srcline" }, [L.srcLabel + ": ", src(H.source, L.sFY26)]));
  }

  function renderRequest() {
    var L = t(), tb = $("#requestTable tbody");
    tb.textContent = "";
    D.CURB.requestPromise.forEach(function (r) { tb.appendChild(el("tr", {}, [el("td", { text: r.settlement[state.lang] }), el("td", { text: r.three11[state.lang] })])); });
    var s = $("#requestSources");
    s.textContent = "";
    s.appendChild(document.createTextNode(L.sources + ": "));
    s.appendChild(src(D.CURB.requestSources[0], L.sSettle5));
    s.appendChild(document.createTextNode(" · "));
    s.appendChild(src(D.CURB.requestSources[1], "Philly311"));
  }

  function renderReports() {
    var L = t(), ul = $("#reports");
    ul.textContent = "";
    D.CURB.reports.forEach(function (r) {
      var txt = r.status === "missing"
        ? f(L.reportMissing, { fy: r.fy, period: L.fyPeriod[r.fy] || "", checked: date(D.CURB.reportsChecked) })
        : (r.posted ? f(L.reportPosted, { fy: r.fy, date: date(r.posted) }) : f(L.reportPostedNoDate, { fy: r.fy }));
      ul.appendChild(el("li", { className: r.status === "missing" ? "missing" : "" }, [
        el("span", { className: r.status === "missing" ? "stamp stamp--warn" : "stamp stamp--ok", text: r.status === "missing" ? "!" : "✓", "aria-hidden": "true" }), " ",
        txt, " ", src(r.source)
      ]));
    });
    if (D.CURB.reportNote) ul.appendChild(el("li", { className: "note" }, [D.CURB.reportNote[state.lang] + " ", src(D.CURB.reportNoteSource)]));
    $("#underlying").textContent = "";
    $("#underlying").appendChild(document.createTextNode(D.CURB.underlyingData[state.lang] + " "));
    $("#underlying").appendChild(src(D.CURB.underlyingSource));
  }

  /* ---------- SEPTA stations ---------- */
  function stamp(st) {
    var L = t();
    if (st.status === "delivered") {
      if (st.early) return el("span", { className: "stamp stamp--ok", text: L.stampEarly });
      if (st.onTime) return el("span", { className: "stamp stamp--ok", text: L.stampOnTime });
      return el("span", { className: "stamp stamp--late", text: f(L.stampLate, { n: st.monthsVsFirst }) });
    }
    if (st.status === "past") return el("span", { className: "stamp stamp--past", text: L.stampPast });
    if (st.status === "construction") return el("span", { className: "stamp stamp--build", text: L.stampBuild });
    return el("span", { className: "stamp", text: L.stampPlanned });
  }

  function renderStations() {
    var L = t(), list = $("#stationList"), now = today(), shown = 0;
    list.textContent = "";
    D.STATIONS.forEach(function (s) {
      var st = C.stationStatus(s, now);
      var open = st.status !== "delivered";
      if (state.filter === "delivered" && open) return;
      if (state.filter === "open" && !open) return;
      shown++;
      var card = el("article", { className: "receipt station station--" + st.status, "aria-labelledby": "st-" + s.id });
      card.appendChild(el("div", { className: "station__head" }, [
        el("h3", { id: "st-" + s.id, text: s.name }),
        el("span", { className: "line line--" + s.line, text: L.lineName[s.line] })
      ]));
      card.appendChild(stamp(st));
      var ol = el("ol", { className: "promises" });
      s.promises.forEach(function (p) {
        var saidTxt = p.saidLabel ? p.saidLabel[state.lang] : f(L.said, { date: date(p.said) });
        ol.appendChild(el("li", {}, [
          el("span", { className: "when", text: saidTxt }),
          el("span", { className: "what" }, [el("strong", { text: (p.kind === "plan" ? L.inPlan : L.promised) + ": " }), p.text[state.lang], p.cost != null ? " · " + money(p.cost) : ""]),
          el("span", { className: "who" }, [f(L.by, { who: who(p.who) }), " ", src(p.source, host(p.source))])
        ]));
      });
      if (s.delivered) {
        ol.appendChild(el("li", { className: "done" }, [
          el("span", { className: "when", text: date(s.delivered) }),
          el("span", { className: "what" }, [el("strong", { text: L.done }), s.deliveredCost != null ? " · " + money(s.deliveredCost) : ""]),
          el("span", { className: "who" }, [src(s.deliveredSource, host(s.deliveredSource))])
        ]));
      }
      card.appendChild(ol);
      if (st.firstCost != null && st.latestCost != null) {
        var txt = st.costChangePct ? f(L.costChange, { first: money(st.firstCost), latest: money(st.latestCost), pct: (st.costChangePct > 0 ? "+" : "") + st.costChangePct + "%" }) : f(L.costSame, { latest: money(st.latestCost) });
        card.appendChild(el("p", { className: "cost" }, [el("strong", { text: L.cost + ": " }), txt]));
      }
      if (s.notes) {
        var np = el("p", { className: "station__note", text: s.notes[state.lang] + " " });
        if (s.notesSource) np.appendChild(src(s.notesSource));
        card.appendChild(np);
      }
      list.appendChild(card);
    });
    return shown;
  }

  function renderPipeline() {
    var L = t(), tb = $("#pipeTable tbody");
    tb.textContent = "";
    D.PIPELINE.forEach(function (p) {
      var pct = Math.round((p.now.cost - p.then.cost) / p.then.cost * 100);
      tb.appendChild(el("tr", {}, [
        el("th", { scope: "row", text: p.name }),
        el("td", { text: f(L.thenCell, { year: p.then.year, cost: money(p.then.cost) }) }),
        el("td", { text: p.now.span.replace("Prior years to", state.lang === "es" ? "Años anteriores hasta" : "Prior years to").replace(/ to /, state.lang === "es" ? " a " : " to ") + ", " + money(p.now.cost) }),
        el("td", { className: pct >= 50 ? "up" : "", text: (pct > 0 ? "+" : "") + pct + "%" })
      ]));
    });
    var h = $("#pipeHelp");
    h.textContent = "";
    var parts = L.pipeHelp.split(/(\{bp\}|\{tip\}|\{date\})/);
    parts.forEach(function (part) {
      if (part === "{bp}") h.appendChild(el("a", { href: D.PIPELINE_SOURCES.then, text: L.bpName }));
      else if (part === "{tip}") h.appendChild(el("a", { href: D.PIPELINE_SOURCES.now, text: L.tipName }));
      else if (part === "{date}") h.appendChild(document.createTextNode(date(D.PIPELINE_SOURCES.thenDate)));
      else h.appendChild(document.createTextNode(part));
    });
  }

  /* ---------- Claims ---------- */
  function renderClaims() {
    var box = $("#claimsList");
    box.textContent = "";
    D.CLAIMS.forEach(function (c) {
      var card = el("div", { className: "receipt claim" }, [el("h3", { text: c.topic[state.lang] })]);
      var ol = el("ol", { className: "promises" });
      c.items.forEach(function (x) {
        ol.appendChild(el("li", {}, [
          el("span", { className: "when", text: x.saidLabel ? x.saidLabel[state.lang] : date(x.said) }),
          el("span", { className: "what quote", text: x.quote[state.lang] }),
          el("span", { className: "who" }, [who(x.who), " ", src(x.source, host(x.source))])
        ]));
      });
      card.appendChild(ol);
      box.appendChild(card);
    });
    var fct = D.FACTS.accessibleStations, fs = $("#factStations");
    fs.textContent = "";
    fs.appendChild(el("span", { className: "big", text: num(fct.count) }));
    fs.appendChild(document.createTextNode(" " + fct.label[state.lang] + " "));
    fs.appendChild(src(fct.source));
  }

  function renderAct() {
    $("#actRequest").href = D.LINKS.requestRamp;
    $("#actElevator").href = D.LINKS.elevatorWatch;
    var h = $("#actHearings");
    h.textContent = D.FACTS.capitalHearings[state.lang] + " ";
    h.appendChild(src(D.FACTS.capitalHearingsSource));
  }

  /* ---------- Hero receipt ---------- */
  function renderHero() {
    var L = t(), CU = D.CURB, tot = C.curbTotals(CU), now = today();
    var promises = 0, late = 0, past = 0;
    D.STATIONS.forEach(function (s) {
      promises += s.promises.filter(function (p) { return p.kind !== "plan"; }).length;
      var st = C.stationStatus(s, now);
      if (st.status === "delivered" && !st.onTime) late++;
      if (st.status === "past") past++;
    });
    var r = $("#heroReceipt");
    r.textContent = "";
    r.appendChild(el("p", { className: "receipt__head", text: L.heroHead }));
    var dl = el("dl", { className: "summary" });
    function row(label, value, sub, cls) {
      dl.appendChild(el("dt", {}, [label, sub ? el("span", { className: "summary__sub", text: sub }) : null]));
      dl.appendChild(el("dd", { className: cls || "", text: value }));
    }
    row(L.heroRamps, num(tot.built), f(L.heroOf, { goal: num(CU.goal), year: CU.periodEnd.slice(0, 4) }));
    row(L.heroStations, String(D.STATIONS.length));
    row(L.heroPromises, String(promises));
    row(L.heroLate, String(late), null, "warn");
    row(L.heroPast, String(past), null, "alert");
    r.appendChild(dl);
    r.appendChild(el("p", { className: "receipt__foot", text: f(L.heroPrinted, { date: date(D.VERIFIED) }) }));
  }

  /* Stamps press down as they scroll into view (skipped when motion is reduced). */
  var inker = null;
  function ink() {
    var stamps = document.querySelectorAll(".station .stamp, .ms .stamp");
    var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || !("IntersectionObserver" in window)) { stamps.forEach(function (s) { s.classList.add("inked"); }); return; }
    if (inker) inker.disconnect();
    inker = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("inked"); inker.unobserve(e.target); } });
    }, { threshold: 0.6 });
    stamps.forEach(function (s) { s.classList.add("ready"); inker.observe(s); });
  }


  /* ---------- Where the ramps went: Council district map ---------- */
  function period(fy) { return fy === "all" ? t().periodAll : fy; }
  function shadeSteps(max) {
    // Five even steps from 0 to the busiest district in the chosen period.
    var top = Math.max(5, Math.ceil(max / 5) * 5), step = top / 5, out = [];
    for (var i = 0; i < 5; i++) out.push({ a: i === 0 ? 0 : Math.round(i * step) + 1, b: Math.round((i + 1) * step) });
    return out;
  }
  function renderMap() {
    if (!M) return;
    var L = t(), fy = state.fy, rows = C.mapDistricts(M, fy), S = C.mapSummary(M, fy);
    var max = 0; rows.forEach(function (r) { max = Math.max(max, r.total); });
    var steps = shadeSteps(max);
    function level(n) { for (var i = 0; i < steps.length; i++) if (n <= steps[i].b) return i; return steps.length - 1; }
    var byD = {}; rows.forEach(function (r) { byD[r.d] = r; });

    var box = $("#rampMap"); box.textContent = "";
    var label = f(L.mapAria, { period: period(fy), list: rows.map(function (r) { return f(L.mapAriaRow, { d: r.d, n: num(r.total) }); }).join(" ") });
    var root = svg("svg", { viewBox: "0 0 " + M.width + " " + M.height, role: "img", "aria-label": label, class: "atlas__svg" });
    var gD = svg("g", { class: "atlas__districts" });
    M.districts.forEach(function (d) { gD.appendChild(svg("path", { d: d.path, class: "dist dist--" + level(byD[d.d].total) })); });
    root.appendChild(gD);
    var gP = svg("g", { class: "atlas__dots", "aria-hidden": "true" });
    C.mapPoints(M, fy).forEach(function (p) {
      if (!p[3]) return;
      gP.appendChild(svg("circle", { cx: p[4], cy: p[5], r: (fy === "all" ? 1.2 + Math.sqrt(p[2]) * 1.1 : 1.6 + Math.sqrt(p[2]) * 1.5).toFixed(1), class: "dot" }));
    });
    root.appendChild(gP);
    var narrow = window.matchMedia && window.matchMedia("(max-width: 560px)").matches;
    var gL = svg("g", { class: "atlas__labels", "aria-hidden": "true" });
    M.districts.forEach(function (d) {
      // On a phone the tags show only the district number; the counts are in the tally and table.
      var txt = narrow ? String(d.d) : d.d + " \u00b7 " + num(byD[d.d].total), cw = narrow ? 17 : 12, h = narrow ? 40 : 30;
      var w = (narrow ? 22 : 18) + txt.length * cw;
      gL.appendChild(svg("rect", { x: d.lx - w / 2, y: d.ly - h / 2 - 2, width: w, height: h, rx: 6, class: "tag" }));
      var tx = svg("text", { x: d.lx, y: d.ly + (narrow ? 8 : 5), class: "tag__text" + (narrow ? " tag__text--big" : "") }); tx.textContent = txt; gL.appendChild(tx);
    });
    root.appendChild(gL);
    box.appendChild(root);

    var key = $("#mapKey"); key.textContent = "";
    key.appendChild(el("span", { className: "atlas__keyhead", text: L.keyShade }));
    var ul = el("ul", { className: "atlas__scale" });
    steps.forEach(function (st, i) { ul.appendChild(el("li", {}, [el("span", { className: "swatch dist--" + i, "aria-hidden": "true" }), f(L.keyRange, { a: num(st.a), b: num(st.b) })])); });
    key.appendChild(ul);
    key.appendChild(el("span", { className: "atlas__dotkey", text: L.keyDot }));

    $("#tallyHead").textContent = f(L.tallyHead, { period: period(fy) });
    $("#mapSummary").textContent = f(L.mapSummary, { placed: num(S.placed), spots: num(S.spots), most: S.most.d, mostN: num(S.most.total), least: S.least.d, leastN: num(S.least.total) });
    var notes = [f(L.mapBorder, { n: num(S.border) })];
    if (S.unplaced) notes.push(f(L.mapUnplaced, { n: num(S.unplaced), listed: num(S.listedIds) }));
    if (S.statedTotal !== S.listedIds) notes.push(f(L.mapStated, { stated: num(S.statedTotal), listed: num(S.listedIds) }));
    $("#mapNotes").textContent = notes.join(" ");

    var tb = $("#distTable tbody"); tb.textContent = "";
    var cols = M.years.map(function (y) { return C.mapDistricts(M, y.fy); }).concat([C.mapDistricts(M, "all")]);
    M.districts.forEach(function (d, i) {
      tb.appendChild(el("tr", {}, [el("th", { scope: "row", text: L.dCol + " " + d.d })].concat(cols.map(function (c) { return el("td", { className: "n", text: num(c[i].total) }); }))));
    });
    var city = M.years.map(function (y) { return C.mapSummary(M, y.fy).placed; }).concat([C.mapSummary(M, "all").placed]);
    tb.appendChild(el("tr", { className: "total" }, [el("th", { scope: "row", text: L.dTotalRow })].concat(city.map(function (n) { return el("td", { className: "n", text: num(n) }); }))));
    $("#distNote").textContent = L.distNote;

    var meth = $("#mapMethod"); meth.textContent = "";
    var links = { l24: [M.years[0].source, "FY24"], l25: [M.years[1].source, "FY25"], l26: [M.years[2].source, "FY26"], streets: [M.sources.centerlines, L.lStreets], districts: [M.sources.districts, L.lDistricts] };
    L.mapMethod.split(/(\{[a-z0-9]+\})/).forEach(function (part) {
      var k = part.replace(/[{}]/g, "");
      if (links[k]) meth.appendChild(el("a", { href: links[k][0], text: links[k][1] }));
      else if (k === "built" && part !== k) meth.appendChild(document.createTextNode(date(M.built)));
      else meth.appendChild(document.createTextNode(part));
    });
  }

  /* ---------- Language and filters ---------- */
  function applyLang() {
    var L = t();
    document.documentElement.lang = state.lang;
    document.title = L.docTitle;
    document.querySelectorAll("[data-i18n]").forEach(function (n) { var k = n.getAttribute("data-i18n"); if (typeof L[k] === "string") n.textContent = L[k]; });
    $("#langBtn").textContent = L.langBtn;
    $("#langBtn").setAttribute("lang", L.langBtnLang);
    $("#verified").textContent = date(D.VERIFIED);
    renderHero(); renderCurb(); renderMap(); renderStations(); renderPipeline(); renderClaims(); renderAct(); ink();
  }

  function init() {
    var m = /lang=(es|en)/.exec(location.hash);
    if (m) state.lang = m[1];
    else if ((navigator.language || "").toLowerCase().indexOf("es") === 0) state.lang = "es";
    $("#langBtn").addEventListener("click", function () {
      state.lang = state.lang === "en" ? "es" : "en";
      history.replaceState(null, "", state.lang === "es" ? "#lang=es" : location.pathname);
      applyLang();
      say("#filterMsg", t().announceLang);
    });
    document.querySelectorAll(".chip[data-filter]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.filter = b.dataset.filter;
        document.querySelectorAll(".chip[data-filter]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        var n = renderStations();
        ink();
        say("#filterMsg", f(t().filterMsg, { n: n }));
      });
    });
    document.querySelectorAll(".chip--yr").forEach(function (b) {
      b.addEventListener("click", function () {
        state.fy = b.dataset.fy;
        document.querySelectorAll(".chip--yr").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        renderMap();
        say("#mapMsg", f(t().mapAnnounce, { period: period(state.fy) }));
      });
    });
    if (window.matchMedia) {
      var mq = window.matchMedia("(max-width: 560px)");
      if (mq.addEventListener) mq.addEventListener("change", renderMap);
    }
    applyLang();
  }
  init();
})();
