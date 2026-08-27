import Chart from "chart.js/auto";
import type { ChartConfiguration } from "chart.js";
import { companies } from "./data/companies";
import { competitors } from "./data/competitors";
import { insights, recommendations, swot } from "./data/insights";
import { metrics } from "./data/markets";
import { sources } from "./data/sources";
import {
  balanceTimeline,
  companiesWithBalance,
  disclosureLabel,
  latestBalance,
  structureRows,
} from "./lib/companies";
import {
  filterCompanies,
  filterCompetitors,
  filterInsights,
  filterMetrics,
  filterRecommendations,
  filterSwot,
  parseCountry,
  parseSegment,
} from "./lib/filters";
import { changeClass, escapeHtml, formatChange, formatMoney, formatValue } from "./lib/format";
import { channelMix, headlineMetrics, nemForecast, paneonFitScore, petMix } from "./lib/kpis";
import type { Company, Filters, ViewId } from "./types";
import { VIEWS } from "./types";

const chartRegistry = new Map<string, Chart>();

export function currentFilters(): Filters {
  const country = parseCountry(
    (document.querySelector<HTMLSelectElement>("#country")?.value ?? "DACH"),
  );
  const segment = parseSegment(
    (document.querySelector<HTMLSelectElement>("#segment")?.value ?? "both"),
  );
  const query = document.querySelector<HTMLInputElement>("#query")?.value ?? "";
  return { country, segment, query };
}

export function currentView(): ViewId {
  const hash = window.location.hash.replace("#", "");
  return VIEWS.includes(hash as ViewId) ? (hash as ViewId) : "ueberblick";
}

export function renderApp(): void {
  const filters = currentFilters();
  const view = currentView();

  document.querySelectorAll("[data-nav]").forEach((link) => {
    link.classList.toggle("is-active", link.getAttribute("data-nav") === view);
  });

  const main = document.querySelector("#view");
  if (!main) {
    return;
  }

  switch (view) {
    case "ueberblick":
      main.innerHTML = renderOverview(filters);
      drawChannelChart();
      drawPetChart();
      break;
    case "mensch":
      main.innerHTML = renderMensch(filters);
      drawForecastChart();
      break;
    case "tier":
      main.innerHTML = renderTier(filters);
      drawPetDetailChart();
      break;
    case "wettbewerb":
      main.innerHTML = renderCompetition(filters);
      drawOverlapChart(filters);
      break;
    case "bilanzen":
      main.innerHTML = renderBilanzen(filters);
      drawBalanceChart(filters);
      drawStructureChart(filters);
      break;
    case "strategie":
      main.innerHTML = renderStrategy(filters);
      break;
    case "quellen":
      main.innerHTML = renderSources(filters);
      break;
  }
}

function renderOverview(filters: Filters): string {
  const kpis = headlineMetrics(filters);
  const visibleInsights = filterInsights(insights, filters).slice(0, 4);
  return `
    <header class="view-head">
      <p class="eyebrow">DACH · Mensch und Tier · Stand August 2026</p>
      <h1>Marktforschung für natürliche Vitalstoffe und Naturnahrung</h1>
      <p class="lede">
        Paneon sitzt zwischen zwei großen, ungleich dynamischen Märkten:
        Nahrungsergänzung für Menschen und Heimtiernahrung.
        Der Massenmarkt ist voll. Der beratungsintensive Premiumkanal ist es nicht.
      </p>
    </header>
    <section class="kpi-grid" aria-label="Kennzahlen">
      ${kpis.map(kpiCard).join("") || emptyState("Keine Kennzahl passt zu den Filtern.")}
    </section>
    <section class="split">
      <article class="panel">
        <h2>NEM Deutschland: Umsatz nach Kanaltyp</h2>
        <p class="muted">Zusätzliche Wege (Online, Direkt, Plattformen) tragen 36&nbsp;% vom Umsatz, aber nur 15&nbsp;% vom Absatz.</p>
        <canvas id="chart-channel" aria-label="Kanalmix Nahrungsergänzung"></canvas>
      </article>
      <article class="panel">
        <h2>Heimtiermarkt Deutschland 2025</h2>
        <p class="muted">Fertignahrung ist riesig und flach. Online hält über 1,5&nbsp;Mrd.&nbsp;€. Funktionelle Gesundheit wächst schneller als das Kilo Futter.</p>
        <canvas id="chart-pet" aria-label="Heimtiermarkt Segmente"></canvas>
      </article>
    </section>
    <section>
      <h2>Was das für Paneon heißt</h2>
      <div class="card-grid">
        ${visibleInsights.map(insightCard).join("")}
      </div>
    </section>
  `;
}

