import { describe, expect, it } from "vitest";
import { competitors } from "../src/data/competitors";
import { insights, recommendations, swot } from "../src/data/insights";
import { metrics } from "../src/data/markets";
import { sources } from "../src/data/sources";
import { assertSourcesExist, channelMix, headlineMetrics, metricById, paneonFitScore } from "../src/lib/kpis";

describe("data integrity", () => {
  it("references only known sources", () => {
    expect(assertSourcesExist(metrics)).toEqual([]);
  });

  it("has unique ids in each collection", () => {
    const unique = (ids: string[]) => new Set(ids).size === ids.length;
    expect(unique(metrics.map((item) => item.id))).toBe(true);
    expect(unique(competitors.map((item) => item.id))).toBe(true);
    expect(unique(insights.map((item) => item.id))).toBe(true);
    expect(unique(swot.map((item) => item.id))).toBe(true);
    expect(unique(recommendations.map((item) => item.id))).toBe(true);
    expect(unique(sources.map((item) => item.id))).toBe(true);
  });

  it("covers all four SWOT quadrants", () => {
    const quadrants = new Set(swot.map((item) => item.quadrant));
    expect(quadrants).toEqual(new Set(["staerken", "schwaechen", "chancen", "risiken"]));
  });
});

describe("headlineMetrics", () => {
  it("only returns flagged KPIs that survive the filter", () => {
    const deHuman = headlineMetrics({ country: "DE", segment: "mensch", query: "" });
    expect(deHuman.every((item) => item.headline)).toBe(true);
    expect(deHuman.some((item) => item.id === "de-nem-umsatz")).toBe(true);
    expect(deHuman.some((item) => item.segment === "tier")).toBe(false);
  });
});

describe("channelMix", () => {
  it("splits classic vs additional channels to 100 percent", () => {
    const mix = channelMix();
    const extra = metricById("de-nem-zusaetzliche-kanaele").value;
    expect(mix[0]?.value).toBe(64);
    expect(mix[1]?.value).toBe(extra);
    expect(mix.reduce((sum, item) => sum + item.value, 0)).toBe(100);
  });
});

describe("paneonFitScore", () => {
  it("maps overlap labels to a 1-3 scale", () => {
    expect(paneonFitScore("gering")).toBe(1);
    expect(paneonFitScore("mittel")).toBe(2);
    expect(paneonFitScore("hoch")).toBe(3);
  });
});

describe("metricById", () => {
  it("throws on unknown ids", () => {
    expect(() => metricById("gibt-es-nicht")).toThrow(/Unbekannte Kennzahl/);
  });
});
