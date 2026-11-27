// The deal list: filtering, sorting and the cards shoppers see first.
// Every control on the page actually runs: the search box matches titles,
// stores and categories; the three selects narrow by category, store and
// minimum discount; the sort orders by biggest saving, biggest percent,
// lowest price or best verdict first. The result count always says how
// many deals match, and an empty match says so instead of showing a
// blank page.

import { deals } from "./deals.js";
import { discountPct, savedUsd, money, signalOf, checkedLabel } from "./verdict.js";

export const CATEGORIES = [...new Set(deals.map((d) => d.category))].sort();
export const STORES = [...new Set(deals.map((d) => d.store))].sort();

const SIGNAL_RANK = { "new-low": 0, strong: 1, routine: 2, inflated: 3 };

export function readFilters() {
  const params = new URLSearchParams(location.hash.slice(1).split("?")[1] ?? "");
  return {
    q: params.get("q") ?? "",
    category: params.get("cat") ?? "All",
    store: params.get("store") ?? "All",
    minOff: Number(params.get("off") ?? "0"),
    sort: params.get("sort") ?? "saving",
  };
}

export function writeFilters(f) {
  const params = new URLSearchParams();
  if (f.q) params.set("q", f.q);
  if (f.category !== "All") params.set("cat", f.category);
  if (f.store !== "All") params.set("store", f.store);
  if (f.minOff > 0) params.set("off", String(f.minOff));
  if (f.sort !== "saving") params.set("sort", f.sort);
  const query = params.toString();
  history.replaceState(null, "", "#/" + (query ? "?" + query : ""));
}

export function applyFilters(all, f) {
  const needle = f.q.trim().toLowerCase();
  let out = all.filter((d) => {
    if (f.category !== "All" && d.category !== f.category) return false;
    if (f.store !== "All" && d.store !== f.store) return false;
    if (discountPct(d) < f.minOff) return false;
    if (needle) {
      const hay = `${d.title} ${d.store} ${d.category}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    return true;
  });
  const by = {
    saving: (a, b) => savedUsd(b) - savedUsd(a),
    percent: (a, b) => discountPct(b) - discountPct(a),
    price: (a, b) => a.price - b.price,
    verdict: (a, b) => SIGNAL_RANK[a.signal] - SIGNAL_RANK[b.signal] || savedUsd(b) - savedUsd(a),
  };
  out = [...out].sort(by[f.sort] ?? by.saving);
  return out;
}

function cardHtml(d) {
  const sig = signalOf(d);
  const pct = discountPct(d);
  return `<article class="card">
    <div class="card-top">
      <span class="badge badge-${sig.tone}">${sig.label}</span>
      <span class="pct">−${pct}%</span>
    </div>
    <h3><a href="#/deal/${d.id}">${escapeHtml(d.title)}</a></h3>
    <p class="meta">${escapeHtml(d.store)} · ${escapeHtml(d.category)}</p>
    <p class="prices"><span class="now">${money(d.price)}</span>
      <span class="was">${money(d.was)}</span>
      <span class="save">save ${money(savedUsd(d))}</span></p>
    <p class="evidence">${escapeHtml(sig.short)} — ${escapeHtml(d.evidence)}</p>
    <p class="checked">Checked ${checkedLabel(d.checked)}</p>
    <p class="actions">
      <a class="btn" href="${escapeHtml(d.url)}" target="_blank" rel="noopener">View at ${escapeHtml(d.store)} ↗</a>
      <a class="btn ghost" href="#/deal/${d.id}">Details</a>
    </p>
  </article>`;
}

export function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function listHtml(list, total) {
  if (list.length === 0) {
    return `<p class="empty">No deals match those filters. Clear the search or lower the minimum discount — all ${total} deals are still on the board.</p>`;
  }
  return `<p class="count">Showing <strong>${list.length}</strong> of ${total} deals</p>
  <div class="grid">${list.map(cardHtml).join("")}</div>`;
}

export function statsHtml() {
  const best = [...deals].sort((a, b) => discountPct(b) - discountPct(a))[0];
  const totalSaved = deals.reduce((sum, d) => sum + savedUsd(d), 0);
  const newLows = deals.filter((d) => d.signal === "new-low").length;
  return `<section class="stats" aria-label="Board summary">
    <div><strong>${deals.length}</strong><span>deals checked</span></div>
    <div><strong>${newLows}</strong><span>new lows</span></div>
    <div><strong>−${discountPct(best)}%</strong><span>deepest cut<br>${escapeHtml(best.title)}</span></div>
    <div><strong>${money(totalSaved)}</strong><span>total savings<br>if you bought one of each</span></div>
  </section>`;
}
