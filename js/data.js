/* Follow the Ramp Money — every number, date and promise lives here, with its source.
   Browser: window.FRM_DATA. Node: require("./data.js"). Never hard-code a figure in the page. */
(function (root) {
  "use strict";

  var VERIFIED = "2026-12-12";

  var SRC = {
    settlement: "https://www.phila.gov/media/20221107150546/Settlement-Agreement_Final_Fully_Executed_ACC.pdf",
    settlementPage: "https://www.phila.gov/documents/settlement-agreement-of-class-action-lawsuit/",
    cityStatement: "https://www.phila.gov/2022-10-14-city-of-philadelphia-releases-statement-on-agreement-to-important-ada-class-action-settlement/",
    fy24Summary: "https://phila.gov/media/20240923155943/Ex-1_FY24-_Background-and-Summary.pdf",
    fy24Built: "https://www.phila.gov/media/20260415142917/ADA-Ramp-Status-Report-FY24-Constructed-or-Upgraded-ADA-Ramps-Deemed_Remediated.pdf",
    fy24Planned: "https://www.phila.gov/media/20260415142918/ADA-Ramp-Status-Report-FY24-Planned-Curb-Ramp-Inst-2024_Remediated.pdf",
    fy25: "https://www.phila.gov/media/20250929114952/FY25_ADA-CURB-RAMP-REPORT-NARRATIVE.pdf",
    fy23: "https://www.phila.gov/media/20260715105122/FY23-Curb-Ramp-Compiled-Remediated_Final.pdf",
    curb311: "https://philly311.my.salesforce-sites.com/Articles/articles/FAQ1/How-do-I-request-a-new-ADA-Curb-Cut-or-report-a-damaged-one-SERVICE-REQUEST",
    dra: "https://dralegal.org/case/lri-v-philadelphia/",
    billyPenn2022: "https://billypenn.com/?p=171352",
    dvrpcTip: "https://dvrpc.org/tip/pa/map/77183",
    septaProgram: "https://www.septa.org/initiatives/station-accessibility-program",
    septa11thGround: "https://www.septa.org/news/accessibility-project-11th-st-station/",
    whyy11th: "https://whyy.org/articles/11th-street-station-septa-closing-elevators/",
    septaErie: "https://www.septa.org/news/septa-breaks-ground-on-new-accessibility-project-at-erie-station/",
    septaErieProject: "https://www.septa.org/initiatives/station-accessibility-program/erie-station-improvements/",
    septaTaskerGround: "https://www.septa.org/news/taskermorrisgroundbreaking",
    septaTaskerDone: "https://www.septa.org/news/ada-improvements-tasker-morris-station/",
    septaSusqDone: "https://www.septa.org/news/susquehannadauphin/",
    whyySusq: "https://whyy.org/articles/septa-ada-accessibility-upgrades-susquehanna-dauphin-station/",
    pr15th2015: "https://www.progressiverailroading.com/passenger_rail/news.aspx?id=43945",
    phillymag15th: "https://www.phillymag.com/?p=3615793",
    septa15th: "https://www.septa.org/news/septa-completes-major-reconstruction-project-at-15th-street-station/",
    septaBudget27: "https://www.septa.org/news/proposed-fy27-operating-capital-budgets/",
    elevatorWatch: "https://meyeringn.github.io/uplift-transit/elevator-watch/",
    wftCurb: "https://meyeringn.github.io/who-fixes-this/#barrier=curb-ramp"
  };

  /* ---------------- Curb ramps: Liberty Resources, Inc. v. City of Philadelphia ---------------- */
  var CURB = {
    caseName: "Liberty Resources, Inc., et al. v. City of Philadelphia, No. 2:19-cv-03846 (E.D. Pa.)",
    goal: 10000,
    periodStart: "2023-05-01",
    periodEnd: "2038-04-30",
    goalSource: SRC.fy24Summary,
    /* Settlement section 4.3: 2,000 by the end of Year 3, then every three years. The City's FY24 report
       gives the first due date (April 30, 2026) and the period end (April 30, 2038). */
    milestones: [
      { n: 1, count: 2000, due: "2026-04-30" },
      { n: 2, count: 4000, due: "2029-04-30" },
      { n: 3, count: 6000, due: "2032-04-30" },
      { n: 4, count: 8000, due: "2035-04-30" },
      { n: 5, count: 10000, due: "2038-04-30" }
    ],
    milestoneSource: SRC.settlement,
    /* Ramps built or upgraded and deemed compliant, per the City's annual reports. */
    years: [
      { fy: "FY23", label: { en: "May 1 to June 30, 2023", es: "Del 1 de mayo al 30 de junio de 2023" }, end: "2023-06-30", built: 104, released: null, source: SRC.fy25 },
      { fy: "FY24", label: { en: "July 2023 to June 2024", es: "De julio de 2023 a junio de 2024" }, end: "2024-06-30", built: 845, released: 1605, source: SRC.fy24Summary },
      { fy: "FY25", label: { en: "July 2024 to June 2025", es: "De julio de 2024 a junio de 2025" }, end: "2025-06-30", built: 1696, released: 3332, source: SRC.fy25 }
    ],
    reportedCumulative: 2645,
    reportedCumulativeSource: SRC.fy25,
    fy25How: [
      { key: "workOrders", count: 537, label: { en: "Work orders by utilities and developers", es: "Órdenes de trabajo de empresas de servicios y constructoras" } },
      { key: "capital", count: 648, label: { en: "City capital projects", es: "Proyectos de capital de la Ciudad" } },
      { key: "federal", count: 511, label: { en: "Federally funded projects", es: "Proyectos con fondos federales" } }
    ],
    reports: [
      { fy: "FY23", posted: null, status: "posted", source: SRC.fy23 },
      { fy: "FY24", posted: null, status: "posted", source: SRC.fy24Summary },
      { fy: "FY25", posted: "2025-09-29", status: "posted", source: SRC.settlementPage },
      { fy: "FY26", posted: null, status: "missing", source: SRC.settlementPage }
    ],
    reportsChecked: "2026-12-07",
    underlyingData: { en: "The FY25 report says its detailed lists and inspection forms are available on request rather than posted.", es: "El informe del año fiscal 2025 dice que sus listas detalladas y formularios de inspección están disponibles a pedido, no publicados." },
    underlyingSource: SRC.fy25,
    requestPromise: [
      {
        settlement: { en: "Look into each request within 30 days, using best efforts.", es: "Investigar cada solicitud en 30 días, haciendo su mejor esfuerzo." },
        three11: { en: "\"A new or defective Curb Cut/ADA Curb Ramp Request has no SLA.\"", es: "\"A new or defective Curb Cut/ADA Curb Ramp Request has no SLA.\" (No hay un tiempo de servicio fijo.)" }
      },
      {
        settlement: { en: "Fix a damaged ramp within 9 months after that.", es: "Reparar una rampa dañada en los 9 meses siguientes." },
        three11: { en: "Repairs took about 60 days on average last year, and may take longer with a backlog.", es: "Las reparaciones tardaron unos 60 días en promedio el año pasado, y pueden tardar más si hay atraso." }
      },
      {
        settlement: { en: "Build or rebuild a ramp within 12 months after that, or 24 months if the street will be repaved within a year.", es: "Construir o reconstruir una rampa en los 12 meses siguientes, o 24 meses si la calle se repavimentará en un año." },
        three11: { en: "A new ramp, once approved, will be built \"as soon as possible.\"", es: "Una rampa nueva, una vez aprobada, se construirá \"lo antes posible\"." }
      },
      {
        settlement: { en: "The City doesn't have to do more than 50 install requests and 50 repair requests a year.", es: "La Ciudad no tiene que atender más de 50 solicitudes de instalación y 50 de reparación al año." },
        three11: { en: "Not mentioned.", es: "No se menciona." }
      }
    ],
    requestSources: [SRC.settlement, SRC.curb311]
  };

  /* ---------------- SEPTA station accessibility in Philadelphia ----------------
     Each promise is what was said publicly, when, by whom. `by` is the last day of the promised window,
     so "summer 2026" becomes the last day of summer. Costs are in millions of dollars. */
  var STATIONS = [
    {
      id: "15th-st", name: "15th St", line: "L",
      promises: [
        { said: "2015-03-25", text: { en: "Station complex done by winter 2020", es: "Complejo terminado para el invierno de 2020" }, by: "2021-03-19", cost: null, source: SRC.pr15th2015, who: "SEPTA, via Progressive Railroading" }
      ],
      delivered: "2019-10-21", deliveredCost: 28, deliveredSource: SRC.phillymag15th,
      notes: { en: "City Hall Station, the other half of the complex, is still being rebuilt.", es: "La estación City Hall, la otra mitad del complejo, sigue en reconstrucción." }
    },
    {
      id: "susquehanna-dauphin", name: "Susquehanna-Dauphin", line: "B",
      promises: [
        { said: "2022-09-12", text: { en: "By 2023", es: "Para 2023" }, by: "2023-12-31", cost: 24, source: SRC.billyPenn2022, who: "SEPTA schedule, as reported by Billy Penn" }
      ],
      delivered: "2023-08-21", deliveredCost: 24, deliveredSource: SRC.septaSusqDone
    },
    {
      id: "tasker-morris", name: "Tasker-Morris", line: "B",
      promises: [
        { said: "2022-09-12", text: { en: "By 2023", es: "Para 2023" }, by: "2023-12-31", cost: 19, source: SRC.billyPenn2022, who: "SEPTA schedule, as reported by Billy Penn" },
        { said: "2022-09-15", saidLabel: { en: "September 2022", es: "Septiembre de 2022" }, text: { en: "Early 2024", es: "A principios de 2024" }, by: "2024-04-30", cost: 19, source: SRC.septaTaskerGround, who: "SEPTA groundbreaking announcement" },
        { said: "2023-08-21", text: { en: "2024", es: "2024" }, by: "2024-12-31", cost: null, source: SRC.septaSusqDone, who: "SEPTA" }
      ],
      delivered: "2025-10-24", deliveredCost: 19, deliveredSource: SRC.septaTaskerDone
    },
    {
      id: "erie", name: "Erie", line: "B",
      promises: [
        { said: "2022-09-12", text: { en: "By 2025", es: "Para 2025" }, by: "2025-12-31", cost: 23, source: SRC.billyPenn2022, who: "SEPTA schedule, as reported by Billy Penn" },
        { said: "2024-06-17", text: { en: "Summer 2026", es: "Verano de 2026" }, by: "2026-09-22", cost: 38, source: SRC.septaErie, who: "SEPTA groundbreaking announcement" }
      ],
      delivered: null, status: "construction",
      latestCost: 38, latestCostSource: SRC.dvrpcTip,
      notes: { en: "We found no completion announcement as of December 12, 2026. SEPTA's project page lists construction from 2024 to 2026.", es: "No encontramos un anuncio de finalización al 12 de diciembre de 2026. La página del proyecto de SEPTA indica obras de 2024 a 2026." },
      notesSource: SRC.septaErieProject
    },
    {
      id: "11th-st", name: "11th St", line: "L",
      promises: [
        { said: "2025-01-01", kind: "plan", saidLabel: { en: "Current regional plan (FY2025 to FY2028)", es: "Plan regional actual (años fiscales 2025 a 2028)" }, text: { en: "Funded through FY2028", es: "Con fondos hasta el año fiscal 2028" }, by: "2028-06-30", cost: 23.81, source: SRC.dvrpcTip, who: "DVRPC Transportation Improvement Program" },
        { said: "2026-08-27", text: { en: "Station closed until August 30, 2027", es: "Estación cerrada hasta el 30 de agosto de 2027" }, by: "2027-08-30", cost: 44, source: SRC.septa11thGround, who: "SEPTA groundbreaking announcement" }
      ],
      delivered: null, status: "construction",
      latestCost: 44, latestCostSource: SRC.septa11thGround,
      notes: { en: "When it's done, 27 of the L's 28 stations will be fully accessible. Riders can use 13th St, which is accessible, in the meantime.", es: "Cuando termine, 27 de las 28 estaciones de la L serán totalmente accesibles. Mientras tanto, se puede usar 13th St, que es accesible." },
      notesSource: SRC.septa11thGround
    }
  ];

  /* Broad Street Line stations still in the plan: the 2022 target next to today's regional plan. */
  var PIPELINE = [
    { name: "Snyder", line: "B", then: { year: 2026, cost: 30 }, now: { span: "Prior years to FY2027", cost: 30.36 } },
    { name: "Fairmount", line: "B", then: { year: 2028, cost: 35 }, now: { span: "Prior years to FY2028", cost: 35.05 } },
    { name: "Chinatown (Spur)", line: "B", then: { year: 2028, cost: 10 }, now: { span: "Prior years to FY2029", cost: 25 } },
    { name: "Wyoming", line: "B", then: { year: 2029, cost: 25 }, now: { span: "FY2029 to FY2031", cost: 26 } },
    { name: "Hunting Park", line: "B", then: { year: 2030, cost: 25 }, now: { span: "FY2027 to FY2030", cost: 26 } },
    { name: "Logan", line: "B", then: { year: 2030, cost: 25 }, now: { span: "FY2029 to FY2032", cost: 26 } },
    { name: "Ellsworth-Federal", line: "B", then: { year: 2031, cost: 20 }, now: { span: "FY2029 to FY2031", cost: 25 } },
    { name: "Lombard-South", line: "B", then: { year: 2032, cost: 20 }, now: { span: "FY2027 to FY2029", cost: 25 } }
  ];
  var PIPELINE_SOURCES = { then: SRC.billyPenn2022, thenDate: "2022-09-12", now: SRC.dvrpcTip };

  /* Big-picture claims, side by side. They may measure different things; the page says so. */
  var CLAIMS = [
    {
      topic: { en: "SEPTA's accessibility goal", es: "La meta de accesibilidad de SEPTA" },
      items: [
        { said: "2023-08-21", quote: { en: "99% of the transit system fully accessible by 2033", es: "99% del sistema de tránsito totalmente accesible para 2033" }, who: "SEPTA officials, as reported by WHYY", source: SRC.whyySusq },
        { said: VERIFIED, saidLabel: { en: "On SEPTA's website, checked December 2026", es: "En el sitio de SEPTA, revisado en diciembre de 2026" }, quote: { en: "99% of trips on Metro through an accessible station by 2034", es: "99% de los viajes en Metro por una estación accesible para 2034" }, who: "SEPTA Station Accessibility Program page", source: SRC.septaProgram }
      ]
    },
    {
      topic: { en: "How much SEPTA says it will spend on station access over 12 years", es: "Cuánto dice SEPTA que gastará en accesibilidad de estaciones en 12 años" },
      items: [
        { said: VERIFIED, saidLabel: { en: "On SEPTA's website, checked December 2026", es: "En el sitio de SEPTA, revisado en diciembre de 2026" }, quote: { en: "More than $1 billion", es: "Más de $1,000 millones" }, who: "SEPTA Station Accessibility Program page", source: SRC.septaProgram },
        { said: "2026-08-27", quote: { en: "More than $700 million", es: "Más de $700 millones" }, who: "SEPTA, 11th St groundbreaking announcement", source: SRC.septa11thGround }
      ]
    }
  ];

  var FACTS = {
    accessibleStations: { count: 124, source: SRC.whyy11th, label: { en: "SEPTA stations that are wheelchair-accessible, per WHYY (2026)", es: "Estaciones de SEPTA accesibles en silla de ruedas, según WHYY (2026)" } },
    capitalHearings: { en: "SEPTA holds public hearings on its capital budget each spring. In 2026 they were on May 13.", es: "SEPTA celebra audiencias públicas sobre su presupuesto de capital cada primavera. En 2026 fueron el 13 de mayo." },
    capitalHearingsSource: SRC.septaBudget27
  };

  var LINKS = { elevatorWatch: SRC.elevatorWatch, requestRamp: SRC.wftCurb, settlementPage: SRC.settlementPage, dra: SRC.dra };

  var DATA = { VERIFIED: VERIFIED, SRC: SRC, CURB: CURB, STATIONS: STATIONS, PIPELINE: PIPELINE, PIPELINE_SOURCES: PIPELINE_SOURCES, CLAIMS: CLAIMS, FACTS: FACTS, LINKS: LINKS };
  root.FRM_DATA = DATA;
  if (typeof module !== "undefined" && module.exports) module.exports = DATA;
})(typeof globalThis !== "undefined" ? globalThis : this);
