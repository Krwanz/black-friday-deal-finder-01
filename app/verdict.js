// Verdicts: the "is it really a deal?" signal, and the money maths.
// A discount is always computed from the two prices, never typed in, so
// the percent on a card can never disagree with the prices beside it.

export const SIGNALS = {
  "new-low": {
    label: "New low",
    short: "Lowest price tracked",
    tone: "best",
  },
  strong: {
    label: "Strong price",
    short: "Deep cut on a real price",
    tone: "good",
  },
  routine: {
    label: "Routine sale",
    short: "Small or ordinary cut",
    tone: "ok",
  },
  inflated: {
    label: "Inflated sale",
    short: "“Was” price looks padded",
    tone: "warn",
  },
};

export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savedUsd(deal) {
  return Math.max(0, deal.was - deal.price);
}

export function money(n) {
  return "$" + n.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

export function signalOf(deal) {
  return SIGNALS[deal.signal] ?? SIGNALS.routine;
}

// "27 Nov 2026, 06:45 UTC" from an ISO timestamp.
export function checkedLabel(iso) {
  const d = new Date(iso);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const pad = (x) => String(x).padStart(2, "0");
  return `${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
}
