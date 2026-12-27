/* Everything the site says, in one place.
   `npm run check:figures` compares the project figures with the results files
   in each repo, so a figure that changes there has to change here too. */

const GITHUB = "https://github.com/milanshaji1";

export const person = {
  name: "Milan Shaji",
  role: "data, ai and business",
  intro:
    "I'm a Data Science and Business graduate from QUT. I use data and AI to help organisations make better decisions.",
  facts: [
    "Open to roles in data, AI and business from February 2027",
    "Gold Coast, happy to relocate · Australian\u00a0citizen", /* the two words stay together on a phone */
  ],
  email: "milan.s.shaji@gmail.com",
  github: GITHUB,
  linkedin: "https://linkedin.com/in/milan-shaji",
  badgeText: "Explore my work",
  available: "available february 2027",
};

/* The opening counts these in, one after another. */
export const claims = [
  { n: "69%", label: "spike-day recall", src: "5-mo backtest" },
  { n: "55/695", label: "serious crashes caught", src: "20 squares" },
  { n: "30/30", label: "llm evals green", src: "live run" },
  { n: "146", label: "tests on every push", src: "ci" },
];

export const statement = {
  main: "I build data and AI systems, test whether they work, and publish the answer either way.",
  aside:
    "Half data science, half business: the model matters because of the decision it improves.",
};

