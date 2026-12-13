# Follow the Ramp Money

[![Tests](https://github.com/meyeringn/follow-the-ramp-money/actions/workflows/tests.yml/badge.svg)](https://github.com/meyeringn/follow-the-ramp-money/actions/workflows/tests.yml) [![Accessibility check](https://github.com/meyeringn/follow-the-ramp-money/actions/workflows/accessibility.yml/badge.svg)](https://github.com/meyeringn/follow-the-ramp-money/actions/workflows/accessibility.yml) [![Weekly receipts check](https://github.com/meyeringn/follow-the-ramp-money/actions/workflows/receipts.yml/badge.svg)](https://github.com/meyeringn/follow-the-ramp-money/actions/workflows/receipts.yml) [![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/meyeringn/follow-the-ramp-money/badge)](https://scorecard.dev/viewer/?uri=github.com/meyeringn/follow-the-ramp-money) [![License](https://img.shields.io/github/license/meyeringn/follow-the-ramp-money)](LICENSE)

[![Share card for Follow the Ramp Money: a paper receipt listing 4,112 of 10,000 curb ramps built and SEPTA station promises, under the headline Promises made. Ramps delivered?](og-image.png)](https://meyeringn.github.io/follow-the-ramp-money/)

**Promises made. Ramps delivered?** A nonpartisan tracker of Philadelphia's public accessibility promises: the court-ordered 10,000 curb ramps, and every dated completion promise for SEPTA station accessibility projects. What was promised, when, at what cost, and what got done. English and Spanish.

**Live tracker:** https://meyeringn.github.io/follow-the-ramp-money/

**Data last verified:** December 12, 2026

---

## Why it exists

Every budget is a moral document, and every ribbon cutting started as a promise. For Disabled Philadelphians, a curb ramp or a station elevator is the difference between getting somewhere and not. Those promises are public, but they're scattered across court filings, annual reports, press releases and regional plans, and old target dates quietly disappear when new ones replace them.

This tracker puts the receipts side by side, with the date each promise was made and a link to where it was made.

## What it tracks

**Curb ramps.** Under the 2023 settlement in *Liberty Resources, Inc. v. City of Philadelphia*, the City must install or fix 10,000 curb ramps between May 1, 2023 and April 30, 2038, with 2,000-ramp milestones every three years. The tracker shows:

- Ramps built and deemed compliant each fiscal year, from the City's annual reports (4,112 through June 30, 2026, or 41.1%), including any figure the City later revised
- Each milestone, and the pace needed to hit the next one
- Ramps approved for construction next to ramps actually built
- What the settlement requires when you request a ramp, next to what Philly311's help article says
- When each annual report was posted, and when its detailed ramp lists were published
- **Where the ramps went:** every intersection in the City's FY24, FY25 and FY26 lists of ramps built, on a map of the 10 City Council districts, with a table of ramps per district per year

**SEPTA stations.** For each station accessibility project in Philadelphia, every public completion promise in order, the cost at each point, and what happened. Plus the Broad Street Line stations still to come, comparing SEPTA's 2022 targets with the current regional capital plan, and SEPTA's big-picture goals and dollar figures in their own words.

## The weekly receipts check

A scheduled GitHub Action ([`receipts.yml`](.github/workflows/receipts.yml)) checks three sources every Monday:

- The City's [curb ramp settlement documents page](https://www.phila.gov/documents/settlement-agreement-of-class-action-lawsuit/), for new report PDFs
- SEPTA's [Station Accessibility Program](https://www.septa.org/initiatives/station-accessibility-program/) pages, for new or removed project pages
- DVRPC's [SEPTA station program in the regional capital plan](https://dvrpc.org/tip/pa/map/77183), for changed project lines

What it finds is saved in [`receipts/`](receipts/), so the git history is a dated record of what each source said. When something changes, it opens an issue for a person to read the source and update the data. It never changes the numbers on the site by itself.

## Data sources

Every figure lives in [`js/data.js`](js/data.js) with its source URL. The ramp map's points live in [`js/map-data.js`](js/map-data.js), generated from the City's lists. Main sources:

- [Settlement agreement](https://www.phila.gov/media/20221107150546/Settlement-Agreement_Final_Fully_Executed_ACC.pdf) and the City's [annual curb ramp reports](https://www.phila.gov/documents/settlement-agreement-of-class-action-lawsuit/) (FY23 through FY26)
- [Philly311 curb ramp help article](https://philly311.my.salesforce-sites.com/Articles/articles/FAQ1/How-do-I-request-a-new-ADA-Curb-Cut-or-report-a-damaged-one-SERVICE-REQUEST)
- SEPTA groundbreaking and completion announcements, and the [Station Accessibility Program](https://www.septa.org/initiatives/station-accessibility-program) page
- [DVRPC FY2025 Transportation Improvement Program, project 77183](https://dvrpc.org/tip/pa/map/77183)
- Reporting by [Billy Penn](https://billypenn.com/?p=171352), [WHYY](https://whyy.org/articles/11th-street-station-septa-closing-elevators/), [Philadelphia Magazine](https://www.phillymag.com/?p=3615793) and [Progressive Railroading](https://www.progressiverailroading.com/passenger_rail/news.aspx?id=43945), where they record what SEPTA said at the time

### How the ramp map is made

[`scripts/map/build_ramp_map.py`](scripts/map/build_ramp_map.py) reads the City's yearly lists of ramps built and deemed compliant ([FY24](https://www.phila.gov/media/20260415142917/ADA-Ramp-Status-Report-FY24-Constructed-or-Upgraded-ADA-Ramps-Deemed_Remediated.pdf), [FY25](https://www.phila.gov/media/20261207153411/2025-curb-ramps-installed-upgraded-paving-dates.pdf), [FY26](https://www.phila.gov/media/20261209151009/FY26-law-accepted-ADA-curb-ramps.pdf)), counts the ramp IDs listed at each intersection, finds where the two streets meet in the City's [street centerlines](https://opendataphilly.org/datasets/street-centerlines/), and places the point in a [2024 City Council district](https://opendataphilly.org/datasets/city-council-districts/). It writes [`js/map-data.js`](js/map-data.js).

- It places at least 97% of each year's listed ramp IDs. The rest have street names that don't match the City's street map (often a typo in the list); they're in the CSV with no district.
- An intersection on a district line (within about 25 meters) counts in every district it touches. The CSV keeps those ramps in their own column.
- The map counts the ramp IDs the lists name, which can differ slightly from a list's stated total (FY25's list states 1,696 and names 1,627).
- Districts differ in size and in how many corners still need ramps, so the counts don't on their own show need or fairness.

### How promises are dated

A promise like "summer 2026" is counted to the last day of that window, so a project is only marked past due once the whole window has ended. "Delivered on time" means done by the end of the first promised window. "Delivered early" means at least a year before it.

### Download the data

- [`data/curb-ramps-by-year.csv`](data/curb-ramps-by-year.csv)
- [`data/septa-station-promises.csv`](data/septa-station-promises.csv)
- [`data/septa-station-pipeline.csv`](data/septa-station-pipeline.csv)
- [`data/curb-ramp-locations.csv`](data/curb-ramp-locations.csv): every intersection in the FY24 to FY26 lists, with ramp IDs listed, Council district(s), longitude and latitude
- [`data/curb-ramps-by-council-district.csv`](data/curb-ramps-by-council-district.csv): ramps inside each district, on its border, and in total, by year

The data is [CC BY 4.0](LICENSE-DATA.md). Found a wrong number or date? [Report it](https://github.com/meyeringn/follow-the-ramp-money/issues/new?template=data-error.yml).

## Privacy

No cookies, no accounts, no forms. Page visits are counted anonymously with GoatCounter, using the page path only.

## Not affiliated

This is an independent, nonpartisan community tool. It isn't affiliated with the City of Philadelphia, SEPTA or any party to the settlement, and it isn't legal advice.

## Run it yourself

```
python3 -m http.server 8080
npm test                  # data rules, pace math, status logic, CSV in sync
node scripts/build-csv.js # rebuild data/*.csv after editing js/data.js
node scripts/check-sources.js  # run the receipts check locally
```

## License

Code: [MIT](LICENSE). Data: [CC BY 4.0](LICENSE-DATA.md). Please cite with [`CITATION.cff`](CITATION.cff).