function renderMensch(filters: Filters): string {
  const rows = filterMetrics(metrics, { ...filters, segment: "mensch" });
  const humanInsights = filterInsights(insights, { ...filters, segment: "mensch" });
  return `
    <header class="view-head">
      <p class="eyebrow">Segment Mensch</p>
      <h1>Nahrungsergänzung, Entgiftung, Prävention</h1>
      <p class="lede">
        Der sichtbare Markt sind Vitamine aus der Drogerie.
        Paneons Platz ist der unsichtbare: Beratung, Volldeklaration, Mineralstoffe und Entgiftung
        (Aktiv, Pro, Vita, Plus, CBD) für Menschen, die Industrienahrung misstrauen.
      </p>
    </header>
    <section class="panel">
      <h2>Prognose Deutschland (USD-Modell)</h2>
      <p class="muted">Mordor: 4,72&nbsp;Mrd.&nbsp;$ (2025) auf 7,11&nbsp;Mrd.&nbsp;$ (2031), CAGR 7,25&nbsp;%. Unabhängig davon weist der Lebensmittelverband 4,3&nbsp;Mrd.&nbsp;€ für 2024/25 aus – umfassender, aber nicht historisch vergleichbar.</p>
      <canvas id="chart-forecast" aria-label="NEM Prognose"></canvas>
    </section>
    <section class="panel">
      <h2>Kennzahlen</h2>
      <div class="table-wrap">${metricTable(rows)}</div>
    </section>
    <section class="card-grid">${humanInsights.map(insightCard).join("")}</section>
  `;
}

function renderTier(filters: Filters): string {
  const rows = filterMetrics(metrics, { ...filters, segment: "tier" });
  const animalInsights = filterInsights(insights, { ...filters, segment: "tier" });
  return `
    <header class="view-head">
      <p class="eyebrow">Segment Tier</p>
      <h1>Naturnahrung, Leckerlies, Pflege</h1>
      <p class="lede">
        33,4&nbsp;Millionen Heimtiere, 43&nbsp;% der Haushalte.
        Paneon spricht Beuteprinzip, &gt;60&nbsp;% Fleisch, Lebensmittelqualität und Verzicht auf legale, aber ungenannte Zusätze.
        Der nächste Wettbewerber im Modell ist ANiFiT, nicht Happy Dog im Supermarktregal.
      </p>
    </header>
    <section class="panel">
      <h2>Wo das Geld sitzt</h2>
      <canvas id="chart-pet-detail" aria-label="Heimtiermarkt Detail"></canvas>
    </section>
    <section class="panel">
      <h2>Kennzahlen</h2>
      <div class="table-wrap">${metricTable(rows)}</div>
    </section>
    <section class="card-grid">${animalInsights.map(insightCard).join("")}</section>
  `;
}