export const works = [
  {
    id: "gold-coast-transport",
    title: "Gold Coast Crash Hotspots",
    caption: "2026 / road-safety study / python, sql, power bi",
    result: "20 squares, 0.35% of the city, held 55 of its 695 serious crashes in 2024",
    links: [
      ["Open the dashboard", "https://milanshaji.com/gold-coast-transport-evidence/"],
      ["Code and method", `${GITHUB}/gold-coast-transport-evidence`],
    ],
    body: [
      "I wanted to use data to improve services where I live, so I asked where the Gold Coast should start investigating road safety. I took every crash from 2020 to 2024 that police recorded as hurting or killing someone (8,142 of them) and split the city into 500 m squares. I ranked the squares by serious crashes, where someone died or went to hospital, in 2021–2023. Then I checked the ranking against 2024.",
      "The top 20 squares cover 0.35% of the city and held 55 of that year's 695 serious crashes, about 23 times their share by area. In 2025 the same squares held 40 of 661. DBSCAN clustering did no better, with 54 in 2024, so I kept the simple count.",
      "Fourteen of those squares are mostly on state-controlled roads, mainly the Pacific Motorway, which the City doesn't manage. So I added a list for council roads alone. 2025 was its first test on new data, and it caught 38 of 365 serious crashes on council roads, twice as many as the combined list. The data has no traffic volumes, so it can't say which road is riskiest per trip.",
    ],
    metrics: [
      { value: "55 / 695", label: "serious crashes in 2024 were in the top 20 squares, ranked on 2021–2023" },
      { value: "40 / 661", label: "in 2025, in the same squares" },
      { value: "38 v 19", label: "serious crashes on council roads in 2025: the council list against the combined list" },
    ],
    stack: "python · sql · geopandas · dbscan · duckdb · bigquery · power bi · dax · leaflet · mcp",
    shots: [
      {
        name: "gold-coast-dashboard",
        width: 1440,
        height: 1350,
        alt: "The public dashboard: the question, the main result, a street map with the top 20 squares coloured by who manages the road, and the crash counts for the square selected",
        caption: "the public dashboard: 20 squares on a street map, coloured by who manages the road",
      },
      {
        name: "gold-coast-power-bi",
        width: 1456,
        height: 819,
        alt: "The Power BI report with 2024 selected: five headline figures, year and severity filters, serious crashes by month, and the 20 squares in a table",
        caption: "the power bi report, on a star schema with dax measures",
      },
    ],
  },
  {
    id: "dispatch",
    title: "Dispatch",
    caption: "2026 / energy-market forecasting + llm analyst / runs daily",
    result: "159 briefs published, every cited figure re-checked first",
    links: [
      ["Read the latest brief", `${GITHUB}/dispatch/blob/HEAD/reports/briefs/latest.md`],
      ["Code and results", `${GITHUB}/dispatch`],
    ],
    body: [
      "An AI market analyst for Australia's electricity grid. Spot prices idle for days, then blow past $300/MWh with little warning. Once a day, Dispatch downloads 5-minute prices and demand from AEMO, the market operator, forecasts each region's chance of a spike, and has Claude write a short market brief. GitHub Actions runs it unattended.",
      "Claude has to write each figure together with the SQL query it came from. The code runs every query again, and the brief isn't published until they all match.",
      "The forecast is a LightGBM model, and I test it against two simple rules: how often each region has spiked in the past, and how often in the last seven days. Each may flag one region-day in five. The model caught 69% of spike days in a five-month backtest, where the better rule caught 58%. In the six months after that it caught 49% against 46%, as the spikes moved from South Australia to Tasmania and Victoria. A gap that small could be luck, though the model still ranks risky days better than both rules in both periods.",
    ],
    metrics: [
      { value: "159", label: "briefs published, 3 July to 24 December 2026" },
      { value: "69%", label: "of price-spike days caught in the backtest (better simple rule: 58%)" },
      { value: "49%", label: "in the six months after that (better simple rule: 46%)" },
      { value: "30 / 30", label: "test questions answered correctly in one run, July 2026" },
    ],
    stack: "python · sql · duckdb · lightgbm · claude api · github actions · streamlit",
    shots: [
      {
        name: "dispatch-dashboard",
        width: 1600,
        height: 1520,
        alt: "The Dispatch dashboard for 27 December 2026: each region's chance of a price spike, from 0% in New South Wales to 30% in South Australia, above charts of the average and highest price each day for 60 days",
        caption: "the dashboard: each region's chance of a spike that day, and 60 days of prices",
      },
      {
        name: "dispatch-brief",
        width: 1600,
        height: 1540,
        alt: "The Dispatch brief for 1 August 2026, with sections on yesterday's prices, notable events, today's spike outlook and the bottom line",
        caption: "a published brief: all 27 figures were re-checked against the database before it went out",
      },
    ],
  },
  {
    id: "paper-trail",
    title: "PaperTrail",
    caption: "2026 / stock screener + backtesting",
    result: "tested on 200 random groups of stocks: the best risk setting beat the S&P 500 in 40",
    links: [["Code and results", `${GITHUB}/paper-trail`]],
    body: [
      "A stock screener that runs on my own computer. It scans about 1,550 US stocks every minute and 50 cryptocurrencies every 90 seconds, rates each from 1 to 5, and shows the trend, momentum, quality, valuation and risk behind the rating. It's written in Node.js and plain JavaScript, with Express as the only dependency and no build step.",
      "Then I tested its advice. I dealt 1,486 stocks at random into 200 groups and replayed the app's trading rules on each group over 14 months. The best of three risk settings beat an S&P 500 fund in 40 of the 200. Its middle group lost 0.8% while the fund gained 11.1%.",
      "My earlier backtests had looked better than that. I found three sources of bias: stale prices, stocks picked with hindsight from the day's leaders, and lists that leave out the companies that failed. The first two are fixed. The third isn't, so these results are still a little kind. Hindsight can be most of a result: a momentum rule that made 39.6% a year fell to 15.1% once it could only buy a stock from the day it joined the index (S&P 500 fund: 11.0%).",
    ],
    metrics: [
      { value: "40 / 200", label: "random groups of stocks where the best setting beat the S&P 500" },
      { value: "39.6% → 15.1%", label: "a year for the momentum rule, before and after I took the hindsight out" },
    ],
    stack: "node.js · javascript · express · github actions",
    shots: [
      {
        name: "paper-trail-dashboard",
        width: 1760,
        height: 1654,
        alt: "The PaperTrail dashboard: the S&P 500 at the top, a strip of indexes and commodities, and twelve stocks with a score, a rating and a price to wait for",
        caption: "the screener: the twelve highest scores that day, each with a price to wait for",
      },
    ],
  },
  {
    id: "gesture-canvas",
    title: "Gesture Canvas",
    caption: "2026 / computer vision + llm / real time",
    result: "typed phrases change the scene only if they pass a strict check",
    links: [["Code and build guide", `${GITHUB}/gesture-canvas`]],
    body: [
      "A particle scene in TouchDesigner that follows your hand through a webcam. Sparks track the point between thumb and fingertip, and a fist, an open palm or a peace sign changes the mode.",
      "You can also type what you want. Claude turns “make it blue and slow” into settings, and they have to pass a schema check, field by field, before anything on screen changes. If they fail, Claude gets one more try. After that, nothing happens. It's the idea behind Dispatch's check, for a system with no database to compare with.",
    ],
    metrics: [],
    stack: "python · touchdesigner · mediapipe · claude api · pytest",
    shots: [
      {
        name: "gesture-canvas",
        video: true,
        width: 1280,
        height: 720,
        alt: "A simulated hand drags a trail of sparks across a dark picture. They thicken and turn gold after the phrase “burst mode with golden yellow sparks”, then blue after “make it blue and slow”",
        caption: "rendered in touchdesigner with a simulated hand and replies written by hand, so there is no webcam or model behind this clip",
      },
    ],
  },
  {
    id: "handtracked-vfx",
    title: "Handtracked VFX",
    caption: "2026 / real-time video effect",
    result: "three live filters, stretched between the fingertips of two hands",
    links: [["Project and download", `${GITHUB}/handtracked-vfx`]],
    body: [
      "Hold both hands up to a webcam and three windows stretch between matching fingers, each with its own filter. I built it in TouchDesigner after a filter trend went around social media.",
      "Two failure modes drove the build. A filter that moves pixels spills out of its window if the window is cut first, so each filter runs on the whole picture and the shape is cut out afterwards. And losing a hand would leave a stray shape on screen, so every window switches off unless both hands are tracked.",
    ],
    metrics: [],
    stack: "touchdesigner · mediapipe · real-time compositing",
    shots: [
      {
        name: "handtracked-vfx",
        width: 1600,
        height: 900,
        alt: "Live capture: three slanted windows between the fingers of two hands, each showing a different filter on the camera picture",
        caption: "live capture: three windows, each with a different filter",
      },
    ],
  },
];

