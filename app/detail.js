// One deal, on its own page: the full verdict, the price maths, where else
// the same product is sold, and the source that reported the price.

import { deals } from "./deals.js";
import { discountPct, savedUsd, money, signalOf, checkedLabel } from "./verdict.js";
import { escapeHtml } from "./render.js";

export function dealById(id) {
  return deals.find((d) => d.id === id);
}

export function detailHtml(d) {
  const sig = signalOf(d);
  const pct = discountPct(d);
  const sameStore = deals.filter((x) => x.store === d.store && x.id !== d.id).slice(0, 4);
  const cross = (d.alsoAt ?? [])
    .map((a) => `<li>${escapeHtml(a.store)} — <strong>${money(a.price)}</strong>${a.price > d.price ? ` (${money(a.price - d.price)} more)` : a.price < d.price ? ` (${money(d.price - a.price)} less)` : " (same price)"}</li>`)
    .join("");
  return `<article class="detail">
    <p class="crumb"><a href="#/">← All deals</a></p>
    <span class="badge badge-${sig.tone} big">${sig.label}</span>
    <h2>${escapeHtml(d.title)}</h2>
    <p class="meta">${escapeHtml(d.store)} · ${escapeHtml(d.category)}</p>
    <p class="prices big-prices"><span class="now">${money(d.price)}</span>
      <span class="was">${money(d.was)}</span>
      <span class="save">save ${money(savedUsd(d))} (${pct}% off)</span></p>
    <h3>Is it really a deal?</h3>
    <p><strong>${sig.label} — ${escapeHtml(sig.short)}.</strong> ${escapeHtml(d.evidence)}</p>
    <h3>Price check</h3>
    <p>Checked <strong>${checkedLabel(d.checked)}</strong>. Read at ${escapeHtml(d.source)}.
    Prices can move during Black Friday week — the store page is the final word before you buy.</p>
    ${cross ? `<h3>Same product elsewhere</h3><ul class="cross">${cross}</ul>` : ""}
    <p class="actions"><a class="btn" href="${escapeHtml(d.url)}" target="_blank" rel="noopener">View at ${escapeHtml(d.store)} ↗</a></p>
    ${sameStore.length ? `<h3>More from ${escapeHtml(d.store)}</h3>
    <ul class="more">${sameStore.map((x) => `<li><a href="#/deal/${x.id}">${escapeHtml(x.title)}</a> — ${money(x.price)} <span class="was">${money(x.was)}</span></li>`).join("")}</ul>` : ""}
  </article>`;
}
