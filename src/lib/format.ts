import type { Unit } from "../types";

const de = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const dePct = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2 });
const deInt = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 });

export function formatValue(value: number, unit: Unit): string {
  switch (unit) {
    case "eur":
      return formatMoney(value, "€");
    case "usd":
      return formatMoney(value, "$");
    case "percent":
      return `${dePct.format(value)} %`;
    case "packs":
    case "count":
      return formatCount(value);
    default: {
      const _exhaustive: never = unit;
      return _exhaustive;
    }
  }
}

export function formatMoney(value: number, symbol: string): string {
  const abs = Math.abs(value);
  if (abs >= 1e9) {
    return `${de.format(value / 1e9)} Mrd. ${symbol}`;
  }
  if (abs >= 1e6) {
    return `${de.format(value / 1e6)} Mio. ${symbol}`;
  }
  if (abs >= 1e3) {
    return `${deInt.format(value)} ${symbol}`;
  }
  return `${de.format(value)} ${symbol}`;
}

export function formatCount(value: number): string {
  if (Math.abs(value) >= 1e6) {
    return `${de.format(value / 1e6)} Mio.`;
  }
  if (Math.abs(value) >= 1e3) {
    return deInt.format(value);
  }
  return de.format(value);
}

export function formatChange(changePct: number | undefined): string {
  if (changePct === undefined) {
    return "";
  }
  const sign = changePct > 0 ? "+" : "";
  return `${sign}${dePct.format(changePct)} %`;
}

export function changeClass(changePct: number | undefined): string {
  if (changePct === undefined || changePct === 0) {
    return "change-flat";
  }
  return changePct > 0 ? "change-up" : "change-down";
}

export function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function includesQuery(haystack: string, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) {
    return true;
  }
  return haystack.toLowerCase().includes(q);
}

export function sourceLabel(sourceId: string): string {
  return sourceId;
}
