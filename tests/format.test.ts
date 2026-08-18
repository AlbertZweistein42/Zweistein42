import { describe, expect, it } from "vitest";
import { changeClass, escapeHtml, formatChange, formatValue, includesQuery } from "../src/lib/format";

describe("formatValue", () => {
  it("formats billions of euros with German grouping", () => {
    expect(formatValue(4.3e9, "eur")).toBe("4,3 Mrd. €");
  });

  it("formats millions of dollars", () => {
    expect(formatValue(209.18e6, "usd")).toBe("209,2 Mio. $");
  });

  it("formats percents", () => {
    expect(formatValue(7.25, "percent")).toBe("7,25 %");
  });

  it("formats pack counts", () => {
    expect(formatValue(415e6, "packs")).toBe("415 Mio.");
  });
});

describe("formatChange", () => {
  it("adds a plus for growth", () => {
    expect(formatChange(3.7)).toBe("+3,7 %");
  });

  it("keeps the minus for decline", () => {
    expect(formatChange(-4.6)).toBe("-4,6 %");
  });

  it("returns empty when missing", () => {
    expect(formatChange(undefined)).toBe("");
  });
});

describe("changeClass", () => {
  it("marks up, down and flat", () => {
    expect(changeClass(1)).toBe("change-up");
    expect(changeClass(-1)).toBe("change-down");
    expect(changeClass(0)).toBe("change-flat");
    expect(changeClass(undefined)).toBe("change-flat");
  });
});

describe("escapeHtml", () => {
  it("neutralizes markup", () => {
    expect(escapeHtml(`<img src="x" onerror='alert(1)'>`)).toBe(
      "&lt;img src=&quot;x&quot; onerror=&#39;alert(1)&#39;&gt;",
    );
  });
});

describe("includesQuery", () => {
  it("is case-insensitive and ignores blank queries", () => {
    expect(includesQuery("Direktvertrieb ANiFiT", "")).toBe(true);
    expect(includesQuery("Direktvertrieb ANiFiT", "anifit")).toBe(true);
    expect(includesQuery("Direktvertrieb ANiFiT", "Amazon")).toBe(false);
  });
});
