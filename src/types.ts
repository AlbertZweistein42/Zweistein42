export type Country = "DE" | "AT" | "CH" | "DACH";
export type Segment = "mensch" | "tier" | "both";
export type Unit = "eur" | "usd" | "count" | "percent" | "packs";
export type Overlap = "hoch" | "mittel" | "gering";

export interface MarketMetric {
  id: string;
  country: Country;
  segment: Segment;
  label: string;
  value: number;
  unit: Unit;
  period: string;
  changePct?: number;
  headline: boolean;
  note: string;
  sourceId: string;
}

export interface Competitor {
  id: string;
  name: string;
  segment: Segment;
  countries: Country[];
  channel: string;
  positioning: string;
  overlap: Overlap;
  threat: Overlap;
  note: string;
}

export type Disclosure =
  | "veroeffentlicht"
  | "hinterlegt-kostenpflichtig"
  | "marke-keine-eigene-bilanz"
  | "keine-offenlegungspflicht";

export interface BalancePoint {
  year: number;
  totalAssetsEur?: number;
  fixedAssetsEur?: number;
  currentAssetsEur?: number;
  equityEur?: number;
  equityRatioPct?: number;
}

export interface Company {
  id: string;
  name: string;
  legalName: string;
  segment: Segment;
  countries: Country[];
  hq: string;
  foundedYear?: number;
  register: string;
  shareCapitalEur?: number;
  channel: string;
  employees?: string;
  disclosure: Disclosure;
  balance: BalancePoint[];
  financeNote: string;
  sourceId: string;
}

export interface Insight {
  id: string;
  title: string;
  body: string;
  segment: Segment;
  countries: Country[];
  kind: "chance" | "risiko" | "trend";
}

export interface SwotItem {
  id: string;
  quadrant: "staerken" | "schwaechen" | "chancen" | "risiken";
  text: string;
  segment: Segment;
}

export interface Source {
  id: string;
  title: string;
  publisher: string;
  year: string;
  url: string;
}

export interface Recommendation {
  id: string;
  priority: 1 | 2 | 3;
  title: string;
  body: string;
  segment: Segment;
}

export interface Filters {
  country: Country;
  segment: Segment;
  query: string;
}

export const COUNTRIES: readonly Country[] = ["DACH", "DE", "AT", "CH"];
export const SEGMENTS: readonly Segment[] = ["both", "mensch", "tier"];
export const VIEWS = [
  "ueberblick",
  "mensch",
  "tier",
  "wettbewerb",
  "bilanzen",
  "strategie",
  "quellen",
] as const;

export type ViewId = (typeof VIEWS)[number];
