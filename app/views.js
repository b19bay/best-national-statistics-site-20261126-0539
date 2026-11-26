// NusaStat views: one hash-routed page per section.
// Every page is built from data.js; every figure prints its source + year.
import { KPI, SERIES, PROVINCES, FACTS } from "./data.js";
import { drawLine, drawGroupedBars, drawHBars, drawMiniBars } from "./charts.js";

const NATIONAL_POP = 281.6; // million, BPS 2024

const NAV = [
  { hash: "#/", label: "Home" },
  { hash: "#/population", label: "Population" },
  { hash: "#/economy", label: "Economy" },
  { hash: "#/prices", label: "Prices & Labour" },
  { hash: "#/regions", label: "Regions" },
  { hash: "#/about", label: "Sources" },
];

// --- page state (kept across re-renders) ---
const state = {
  gdpRange: "all", // 'all' 2019-2024 | 'recent' 2021-2024
  provinceSort: "desc", // 'desc' | 'asc' | 'name'
  provinceRegion: "All",
  provinceQuery: "",
};

function el(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

function sourceLine(text) {
  return `<p class="src">Source: ${text}</p>`;
}

function kpiCards() {
  return `<section class="kpis" aria-label="Key figures, 2024">${KPI.map(
    (k) => `<article class="kpi">
        <p class="kpi-label">${k.label}</p>
        <p class="kpi-value">${k.value}</p>
        <p class="kpi-note">${k.note}</p>
        <p class="src">${k.source}</p>
      </article>`,
  ).join("")}</section>`;
}

function chartCard(id, title, subtitle, source, height = 260) {
  return `<figure class="chart-card">
    <figcaption><strong>${title}</strong><span>${subtitle}</span></figcaption>
    <canvas id="${id}" style="height:${height}px" role="img" aria-label="${title}"></canvas>
    ${sourceLine(source)}
  </figure>`;
}

// --- pages ---

function homePage() {
  const g = SERIES.gdpGrowth;
  const p = SERIES.poverty;
  const u = SERIES.unemployment;
  return `
  <section class="hero">
    <p class="eyebrow">National statistics of Indonesia · 2024 edition</p>
    <h1>Indonesia in numbers.</h1>
    <p class="lede">281.6 million people, the world's 4th largest population, an economy
    growing 5.03% a year. Every figure below comes with its source and its year —
    nothing here is estimated in the dark.</p>
  </section>
  ${kpiCards()}
  <section class="grid-2">
    ${chartCard("home-gdp", "Growth held above 5% after the pandemic dip",
      "Real GDP growth, % per year", g.source)}
    <div class="panel">
      <h2>Java carries the country</h2>
      <p class="big-stat">${FACTS.javaPop.value} <span>people live on Java</span></p>
      <p>That is ${FACTS.javaShare.value} of all Indonesians, on an island
      smaller than California. West Java alone (50.34 million) has more people
      than Spain. The six provinces of Java — West, East and Central Java,
      Banten, Jakarta and Yogyakarta — hold the majority of the country.</p>
      ${sourceLine("BPS, 2024")}
      <h2>Two lines moving the right way</h2>
      <div class="mini-row">
        <div><canvas id="home-poverty" style="height:64px" aria-label="Poverty rate falling"></canvas>
        <p class="mini-cap">Poverty 9.22% → 8.57% (2019–2024)</p></div>
        <div><canvas id="home-unemp" style="height:64px" aria-label="Unemployment falling"></canvas>
        <p class="mini-cap">Unemployment 5.28% → 4.91% (Aug 2019–2024)</p></div>
      </div>
      ${sourceLine("BPS, 2019–2024")}
    </div>
  </section>
  <section class="panel">
    <h2>Latest releases</h2>
    <ul class="releases">
      <li><strong>Sep 2024</strong> — Poverty rate 8.57%, poverty line Rp 595,242 per person a month. ${sourceLine("BPS")}</li>
      <li><strong>Aug 2024</strong> — Open unemployment rate 4.91%, the lowest August reading since 2019. ${sourceLine("BPS")}</li>
      <li><strong>2024</strong> — Human Development Index 75.02, up from 74.39 in 2023. ${sourceLine("BPS")}</li>
      <li><strong>2024</strong> — GDP Rp 22,139 trillion; exports US$264.7bn against imports US$233.7bn. ${sourceLine("BPS / World Bank WDI")}</li>
    </ul>
  </section>`;
}

function populationPage() {
  const pop = SERIES.population;
  return `
  <section class="page-head">
    <p class="eyebrow">People</p>
    <h1>Population</h1>
    <p class="lede">281.6 million people in 2024 (BPS), growing by about 3 million a year.
    More than half live on Java; nearly six in ten live in towns and cities.</p>
  </section>
  <section class="grid-2">
    ${chartCard("pop-line", "Still growing by ~3 million a year",
      "Population, million people", pop.source, 280)}
    <div class="panel">
      <h2>Who lives here</h2>
      <dl class="facts">
        <div><dt>Aged 0–14</dt><dd>${FACTS.ageYoung.value} <span>${FACTS.ageYoung.source}</span></dd></div>
        <div><dt>Aged 65 and over</dt><dd>${FACTS.ageOld.value} <span>${FACTS.ageOld.source}</span></dd></div>
        <div><dt>Urban population</dt><dd>${FACTS.urbanShare.value} <span>${FACTS.urbanShare.source}</span></dd></div>
        <div><dt>Provinces</dt><dd>38 <span>BPS, 2024</span></dd></div>
      </dl>
      <p>A young country: a quarter of the population is under 15, and only about
      one in fourteen is over 65. The working-age bulge is the story of the next
      two decades — and the reason jobs dominate every election.</p>
    </div>
  </section>
  <section class="panel">
    <h2>Largest provinces</h2>
    ${chartCard("pop-bars", "Three Javanese provinces top 37 million each",
      "Population, million people, 2024", "BPS, 2024", 240)}
    <p class="note">West Java alone has more residents than Spain (47.9 million, UN 2024).
    The table on the <a href="#/regions">Regions</a> page ranks all ten largest
    provinces and lets you sort and search them.</p>
  </section>`;
}

function economyPage() {
  const g = SERIES.gdpGrowth;
  const t = SERIES.trade;
  const range = state.gdpRange;
  const slice =
    range === "recent"
      ? { years: g.years.slice(2), values: g.values.slice(2) }
      : { years: g.years, values: g.values };
  void slice;
  return `
  <section class="page-head">
    <p class="eyebrow">Money</p>
    <h1>Economy</h1>
    <p class="lede">GDP Rp 22,139 trillion in 2024 (BPS), growing 5.03% — the fifth straight
    year above 5% outside the pandemic contraction. GDP per person: US$4,925
    (World Bank, 2024).</p>
  </section>
  <section class="grid-2">
    <div>
      ${chartCard("eco-gdp", "Five percent growth, five years running (except 2020)",
        "Real GDP growth, % per year", g.source)}
      <div class="toggle" role="group" aria-label="Year range">
        <button data-range="all" class="${range === "all" ? "on" : ""}">2019–2024</button>
        <button data-range="recent" class="${range === "recent" ? "on" : ""}">2021–2024</button>
      </div>
    </div>
    <div class="panel">
      <h2>Trade in goods</h2>
      <dl class="facts">
        <div><dt>Exports, 2024</dt><dd>${FACTS.exportTotal.value} <span>${FACTS.exportTotal.source}</span></dd></div>
        <div><dt>Imports, 2024</dt><dd>${FACTS.importTotal.value} <span>${FACTS.importTotal.source}</span></dd></div>
        <div><dt>Surplus, 2024</dt><dd>${FACTS.tradeSurplus.value} <span>${FACTS.tradeSurplus.source}</span></dd></div>
        <div><dt>GDP per person</dt><dd>${FACTS.gdpPerCapita.value} <span>${FACTS.gdpPerCapita.source}</span></dd></div>
      </dl>
      <p>The 2022 export peak (US$292.0bn) was the commodity boom; 2023 fell back
      with coal and palm oil prices, and 2024 steadied at US$264.7bn — still the
      second-highest goods total on record.</p>
    </div>
  </section>
  <section class="grid-2">
    ${chartCard("eco-trade", "Exports pay for imports — every year since 2021",
      "Goods trade, US$ billion", t.source)}
    ${chartCard("eco-partners", "China takes more than a fifth of exports",
      "Share of goods exports, 2024", SERIES.partners.source)}
  </section>
  <section class="panel">
    <h2>What Indonesia sells</h2>
    <p>Mineral fuels lead at 20.8% of goods exports, then palm fats and oils at
    11.7% and iron and steel at 8.6%. The top three product groups are more
    than two-fifths of everything shipped abroad.</p>
    ${sourceLine("CEPII BACI, 2024")}
  </section>`;
}

function pricesPage() {
  return `
  <section class="page-head">
    <p class="eyebrow">Prices, jobs &amp; living standards</p>
    <h1>Prices &amp; Labour</h1>
    <p class="lede">Inflation cooled to 1.57% by December 2024, unemployment fell to its
    lowest August reading since 2019, and the Human Development Index reached
    its highest level on record.</p>
  </section>
  <section class="grid-2">
    ${chartCard("pr-inflation", "Inflation cooled from 5.51% to 1.57% in two years",
      "Consumer prices, % year on year", SERIES.inflation.source)}
    ${chartCard("pr-unemp", "Unemployment: the pandemic spike, then a steady fall",
      "Open unemployment rate, % of labour force, August", SERIES.unemployment.source)}
    ${chartCard("pr-poverty", "Poverty fell below 9% for the first time",
      "Poverty rate, % of population, September", SERIES.poverty.source)}
    ${chartCard("pr-hdi", "Human development rose every year since 2019",
      "Human Development Index (0–100)", SERIES.hdi.source)}
  </section>
  <section class="panel">
    <h2>What the numbers mean for a household</h2>
    <p>In September 2024 the poverty line stood at <strong>Rp 595,242 per person
    a month</strong> (BPS) — the amount a person needs for basic food and
    non-food needs. 8.57% of Indonesians lived below it, down from 9.22% in
    2019. Meanwhile the HDI's climb to 75.02 reflects longer schooling and
    longer lives as well as higher incomes.</p>
    ${sourceLine("BPS, 2024")}
  </section>`;
}

function regionsPage() {
  const rows = filteredProvinces();
  const total = PROVINCES.reduce((s, p) => s + p.pop, 0);
  return `
  <section class="page-head">
    <p class="eyebrow">Where people live</p>
    <h1>Regions</h1>
    <p class="lede">Ten provinces hold ${total.toFixed(2)} million people —
    ${(100 * total / NATIONAL_POP).toFixed(1)}% of the country. The table below
    is live: sort it, filter by island group, or search a name.</p>
  </section>
  <section class="grid-2">
    ${chartCard("reg-bars", "West Java alone: 50.34 million people",
      "Population, million people, 2024", "BPS, 2024", 300)}
    <div class="panel">
      <h2>Find a province</h2>
      <label class="field">Search
        <input id="prov-search" type="search" placeholder="e.g. Java, Sumatra…" value="${state.provinceQuery}">
      </label>
      <div class="toggle" role="group" aria-label="Island group">
        ${["All", "Java", "Sumatra", "Sulawesi"].map(
          (r) => `<button data-region="${r}" class="${state.provinceRegion === r ? "on" : ""}">${r}</button>`,
        ).join("")}
      </div>
      <p class="note">Showing ${rows.length} of ${PROVINCES.length} provinces.
      Shares are each province's population divided by the national total of
      281.6 million (BPS, 2024) — computed here, not typed.</p>
    </div>
  </section>
  <section class="panel">
    <table class="prov-table">
      <thead><tr>
        <th><button data-sort="name">Province ${sortMark("name")}</button></th>
        <th><button data-sort="desc">Population (m) ${sortMark("desc")}</button></th>
        <th>Share of Indonesia</th>
        <th>Capital</th>
        <th>Island group</th>
      </tr></thead>
      <tbody>
        ${rows.map((p) => `<tr>
          <td>${p.name}</td>
          <td class="num">${p.pop.toFixed(2)}</td>
          <td class="num">${((100 * p.pop) / NATIONAL_POP).toFixed(1)}%</td>
          <td>${p.capital}</td>
          <td>${p.region}</td>
        </tr>`).join("") || `<tr><td colspan="5">No province matches that search.</td></tr>`}
      </tbody>
    </table>
    ${sourceLine("BPS, 2024")}
  </section>`;
}

function sortMark(key) {
  if (key === "name" && state.provinceSort === "name") return "▲";
  if (key === "desc" && state.provinceSort === "desc") return "▼";
  if (key === "desc" && state.provinceSort === "asc") return "▲";
  return "";
}

function filteredProvinces() {
  let rows = [...PROVINCES];
  if (state.provinceRegion !== "All") {
    rows = rows.filter((p) => p.region === state.provinceRegion);
  }
  const q = state.provinceQuery.trim().toLowerCase();
  if (q) {
    rows = rows.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.region.toLowerCase().includes(q) ||
        p.capital.toLowerCase().includes(q),
    );
  }
  if (state.provinceSort === "name") rows.sort((a, b) => a.name.localeCompare(b.name));
  else if (state.provinceSort === "asc") rows.sort((a, b) => a.pop - b.pop);
  else rows.sort((a, b) => b.pop - a.pop);
  return rows;
}