function renderCompetition(filters: Filters): string {
  const rows = filterCompetitors(competitors, filters);
  return `
    <header class="view-head">
      <p class="eyebrow">Wettbewerb</p>
      <h1>Wer denselben Vertrauensraum besetzt</h1>
      <p class="lede">
        Paneon konkurriert selten um denselben Warenkorb wie dm.
        Die relevanten Gegner teilen Beratung, Naturheilkunde oder artgerechte Fütterung.
      </p>
    </header>
    <section class="panel">
      <h2>Überlappung mit Paneon</h2>
      <canvas id="chart-overlap" aria-label="Wettbewerbsüberlappung"></canvas>
    </section>
    <section class="panel">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Anbieter</th>
              <th>Segment</th>
              <th>Kanal</th>
              <th>Überlappung</th>
              <th>Bedrohung</th>
              <th>Einordnung</th>
            </tr>
          </thead>
          <tbody>
            ${
              rows
                .map(
                  (row) => `
              <tr>
                <td>
                  <strong>${escapeHtml(row.name)}</strong>
                  <div class="muted">${escapeHtml(row.positioning)}</div>
                </td>
                <td>${segmentLabel(row.segment)}</td>
                <td>${escapeHtml(row.channel)}</td>
                <td>${badge(row.overlap)}</td>
                <td>${badge(row.threat)}</td>
                <td>${escapeHtml(row.note)}</td>
              </tr>`,
                )
                .join("") || emptyRow(6)
            }
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderBilanzen(filters: Filters): string {
  const rows = filterCompanies(companies, filters);
  const withBalance = companiesWithBalance(rows).length;
  return `
    <header class="view-head">
      <p class="eyebrow">Wettbewerber-Bilanzen</p>
      <h1>Bilanzvergleich der zehn Anbieter</h1>
      <p class="lede">
        Zehn direkte oder benachbarte Wettbewerber im Direktvertrieb natürlicher Tier- und
        Vitalstoffnahrung. Verglichen wird die Bilanzsumme – die einzige Kennzahl, die für
        einen Teil dieser Privatfirmen öffentlich belegbar ist.
      </p>
    </header>
    <section class="panel note-panel">
      <h2>Was öffentlich verfügbar ist – und was nicht</h2>
      <p class="muted">
        Umsatz und Gewinn sind für diese meist kleinen, privaten Gesellschaften nicht
        frei verfügbar: Kleine deutsche GmbHs hinterlegen im Bundesanzeiger nur Bilanzen
        ohne Gewinn-und-Verlust-Rechnung, deren Werte zudem hinter Bezahl-Datenbanken liegen.
        Österreichische Firmen (Vivaldi, PERRO) veröffentlichen dagegen komplette
        Jahresabschlüsse über das Firmenbuch, die Schweizer Anifit AG unterliegt keiner
        Offenlegungspflicht. Nur belegte Zahlen sind eingetragen – nichts ist geschätzt.
      </p>
    </section>
    <section class="panel">
      <h2>Bilanzsumme im Zeitverlauf (offengelegte Jahresabschlüsse)</h2>
      <p class="muted">${
        withBalance > 0
          ? "Logarithmische Skala: Vet-Concept (60,6 Mio. €) ist rund 25× größer als die österreichischen Anbieter. Nur Firmen mit offenem Jahresabschluss erscheinen."
          : "Für die aktuelle Filterauswahl liegt kein offener Jahresabschluss vor."
      }</p>
      <canvas id="chart-balance" aria-label="Bilanzsumme im Zeitverlauf"></canvas>
    </section>
    <section class="panel">
      <h2>Bilanzstruktur: Mittelherkunft und -verwendung</h2>
      <p class="muted">
        Aktiva (Anlage- vs. Umlaufvermögen) neben Passiva (Eigen- vs. Fremdkapital) –
        nur für Anbieter mit vollständig offengelegtem Jahresabschluss (PERRO, Vivaldi).
      </p>
      <canvas id="chart-structure" aria-label="Bilanzstruktur Aktiva und Passiva"></canvas>
    </section>
    <section class="panel">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Anbieter</th>
              <th>Land</th>
              <th>Segment</th>
              <th>Kanal</th>
              <th>Gegründet</th>
              <th>Offenlegung</th>
              <th>Aktuellste Bilanzsumme</th>
              <th>Quelle</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(companyRow).join("") || emptyRow(8)}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function companyRow(company: Company): string {
  const latest = latestBalance(company);
  const balanceCell =
    latest?.totalAssetsEur !== undefined
      ? `<strong>${escapeHtml(formatMoney(latest.totalAssetsEur, "€"))}</strong>
         <div class="muted">${latest.year}${
           latest.equityRatioPct !== undefined
             ? ` · EK-Quote ${escapeHtml(formatChange(latest.equityRatioPct).replace("+", ""))}`
             : ""
         }</div>`
      : `<span class="muted">nicht öffentlich</span>`;
  return `
    <tr>
      <td>
        <strong>${escapeHtml(company.name)}</strong>
        <div class="muted">${escapeHtml(company.legalName)} · ${escapeHtml(company.hq)}</div>
        <div class="muted">${escapeHtml(company.register)}${
          company.shareCapitalEur !== undefined
            ? ` · Stammkapital ${escapeHtml(formatMoney(company.shareCapitalEur, "€"))}`
            : ""
        }</div>
        <div class="muted">${escapeHtml(company.financeNote)}</div>
      </td>
      <td>${company.countries.map((c) => escapeHtml(c)).join(", ")}</td>
      <td>${segmentLabel(company.segment)}</td>
      <td>${escapeHtml(company.channel)}</td>
      <td>${company.foundedYear ?? "—"}</td>
      <td>${disclosureBadge(company.disclosure)}</td>
      <td>${balanceCell}</td>
      <td><code>${escapeHtml(company.sourceId)}</code></td>
    </tr>`;
}

