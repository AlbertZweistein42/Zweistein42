import { metrics } from "../data/markets";
import { sources } from "../data/sources";
import type { Filters, MarketMetric } from "../types";
import { filterMetrics } from "./filters";

export function headlineMetrics(filters: Filters): MarketMetric[] {
  return filterMetrics(metrics, filters).filter((item) => item.headline);
}

export function metricById(id: string): MarketMetric {
  const found = metrics.find((item) => item.id === id);
  if (!found) {
    throw new Error(`Unbekannte Kennzahl: ${id}`);
  }
  return found;
}

export function uniqueSourceIds(items: MarketMetric[]): string[] {
  return [...new Set(items.map((item) => item.sourceId))];
}

export function assertSourcesExist(items: MarketMetric[]): string[] {
  const missing = uniqueSourceIds(items).filter(
    (id) => !sources.some((source) => source.id === id),
  );
  return missing;
}

export function channelMix(): { label: string; value: number }[] {
  const extra = metricById("de-nem-zusaetzliche-kanaele").value;
  return [
    { label: "Klassischer Handel", value: 100 - extra },
    { label: "Online, Direkt, Plattformen", value: extra },
  ];
}

export function petMix(): { label: string; value: number }[] {
  return [
    { label: "Fertignahrung", value: metricById("de-heimtier-futter").value },
    { label: "Zubehör", value: metricById("de-heimtier-zubehoer").value },
    { label: "Online (übergreifend)", value: metricById("de-heimtier-online").value },
  ];
}

export function nemForecast(): { year: string; usdBn: number }[] {
  return [
    { year: "2025", usdBn: 4.72 },
    { year: "2026", usdBn: 5.01 },
    { year: "2031", usdBn: 7.11 },
  ];
}

export function paneonFitScore(overlap: "hoch" | "mittel" | "gering"): number {
  switch (overlap) {
    case "hoch":
      return 3;
    case "mittel":
      return 2;
    case "gering":
      return 1;
  }
}
