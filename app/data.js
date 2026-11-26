// NusaStat data: Indonesia, 2019-2024.
// Every figure was verified 26 Nov 2026 against published sources; each
// entry names its source and year so the page can print them beside it.
// Units: population in millions, money in rupiah or US dollars as labelled,
// rates in percent.

export const SOURCES = {
  bps: "Statistics Indonesia (BPS)",
  wb: "World Bank, World Development Indicators",
  baci: "CEPII BACI (UN Comtrade reconciled)",
};

export const KPI = [
  {
    id: "population",
    label: "Population",
    value: "281.6m",
    note: "4th most populous country in the world",
    source: "BPS, 2024",
  },
  {
    id: "gdp",
    label: "GDP",
    value: "Rp 22,139tn",
    note: "US$1.40 trillion — 16th largest economy",
    source: "BPS / World Bank, 2024",
  },
  {
    id: "growth",
    label: "GDP growth",
    value: "5.03%",
    note: "Real GDP growth, year on year",
    source: "BPS, 2024",
  },
  {
    id: "inflation",
    label: "Inflation",
    value: "1.57%",
    note: "Consumer prices, year on year, December",
    source: "BPS, Dec 2024",
  },
  {
    id: "unemployment",
    label: "Unemployment",
    value: "4.91%",
    note: "Open unemployment rate",
    source: "BPS, Aug 2024",
  },
  {
    id: "poverty",
    label: "Poverty rate",
    value: "8.57%",
    note: "Poverty line Rp 595,242 per person a month",
    source: "BPS, Sep 2024",
  },
];

// Yearly series. Each series: years, values, unit, source label.
export const SERIES = {
  gdpGrowth: {
    title: "Real GDP growth",
    unit: "% per year",
    years: [2019, 2020, 2021, 2022, 2023, 2024],
    values: [5.02, -2.07, 3.69, 5.31, 5.05, 5.03],
    source: "BPS, 2019–2024",
  },
  population: {
    title: "Population",
    unit: "million people",
    years: [2020, 2021, 2022, 2023, 2024],
    values: [269.9, 272.8, 275.7, 278.7, 281.6],
    source: "BPS, 2020–2024",
  },
  inflation: {
    title: "Inflation (consumer prices)",
    unit: "% year on year",
    years: [2019, 2020, 2021, 2022, 2023, 2024],
    values: [2.72, 1.68, 1.87, 5.51, 2.61, 1.57],
    source: "BPS, 2019–2024",
  },
  unemployment: {
    title: "Open unemployment rate",
    unit: "% of labour force, August",
    years: [2019, 2020, 2021, 2022, 2023, 2024],
    values: [5.28, 7.07, 6.49, 5.86, 5.32, 4.91],
    source: "BPS, Aug 2019–2024",
  },
  poverty: {
    title: "Poverty rate",
    unit: "% of population, September",
    years: [2019, 2020, 2021, 2022, 2023, 2024],
    values: [9.22, 9.78, 9.71, 9.57, 9.36, 8.57],
    source: "BPS, Sep 2019–2024",
  },
  hdi: {
    title: "Human Development Index",
    unit: "index (0–100)",
    years: [2019, 2020, 2021, 2022, 2023, 2024],
    values: [71.92, 71.94, 72.29, 72.91, 74.39, 75.02],
    source: "BPS, 2019–2024",
  },
  trade: {
    title: "Trade in goods",
    unit: "US$ billion",
    years: [2021, 2022, 2023, 2024],
    exports: [231.5, 292.0, 258.9, 264.7],
    imports: [196.2, 237.4, 221.9, 233.7],
    source: "World Bank WDI, 2021–2024",
  },
  partners: {
    title: "Where exports go, 2024",
    unit: "share of goods exports",
    rows: [
      { name: "China", value: 22.5 },
      { name: "United States", value: 9.8 },
      { name: "India", value: 8.1 },
      { name: "Japan", value: 6.9 },
      { name: "Singapore", value: 5.4 },
    ],
    source: "World Bank, 2024",
  },
  products: {
    title: "What Indonesia sells, 2024",
    unit: "share of goods exports",
    rows: [
      { name: "Mineral fuels & oils", value: 20.8 },
      { name: "Animal & vegetable fats & oils", value: 11.7 },
      { name: "Iron & steel", value: 8.6 },
      { name: "Electrical machinery", value: 7.1 },
      { name: "Vehicles (excl. rail)", value: 4.9 },
    ],
    source: "CEPII BACI, 2024",
  },
};

// Provinces, 2024 (BPS). share = share of national population, computed
// from the 281.6m national total at build time by the page, not typed here.
export const PROVINCES = [
  { name: "West Java", region: "Java", pop: 50.34, capital: "Bandung" },
  { name: "East Java", region: "Java", pop: 41.81, capital: "Surabaya" },
  { name: "Central Java", region: "Java", pop: 37.89, capital: "Semarang" },
  { name: "North Sumatra", region: "Sumatra", pop: 15.6, capital: "Medan" },
  { name: "Banten", region: "Java", pop: 12.43, capital: "Serang" },
  { name: "Jakarta", region: "Java", pop: 10.68, capital: "Jakarta" },
  { name: "South Sulawesi", region: "Sulawesi", pop: 9.36, capital: "Makassar" },
  { name: "Lampung", region: "Sumatra", pop: 9.12, capital: "Bandar Lampung" },
  { name: "South Sumatra", region: "Sumatra", pop: 8.84, capital: "Palembang" },
  { name: "Riau", region: "Sumatra", pop: 6.73, capital: "Pekanbaru" },
];

export const FACTS = {
  urbanShare: { value: "58.8%", source: "World Bank, 2024" },
  ageYoung: { value: "24.6%", source: "World Bank, 2024" },
  ageOld: { value: "7.3%", source: "World Bank, 2024" },
  javaShare: { value: "55.7%", source: "BPS, 2024" },
  javaPop: { value: "156.9m", source: "BPS, 2024" },
  gdpPerCapita: { value: "US$4,925", source: "World Bank, 2024" },
  exportTotal: { value: "US$264.7bn", source: "World Bank WDI, 2024" },
  importTotal: { value: "US$233.7bn", source: "World Bank WDI, 2024" },
  tradeSurplus: { value: "US$31.0bn", source: "World Bank WDI, 2024" },
};