function disclosureBadge(disclosure: Company["disclosure"]): string {
  return `<span class="badge disclosure-${disclosure}">${escapeHtml(disclosureLabel(disclosure))}</span>`;
}

function renderStrategy(filters: Filters): string {
  const items = filterSwot(swot, filters);
  const recs = filterRecommendations(recommendations, filters);
  const quadrants = [
    ["staerken", "Stärken"],
    ["schwaechen", "Schwächen"],
    ["chancen", "Chancen"],
    ["risiken", "Risiken"],
  ] as const;
  return `
    <header class="view-head">
      <p class="eyebrow">Strategie</p>
      <h1>SWOT und Handlungsfolge</h1>
      <p class="lede">
        Nicht billiger werden, nicht im LEH untergehen.
        Den Haushalt Mensch+Tier besetzen, Ansprüche säubern, Deutschland als Hebel nutzen.
      </p>
    </header>
    <section class="swot">
      ${quadrants
        .map(
          ([key, title]) => `
        <article class="panel swot-${key}">
          <h2>${title}</h2>
          <ul>${items
            .filter((item) => item.quadrant === key)
            .map((item) => `<li>${escapeHtml(item.text)}</li>`)
            .join("")}</ul>
        </article>`,
        )
        .join("")}
    </section>
    <section>
      <h2>Empfohlene Reihenfolge</h2>
      <ol class="recs">
        ${recs
          .map(
            (rec) => `
          <li>
            <span class="prio">P${rec.priority}</span>
            <div>
              <h3>${escapeHtml(rec.title)}</h3>
              <p>${escapeHtml(rec.body)}</p>
            </div>
          </li>`,
          )
          .join("")}
      </ol>
    </section>
  `;
}

function renderSources(filters: Filters): string {
  const used = new Set(filterMetrics(metrics, filters).map((item) => item.sourceId));
  const rows = sources.filter((source) => used.has(source.id) || filters.query === "");
  const filtered = rows.filter((source) =>
    `${source.title} ${source.publisher}`.toLowerCase().includes(filters.query.trim().toLowerCase()),
  );
  return `
    <header class="view-head">
      <p class="eyebrow">Transparenz</p>
      <h1>Quellen und Grenzen dieser Recherche</h1>
      <p class="lede">
        Sekundäranalyse öffentlicher Marktberichte, August 2026.
        Keine Primärerhebung, keine Umsatzzahlen von Paneon, keine medizinische Bewertung.
        USD- und Euro-Reihen verschiedener Institute sind nicht addierbar.
      </p>
    </header>
    <section class="panel">
      <ul class="source-list">
        ${filtered
          .map(
            (source) => `
          <li>
            <a href="${escapeHtml(source.url)}" rel="noreferrer" target="_blank">${escapeHtml(source.title)}</a>
            <span class="muted">${escapeHtml(source.publisher)} · ${escapeHtml(source.year)} · ${escapeHtml(source.id)}</span>
          </li>`,
          )
          .join("")}
      </ul>
    </section>
  `;
}

