import { describe, expect, it } from "vitest";
import { companies } from "../src/data/companies";
import { sources } from "../src/data/sources";
import {
  balanceTimeline,
  companiesWithBalance,
  latestBalance,
  structureRows,
} from "../src/lib/companies";
import { filterCompanies } from "../src/lib/filters";

describe("company data integrity", () => {
  it("has the ten researched companies with unique ids", () => {
    expect(companies).toHaveLength(10);
    const ids = companies.map((company) => company.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("references only known sources", () => {
    const missing = companies
      .map((company) => company.sourceId)
      .filter((id) => !sources.some((source) => source.id === id));
    expect(missing).toEqual([]);
  });

  it("keeps balance years chronological and positive", () => {
    for (const company of companies) {
      const years = company.balance.map((point) => point.year);
      expect([...years].sort((a, b) => a - b)).toEqual(years);
      for (const point of company.balance) {
        if (point.totalAssetsEur !== undefined) {
          expect(point.totalAssetsEur).toBeGreaterThan(0);
        }
      }
    }
  });
});

describe("latestBalance", () => {
  it("returns the most recent point for PERRO (2024)", () => {
    const perro = companies.find((company) => company.id === "perro");
    expect(latestBalance(perro!)?.year).toBe(2024);
    expect(latestBalance(perro!)?.totalAssetsEur).toBe(2278008);
  });

  it("returns undefined when nothing is disclosed (Anifit)", () => {
    const anifit = companies.find((company) => company.id === "anifit");
    expect(latestBalance(anifit!)).toBeUndefined();
  });
});

describe("companiesWithBalance", () => {
  it("surfaces the filers with an open, figure-bearing account", () => {
    const ids = companiesWithBalance(companies).map((company) => company.id).sort();
    expect(ids).toEqual(["perro", "vet-concept", "vivaldi"]);
  });
});

describe("balanceTimeline", () => {
  it("unions the years and keeps them sorted", () => {
    const { years, series } = balanceTimeline(companies);
    expect(years).toEqual([2017, 2019, 2020, 2021, 2022, 2023, 2024]);
    expect(series.get("PERRO")?.get(2024)).toBe(2278008);
    expect(series.get("Vivaldi")?.get(2017)).toBe(1190000);
    expect(series.get("Vet-Concept")?.get(2019)).toBe(60600000);
  });
});

describe("structureRows", () => {
  it("splits assets and liabilities only for full disclosures", () => {
    const rows = structureRows(companies);
    // Vet-Concept has a total but no equity/asset breakdown, so it is excluded.
    expect(rows.map((row) => row.label)).toEqual(["Vivaldi 2017", "PERRO 2024"]);
    const perro = rows.find((row) => row.label === "PERRO 2024");
    expect(perro?.equity).toBe(1217267);
    expect(perro?.debt).toBe(2278008 - 1217267);
    expect(Math.round(perro?.equityRatioPct ?? 0)).toBe(53);
  });
});

describe("natura vitalis mapping", () => {
  it("is resolved to the Essen Vitalstoffe GmbH", () => {
    const company = companies.find((item) => item.id === "natura-vital");
    expect(company?.legalName).toBe("natura vitalis GmbH");
    expect(company?.register).toContain("14708");
  });
});

describe("filterCompanies", () => {
  it("finds a company by legal name via search", () => {
    const rows = filterCompanies(companies, { country: "DACH", segment: "both", query: "provital" });
    expect(rows.map((company) => company.id)).toEqual(["ryzoom"]);
  });

  it("keeps only Austrian pet firms for AT + tier", () => {
    const rows = filterCompanies(companies, { country: "AT", segment: "tier", query: "" });
    const ids = rows.map((company) => company.id);
    expect(ids).toContain("perro");
    expect(ids).toContain("vivaldi");
    expect(ids).not.toContain("xantara");
  });
});
