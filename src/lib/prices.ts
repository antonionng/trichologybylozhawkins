export type DisplayedPrice = {
  price: number;
  currency: string;
  unitText?: string;
};

function roundMoney(amount: number) {
  return Math.round(amount * 100) / 100;
}

/** Read a price already shown on the site. Does not invent an amount. */
export function parseDisplayedPrice(
  value: string | number | null | undefined,
  currency = "GBP",
): DisplayedPrice | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return { price: roundMoney(value), currency };
  }

  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^free$/i.test(trimmed)) {
    return { price: 0, currency };
  }

  const match = trimmed.replace(/,/g, "").match(/£\s*(\d+(?:\.\d+)?)/i);
  if (!match) return null;

  return {
    price: roundMoney(Number(match[1])),
    currency,
    unitText: /per participant/i.test(trimmed) ? "participant" : undefined,
  };
}

export function formatGbp(amount: number) {
  const rounded = roundMoney(amount);
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
  return `£${text}`;
}