function aboutPage() {
  return `
  <section class="page-head">
    <p class="eyebrow">About this site</p>
    <h1>Sources &amp; methods</h1>
    <p class="lede">NusaStat is an independent statistics site about Indonesia. It is not
    affiliated with Statistics Indonesia (BPS) or the World Bank; it republishes
    their published figures with the source and year on every number.</p>
  </section>
  <section class="panel">
    <h2>Sources</h2>
    <ul class="sources">
      <li><strong>Statistics Indonesia (BPS)</strong> — population, GDP and growth,
      inflation, unemployment, poverty and the poverty line, Human Development
      Index, provincial populations. Figures as published in BPS releases and
      the 2020–2050 population projection. Years 2019–2024.</li>
      <li><strong>World Bank, World Development Indicators</strong> — GDP in US
      dollars and per person, trade in goods, urban share, age structure.
      Vintage 2024, accessed November 2026.</li>
      <li><strong>CEPII BACI (UN Comtrade, reconciled)</strong> — export product
      shares by HS chapter, 2024.</li>
    </ul>
    <h2>Methods &amp; limits</h2>
    <ul class="sources">
      <li>Population figures between censuses are BPS projections, not counts;
      the last census counted 270.20 million people in 2020. The World Bank's
      2024 population (283.5 million) uses UN projections and differs slightly —
      this site uses BPS throughout so its figures add up.</li>
      <li>Trade totals are goods only (merchandise). Goods-and-services totals
      are higher and are not used here.</li>
      <li>Unemployment is the August reading each year; poverty is the September
      reading; inflation is December year-on-year. The month is printed on
      every chart so the series are comparable.</li>
      <li>Figures were checked against at least two independent published sources
      in November 2026. Where sources disagreed, the national source (BPS) was
      used and the difference is noted above.</li>
    </ul>
    <h2>About the site</h2>
    <p>Built as a static site: no server, no tracking, no network requests.
    Charts are drawn in the browser from the numbers in the site's own data
    file. Figures vintage: November 2026.</p>
  </section>`;
}

