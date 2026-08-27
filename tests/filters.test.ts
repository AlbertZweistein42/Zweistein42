import { describe, expect, it } from "vitest";
import { competitors } from "../src/data/competitors";
import { insights } from "../src/data/insights";
import { metrics } from "../src/data/markets";
import {
  countryMatches,
  filterCompetitors,
  filterInsights,
  filterMetrics,
  parseCountry,
  parseSegment,
  segmentMatches,
} from "../src/lib/filters";

describe("countryMatches", () => {
  it("treats DACH as a union of DE, AT, CH and pan-DACH items", () => {
    expect(countryMatches("DE", "DACH")).toBe(true);
    expect(countryMatches("AT", "DACH")).toBe(true);
    expect(countryMatches("DACH", "DE")).toBe(true);
    expect(countryMatches("AT", "DE")).toBe(false);
  });

  it("matches any listed country", () => {
    expect(countryMatches(["DE", "CH"], "CH")).toBe(true);
    expect(countryMatches(["DE", "CH"], "AT")).toBe(false);
  });
});

describe("segmentMatches", () => {
  it("lets both-sided items through every filter", () => {
    expect(segmentMatches("both", "mensch")).toBe(true);
    expect(segmentMatches("tier", "both")).toBe(true);
    expect(segmentMatches("tier", "mensch")).toBe(false);
  });
});

describe("filterMetrics", () => {
  it("keeps Austrian human metrics when AT + mensch is selected", () => {
    const rows = filterMetrics(metrics, { country: "AT", segment: "mensch", query: "" });
    expect(rows.some((row) => row.id === "at-longevity")).toBe(true);
    expect(rows.some((row) => row.id === "de-heimtier-futter")).toBe(false);
  });

  it("finds Direktvertrieb via search", () => {
    const rows = filterMetrics(metrics, {
      country: "DACH",
      segment: "both",
      query: "Direktvertrieb",
    });
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((row) => /direkt/i.test(`${row.label} ${row.note}`))).toBe(true);
  });
});

describe("filterCompetitors", () => {
  it("surfaces ANiFiT as a high-overlap pet competitor", () => {
    const rows = filterCompetitors(competitors, {
      country: "AT",
      segment: "tier",
      query: "anifit",
    });
    expect(rows).toHaveLength(1);
    expect(rows[0]?.overlap).toBe("hoch");
  });
});

describe("filterInsights", () => {
  it("does not drop DACH-wide insights on a country filter", () => {
    const rows = filterInsights(insights, { country: "CH", segment: "both", query: "" });
    expect(rows.some((row) => row.id === "trend-volldeklaration")).toBe(true);
  });
});

describe("parsers", () => {
  it("falls back to safe defaults", () => {
    expect(parseCountry("XX")).toBe("DACH");
    expect(parseSegment("nahrung")).toBe("both");
    expect(parseCountry("CH")).toBe("CH");
  });
});
