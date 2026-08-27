import type {
  Company,
  Competitor,
  Country,
  Filters,
  Insight,
  MarketMetric,
  Recommendation,
  Segment,
  SwotItem,
} from "../types";
import { includesQuery } from "./format";

const DACH_MEMBERS: readonly Country[] = ["DE", "AT", "CH", "DACH"];

export function countryMatches(item: Country | readonly Country[], selected: Country): boolean {
  const countries = Array.isArray(item) ? item : [item];
  if (selected === "DACH") {
    return countries.some((country) => DACH_MEMBERS.includes(country));
  }
  return countries.includes(selected) || countries.includes("DACH");
}

export function segmentMatches(item: Segment, selected: Segment): boolean {
  if (selected === "both" || item === "both") {
    return true;
  }
  return item === selected;
}

export function filterMetrics(items: MarketMetric[], filters: Filters): MarketMetric[] {
  return items.filter(
    (item) =>
      countryMatches(item.country, filters.country) &&
      segmentMatches(item.segment, filters.segment) &&
      includesQuery(`${item.label} ${item.note} ${item.period}`, filters.query),
  );
}

export function filterCompetitors(items: Competitor[], filters: Filters): Competitor[] {
  return items.filter(
    (item) =>
      countryMatches(item.countries, filters.country) &&
      segmentMatches(item.segment, filters.segment) &&
      includesQuery(
        `${item.name} ${item.channel} ${item.positioning} ${item.note}`,
        filters.query,
      ),
  );
}

export function filterCompanies(items: Company[], filters: Filters): Company[] {
  return items.filter(
    (item) =>
      countryMatches(item.countries, filters.country) &&
      segmentMatches(item.segment, filters.segment) &&
      includesQuery(
        `${item.name} ${item.legalName} ${item.hq} ${item.channel} ${item.financeNote}`,
        filters.query,
      ),
  );
}

export function filterInsights(items: Insight[], filters: Filters): Insight[] {
  return items.filter(
    (item) =>
      countryMatches(item.countries, filters.country) &&
      segmentMatches(item.segment, filters.segment) &&
      includesQuery(`${item.title} ${item.body}`, filters.query),
  );
}

export function filterSwot(items: SwotItem[], filters: Filters): SwotItem[] {
  return items.filter(
    (item) =>
      segmentMatches(item.segment, filters.segment) &&
      includesQuery(item.text, filters.query),
  );
}

export function filterRecommendations(
  items: Recommendation[],
  filters: Filters,
): Recommendation[] {
  return items.filter(
    (item) =>
      segmentMatches(item.segment, filters.segment) &&
      includesQuery(`${item.title} ${item.body}`, filters.query),
  );
}

export function parseCountry(value: string): Country {
  if (value === "DE" || value === "AT" || value === "CH" || value === "DACH") {
    return value;
  }
  return "DACH";
}

export function parseSegment(value: string): Segment {
  if (value === "mensch" || value === "tier" || value === "both") {
    return value;
  }
  return "both";
}