// --- router + render ---

const ROUTES = {
  "/": { render: homePage, charts: drawHomeCharts },
  "/population": { render: populationPage, charts: drawPopulationCharts },
  "/economy": { render: economyPage, charts: drawEconomyCharts },
  "/prices": { render: pricesPage, charts: drawPricesCharts },
  "/regions": { render: regionsPage, charts: drawRegionsCharts },
  "/about": { render: aboutPage, charts: () => {} },
};

function drawHomeCharts() {
  const g = SERIES.gdpGrowth;
  const c = document.getElementById("home-gdp");
  if (c) drawLine(c, g, { zeroLine: true });
  const p = document.getElementById("home-poverty");
  if (p) drawMiniBars(p, SERIES.poverty.values, "#2e7d6b");
  const u = document.getElementById("home-unemp");
  if (u) drawMiniBars(u, SERIES.unemployment.values, "#b4552d");
}

function drawPopulationCharts() {
  const c = document.getElementById("pop-line");
  if (c) drawLine(c, SERIES.population);
  const b = document.getElementById("pop-bars");
  if (b)
    drawHBars(
      b,
      PROVINCES.slice(0, 6).map((p) => ({ name: p.name, value: p.pop })),
      { labelWidth: 110 },
    );
}

function drawEconomyCharts() {
  const g = SERIES.gdpGrowth;
  const c = document.getElementById("eco-gdp");
  if (c) {
    const s =
      state.gdpRange === "recent"
        ? { ...g, years: g.years.slice(2), values: g.values.slice(2) }
        : g;
    drawLine(c, s, { zeroLine: true });
  }
  const t = document.getElementById("eco-trade");
  if (t)
    drawGroupedBars(t, {
      years: SERIES.trade.years,
      a: { label: "Exports", values: SERIES.trade.exports, color: "#0f3d2e" },
      b: { label: "Imports", values: SERIES.trade.imports, color: "#d98e00" },
    });
  const p = document.getElementById("eco-partners");
  if (p)
    drawHBars(
      p,
      SERIES.partners.rows.map((r) => ({ name: r.name, value: r.value })),
      { labelWidth: 110 },
    );
}

