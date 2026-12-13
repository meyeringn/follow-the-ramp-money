// Weekly receipts check. Fetches each page in receipts/watch.json, pulls out the part we track
// (new report PDFs, new project pages, changed project lines) and compares it with the last saved
// copy in receipts/<id>.json. Writes receipts/changes.md when something changed, for the workflow
// to turn into an issue. Never edits js/data.js: a person reads the source and updates the numbers.
const fs = require("node:fs");
const path = require("node:path");
const C = require("../js/core.js");
const dir = path.join(__dirname, "..", "receipts");
const watch = JSON.parse(fs.readFileSync(path.join(dir, "watch.json"), "utf8"));

async function main() {
  const changes = [];
  const today = new Date().toISOString().slice(0, 10);
  for (const s of watch.sources) {
    let html;
    try {
      const res = await fetch(s.url, { headers: { "user-agent": "follow-the-ramp-money receipts check (+https://github.com/meyeringn/follow-the-ramp-money)" } });
      if (!res.ok) throw new Error("HTTP " + res.status);
      html = await res.text();
    } catch (err) {
      console.log(`skip ${s.id}: ${err.message}`);
      continue;
    }
    const items = s.extract === "pdfLinks" ? C.pdfLinks(html, s.url)
      : s.extract === "linksUnder" ? C.linksUnder(html, s.url, s.prefix)
      : C.projectLines(html);
    if (!items.length) { console.log(`skip ${s.id}: nothing extracted, page layout may have changed`); continue; }
    const file = path.join(dir, s.id + ".json");
    const before = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")).items : null;
    const d = C.diff(before || [], items);
    if (before && (d.added.length || d.removed.length)) {
      changes.push({ s, d });
    }
    if (!before || d.added.length || d.removed.length) {
      fs.writeFileSync(file, JSON.stringify({ label: s.label, url: s.url, checked: today, items }, null, 2) + "\n");
    }
    console.log(`${s.id}: ${items.length} items, +${d.added.length} -${d.removed.length}${before ? "" : " (first snapshot)"}`);
  }
  const out = path.join(dir, "changes.md");
  if (changes.length) {
    const body = ["A watched source changed. Read it, then update `js/data.js` (and run `node scripts/build-csv.js`) if the numbers or dates moved.", ""];
    for (const { s, d } of changes) {
      body.push(`### ${s.label}`, s.url, "");
      d.added.forEach(x => body.push(`- Added: ${x}`));
      d.removed.forEach(x => body.push(`- Removed: ${x}`));
      body.push("");
    }
    fs.writeFileSync(out, body.join("\n"));
  } else if (fs.existsSync(out)) fs.unlinkSync(out);
}
main().catch(e => { console.error(e); process.exit(1); });