export const numbers = [
  {
    value: "55 / 695",
    label: "of the Gold Coast's serious crashes in 2024 were in the 20 squares I'd ranked highest, 0.35% of its area",
    source: `${GITHUB}/gold-coast-transport-evidence/blob/HEAD/evidence/results.json`,
  },
  {
    value: "69%",
    label: "of price-spike days caught in Dispatch's backtest. The better simple rule caught 58%",
    source: `${GITHUB}/dispatch/blob/HEAD/reports/backtest_results.json`,
  },
  {
    value: "49%",
    label: "in the six months after that. The better simple rule caught 46%",
    source: `${GITHUB}/dispatch/blob/HEAD/reports/forward_test.json`,
  },
  {
    value: "159",
    label: "market briefs published by Dispatch, from 3 July to 24 December 2026",
    source: `${GITHUB}/dispatch/tree/HEAD/reports/briefs`,
  },
  {
    value: "30 / 30",
    label: "test questions answered correctly by Dispatch's analyst in one run, July 2026",
    source: `${GITHUB}/dispatch/blob/HEAD/evals/results.json`,
  },
  {
    value: "40 / 200",
    label: "random groups of stocks where PaperTrail's best setting beat the S&P 500",
    source: `${GITHUB}/paper-trail/blob/HEAD/docs/results/breakout.json`,
  },
];

export const info = {
  about: [
    "I chose a dual degree at QUT (Bachelor of Data Science alongside a Bachelor of Business in Entrepreneurship & Innovation) because a technically perfect answer to the wrong question is still wrong.",
    "Outside the degree: three years on a high-volume retail floor (15–20% over target, trained six people, keyholder within the year), committee at the QUT Data Science Club, volunteer tutor for first-year statistics and programming.",
    "I'm open to roles in data, AI and business, full-time from February 2027, and I'm happy to relocate.",
  ],
  habits: [
    "01. live beats finished: a system proves itself by running unattended.",
    "02. test it against something simple, and publish the result either way.",
    "03. start from the decision: the business half of the degree isn't decoration.",
  ],
  toolkit: [
    ["analysis & bi", "SQL · Power BI (DAX) · Tableau · Teradata · BigQuery · GIS (GeoPandas) · Streamlit · dashboard design"],
    ["modelling & ml", "Python (pandas, NumPy, scikit-learn, LightGBM, PyTorch) · R · statistical modelling · time series & backtesting"],
    ["ai engineering", "Claude API · LLM evaluation · schema-checked outputs · citation checking"],
    ["pipelines & platform", "ETL design · DuckDB · data-quality testing · AWS (S3, EC2) · Git · GitHub Actions · Linux"],
    ["real-time graphics", "TouchDesigner · MediaPipe"],
    ["delivery", "requirements analysis · data validation · documentation · business cases · stakeholder communication"],
  ],
  log: [
    ["2026", "Gold Coast crash study, Dispatch, PaperTrail, Gesture Canvas, Handtracked VFX · Forage simulations (Quantium, CommBank, ANZ)"],
    ["2023–2026", "QUT dual degree: Data Science | Business (Ent. & Innovation)"],
    ["2024–now", "QUT Data Science Club committee · volunteer tutor · Kaggle (best: top 7% of ~3,500)"],
    ["2023–now", "Universal Store, sales associate"],
    ["2022", "Rivers, sales associate"],
  ],
};