function kpiCard(metric: ReturnType<typeof headlineMetrics>[number]): string {
  return `
    <article class="kpi">
      <p class="kpi-label">${escapeHtml(metric.label)}</p>
      <p class="kpi-value">${escapeHtml(formatValue(metric.value, metric.unit))}</p>
      <p class="kpi-meta">
        <span>${escapeHtml(metric.period)}</span>
        <span class="${changeClass(metric.changePct)}">${escapeHtml(formatChange(metric.changePct))}</span>
      </p>
      <p class="muted">${escapeHtml(metric.note)}</p>
    </article>
  `;
}

function insightCard(insight: (typeof insights)[number]): string {
  return `
    <article class="insight kind-${insight.kind}">
      <p class="eyebrow">${kindLabel(insight.kind)}</p>
      <h3>${escapeHtml(insight.title)}</h3>
      <p>${escapeHtml(insight.body)}</p>
    </article>
  `;
}

function metricTable(rows: typeof metrics): string {
  return `
    <table>
      <thead>
        <tr>
          <th>Kennzahl</th>
          <th>Wert</th>
          <th>Zeitraum</th>
          <th>Land</th>
          <th>Quelle</th>
        </tr>
      </thead>
      <tbody>
        ${
          rows
            .map(
              (row) => `
          <tr>
            <td>
              <strong>${escapeHtml(row.label)}</strong>
              <div class="muted">${escapeHtml(row.note)}</div>
            </td>
            <td>
              ${escapeHtml(formatValue(row.value, row.unit))}
              <div class="${changeClass(row.changePct)}">${escapeHtml(formatChange(row.changePct))}</div>
            </td>
            <td>${escapeHtml(row.period)}</td>
            <td>${escapeHtml(row.country)}</td>
            <td><code>${escapeHtml(row.sourceId)}</code></td>
          </tr>`,
            )
            .join("") || emptyRow(5)
        }
      </tbody>
    </table>
  `;
}

function emptyState(text: string): string {
  return `<p class="empty">${escapeHtml(text)}</p>`;
}

function emptyRow(cols: number): string {
  return `<tr><td colspan="${cols}">Keine Treffer für die aktuellen Filter.</td></tr>`;
}

function segmentLabel(segment: string): string {
  if (segment === "mensch") return "Mensch";
  if (segment === "tier") return "Tier";
  return "Beides";
}

function kindLabel(kind: string): string {
  if (kind === "chance") return "Chance";
  if (kind === "risiko") return "Risiko";
  return "Trend";
}

function badge(level: string): string {
  return `<span class="badge badge-${level}">${escapeHtml(level)}</span>`;
}

function destroyChart(id: string): void {
  const existing = chartRegistry.get(id);
  existing?.destroy();
  chartRegistry.delete(id);
}

function makeChart(id: string, config: ChartConfiguration): void {
  const canvas = document.querySelector<HTMLCanvasElement>(`#${id}`);
  if (!canvas) {
    return;
  }
  destroyChart(id);
  chartRegistry.set(id, new Chart(canvas, config));
}

const palette = {
  forest: "#2d4a32",
  copper: "#b85c38",
  sand: "#c4a35a",
  moss: "#5e7a5c",
};

function drawChannelChart(): void {
  const data = channelMix();
  makeChart("chart-channel", {
    type: "doughnut",
    data: {
      labels: data.map((item) => item.label),
      datasets: [{ data: data.map((item) => item.value), backgroundColor: [palette.forest, palette.copper] }],
    },
    options: {
      plugins: { legend: { position: "bottom" } },
    },
  });
}

function drawPetBars(canvasId: string): void {
  const data = petMix();
  makeChart(canvasId, {
    type: "bar",
    data: {
      labels: data.map((item) => item.label),
      datasets: [
        {
          label: "Euro",
          data: data.map((item) => item.value / 1e9),
          backgroundColor: [palette.forest, palette.sand, palette.copper],
        },
      ],
    },
    options: {
      plugins: { legend: { display: false } },
      scales: { y: { title: { display: true, text: "Mrd. €" } } },
    },
  });
}

