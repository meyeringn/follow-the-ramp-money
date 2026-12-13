// Writes the published CSV files in data/ from js/data.js and js/map-data.js. Run: node scripts/build-csv.js
// The tests fail if data/ falls out of sync with js/data.js.
const fs = require("node:fs");
const path = require("node:path");
const DATA = require("../js/data.js");
const MAP = require("../js/map-data.js");
const C = require("../js/core.js");
const out = path.join(__dirname, "..", "data");
const files = {
  "curb-ramps-by-year.csv": C.curbCsv(DATA),
  "septa-station-promises.csv": C.stationsCsv(DATA),
  "septa-station-pipeline.csv": C.pipelineCsv(DATA),
  "curb-ramp-locations.csv": C.rampLocationsCsv(MAP),
  "curb-ramps-by-council-district.csv": C.rampsByDistrictCsv(MAP)
};
for (const [name, body] of Object.entries(files)) {
  fs.writeFileSync(path.join(out, name), body);
  console.log("wrote data/" + name);
}
module.exports = files;