function drawPricesCharts() {
  const map = [
    ["pr-inflation", SERIES.inflation, { zeroLine: false }],
    ["pr-unemp", SERIES.unemployment, {}],
    ["pr-poverty", SERIES.poverty, {}],
    ["pr-hdi", SERIES.hdi, {}],
  ];
  for (const [id, s, o] of map) {
    const c = document.getElementById(id);
    if (c) drawLine(c, s, o);
  }
}

function drawRegionsCharts() {
  const b = document.getElementById("reg-bars");
  if (b)
    drawHBars(
      b,
      filteredProvinces().map((p) => ({ name: p.name, value: p.pop })),
      { labelWidth: 110 },
    );
}

export function render() {
  const hash = window.location.hash || "#/";
  const path = hash.slice(1).split("?")[0] || "/";
  const route = ROUTES[path] || ROUTES["/"];
  const main = document.getElementById("page");
  main.innerHTML = route.render();
  document
    .querySelectorAll("nav a")
    .forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${path}`));
  document.title = `NusaStat — ${path === "/" ? "Indonesia in numbers" : path.slice(1)}`;
  route.charts();
  wireControls();
}

function wireControls() {
  document.querySelectorAll("[data-range]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.gdpRange = btn.getAttribute("data-range");
      render();
    });
  });
  document.querySelectorAll("[data-region]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.provinceRegion = btn.getAttribute("data-region");
      render();
    });
  });
  document.querySelectorAll("[data-sort]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-sort");
      if (key === "name") {
        state.provinceSort = state.provinceSort === "name" ? "desc" : "name";
      } else {
        state.provinceSort = state.provinceSort === "desc" ? "asc" : "desc";
      }
      render();
    });
  });
  const search = document.getElementById("prov-search");
  if (search) {
    search.addEventListener("input", () => {
      state.provinceQuery = search.value;
      // Re-render table + chart only: full render would drop focus.
      const main = document.getElementById("page");
      const pos = search.selectionStart;
      render();
      const next = document.getElementById("prov-search");
      if (next) {
        next.focus();
        next.setSelectionRange(pos, pos);
      }
    });
  }
}

export { state };