function drawPetChart(): void {
  drawPetBars("chart-pet");
}

function drawForecastChart(): void {
  const data = nemForecast();
  makeChart("chart-forecast", {
    type: "line",
    data: {
      labels: data.map((item) => item.year),
      datasets: [
        {
          label: "Mrd. USD",
          data: data.map((item) => item.usdBn),
          borderColor: palette.copper,
          backgroundColor: palette.sand,
          tension: 0.2,
        },
      ],
    },
    options: {
      plugins: { legend: { display: false } },
    },
  });
}

function drawPetDetailChart(): void {
  drawPetBars("chart-pet-detail");
}

function drawBalanceChart(filters: Filters): void {
  const rows = filterCompanies(companies, filters);
  const { years, series } = balanceTimeline(rows);
  if (years.length === 0) {
    destroyChart("chart-balance");
    return;
  }
  const lineColors = [palette.forest, palette.copper, palette.sand, palette.moss];
  const datasets = [...series.entries()].map(([name, byYear], index) => ({
    label: name,
    data: years.map((year) => byYear.get(year) ?? null),
    borderColor: lineColors[index % lineColors.length],
    backgroundColor: lineColors[index % lineColors.length],
    spanGaps: false,
    tension: 0.2,
  }));
  makeChart("chart-balance", {
    type: "line",
    data: { labels: years.map((year) => String(year)), datasets },
    options: {
      plugins: { legend: { position: "bottom" } },
      scales: {
        y: {
          type: "logarithmic",
          title: { display: true, text: "Bilanzsumme (Mio. €, log.)" },
          ticks: {
            callback: (value) => `${(Number(value) / 1e6).toLocaleString("de-DE")}`,
          },
        },
      },
    },
  });
}

function drawStructureChart(filters: Filters): void {
  const rows = structureRows(filterCompanies(companies, filters));
  if (rows.length === 0) {
    destroyChart("chart-structure");
    return;
  }
  const labels: string[] = [];
  for (const row of rows) {
    labels.push(`${row.label} · Aktiva`, `${row.label} · Passiva`);
  }
  const toMio = (value: number) => value / 1e6;
  const fixed = rows.flatMap((row) => [toMio(row.fixedAssets), null]);
  const current = rows.flatMap((row) => [toMio(row.currentAssets), null]);
  const equity = rows.flatMap((row) => [null, toMio(row.equity)]);
  const debt = rows.flatMap((row) => [null, toMio(row.debt)]);
  makeChart("chart-structure", {
    type: "bar",
    data: {
      labels,
      datasets: [
        { label: "Anlagevermögen", data: fixed, backgroundColor: palette.forest, stack: "s" },
        { label: "Umlaufvermögen", data: current, backgroundColor: palette.moss, stack: "s" },
        { label: "Eigenkapital", data: equity, backgroundColor: palette.sand, stack: "s" },
        { label: "Fremdkapital", data: debt, backgroundColor: palette.copper, stack: "s" },
      ],
    },
    options: {
      plugins: { legend: { position: "bottom" } },
      scales: {
        x: { stacked: true, ticks: { autoSkip: false } },
        y: { stacked: true, title: { display: true, text: "Mio. €" } },
      },
    },
  });
}

function drawOverlapChart(filters: Filters): void {
  const rows = filterCompetitors(competitors, filters);
  makeChart("chart-overlap", {
    type: "bar",
    data: {
      labels: rows.map((row) => row.name),
      datasets: [
        {
          label: "Überlappung (1–3)",
          data: rows.map((row) => paneonFitScore(row.overlap)),
          backgroundColor: palette.forest,
        },
        {
          label: "Bedrohung (1–3)",
          data: rows.map((row) => paneonFitScore(row.threat)),
          backgroundColor: palette.copper,
        },
      ],
    },
    options: {
      indexAxis: "y",
      plugins: { legend: { position: "bottom" } },
      scales: { x: { min: 0, max: 3, ticks: { stepSize: 1 } } },
    },
  });
}
