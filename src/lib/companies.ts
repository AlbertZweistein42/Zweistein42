import type { BalancePoint, Company, Disclosure } from "../types";

export function latestBalance(company: Company): BalancePoint | undefined {
  if (company.balance.length === 0) {
    return undefined;
  }
  return company.balance.reduce((latest, point) => (point.year > latest.year ? point : latest));
}

export function companiesWithBalance(items: Company[]): Company[] {
  return items.filter((company) => company.balance.length > 0);
}

export interface TimelinePoint {
  year: number;
  values: Map<string, number>;
}

// Baut eine nach Jahren sortierte Zeitreihe der Bilanzsummen auf.
// Fehlende Jahre einer Firma bleiben in der Map ausgespart (Lücke im Chart).
export function balanceTimeline(items: Company[]): { years: number[]; series: Map<string, Map<number, number>> } {
  const years = new Set<number>();
  const series = new Map<string, Map<number, number>>();
  for (const company of companiesWithBalance(items)) {
    const byYear = new Map<number, number>();
    for (const point of company.balance) {
      if (point.totalAssetsEur !== undefined) {
        years.add(point.year);
        byYear.set(point.year, point.totalAssetsEur);
      }
    }
    if (byYear.size > 0) {
      series.set(company.name, byYear);
    }
  }
  return { years: [...years].sort((a, b) => a - b), series };
}

export interface StructureRow {
  label: string;
  fixedAssets: number;
  currentAssets: number;
  equity: number;
  debt: number;
  equityRatioPct: number;
}

// Bilanzstruktur (Aktiv- und Passivseite) für Firmen mit offengelegtem,
// vollständigem Jahresabschluss. Fremdkapital = Bilanzsumme − Eigenkapital.
export function structureRows(items: Company[]): StructureRow[] {
  const rows: StructureRow[] = [];
  for (const company of companiesWithBalance(items)) {
    const latest = latestBalance(company);
    if (
      latest?.totalAssetsEur !== undefined &&
      latest.equityEur !== undefined &&
      latest.fixedAssetsEur !== undefined
    ) {
      rows.push({
        label: `${company.name} ${latest.year}`,
        fixedAssets: latest.fixedAssetsEur,
        currentAssets: latest.totalAssetsEur - latest.fixedAssetsEur,
        equity: latest.equityEur,
        debt: latest.totalAssetsEur - latest.equityEur,
        equityRatioPct: latest.equityRatioPct ?? (latest.equityEur / latest.totalAssetsEur) * 100,
      });
    }
  }
  return rows;
}

export function disclosureLabel(disclosure: Disclosure): string {
  switch (disclosure) {
    case "veroeffentlicht":
      return "Bilanz öffentlich";
    case "hinterlegt-kostenpflichtig":
      return "hinterlegt (kostenpflichtig)";
    case "marke-keine-eigene-bilanz":
      return "Marke ohne eigene Bilanz";
    case "keine-offenlegungspflicht":
      return "keine Offenlegungspflicht";
  }
}
