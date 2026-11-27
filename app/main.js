// Deal Lantern boot: hash routing between the board and one deal's page,
// and wiring the search and filter controls to the list renderer.

import { deals, CHECKED_AT } from "./deals.js";
import { CATEGORIES, STORES, readFilters, writeFilters, applyFilters, listHtml, statsHtml } from "./render.js";
import { dealById, detailHtml } from "./detail.js";
import { checkedLabel } from "./verdict.js";

const app = document.getElementById("app");

function option(value, current, label) {
  return `<option value="${value}"${value === current ? " selected" : ""}>${label ?? value}</option>`;
}

function controlsHtml(f) {
  return `<form id="controls" class="controls" onsubmit="return false">
    <label>Search <input id="q" type="search" placeholder="Try “dyson”, “TV” or “watch”…" value="${f.q.replaceAll('"', "&quot;")}"></label>
    <label>Category <select id="cat">${option("All", f.category, "All categories")}${CATEGORIES.map((c) => option(c, f.category)).join("")}</select></label>
    <label>Store <select id="store">${option("All", f.store, "All stores")}${STORES.map((s) => option(s, f.store)).join("")}</select></label>
    <label>Min. discount <select id="off">
      ${[0, 20, 30, 40, 50].map((n) => option(String(n), String(f.minOff), n === 0 ? "Any discount" : n + "% off or more")).join("")}
    </select></label>
    <label>Sort by <select id="sort">
      ${option("saving", f.sort, "Biggest saving")}${option("percent", f.sort, "Biggest % off")}${option("price", f.sort, "Lowest price")}${option("verdict", f.sort, "Best verdict first")}
    </select></label>
  </form>`;
}

function boardHtml() {
  const f = readFilters();
  const list = applyFilters(deals, f);
  return `${statsHtml()}
  ${controlsHtml(f)}
  ${listHtml(list, deals.length)}
  <section class="method">
    <h2>How these deals were checked</h2>
    <p>Every price on this board was read on <strong>${checkedLabel(CHECKED_AT)}</strong> from a deals roundup
    that names the store and its price — MacRumors, 9to5Toys, Popular Science, Yahoo Shopping, The Gadgeteer,
    AppleInsider, TechSpot, Gizmodo, Koupon, BeastCompare and Best Buy's own Black Friday release. Each deal card
    names its source, so you can check the price yourself. The discount is always computed from the two prices
    shown, and the verdict badge says honestly whether the cut is a new low, a strong price, a routine sale, or
    an inflated one. No deal here is a guess: if no source showed a price, it is not on the board.</p>
    <p>Black Friday is 27 November 2026 and Cyber Monday is 30 November. Prices move fast in sale week — tap
    “View at” to confirm the live price at the store before you buy.</p>
  </section>`;
}

function render() {
  const hash = location.hash || "#/";
  const match = hash.match(/^#\/deal\/([\w-]+)/);
  if (match) {
    const deal = dealById(match[1]);
    app.innerHTML = deal ? detailHtml(deal) : `<p class="empty">That deal is not on the board. <a href="#/">Back to all deals</a>.</p>`;
    document.title = deal ? `${deal.title} — Deal Lantern` : "Deal not found — Deal Lantern";
    window.scrollTo(0, 0);
    return;
  }
  app.innerHTML = boardHtml();
  document.title = "Deal Lantern — Real Black Friday deals, checked";
  const f = readFilters();
  const form = document.getElementById("controls");
  const update = () => {
    const next = {
      q: document.getElementById("q").value,
      category: document.getElementById("cat").value,
      store: document.getElementById("store").value,
      minOff: Number(document.getElementById("off").value),
      sort: document.getElementById("sort").value,
    };
    writeFilters(next);
    render();
    const q = document.getElementById("q");
    if (document.activeElement === q || next.q) q.focus();
  };
  form.addEventListener("input", (e) => {
    if (e.target.id === "q") {
      clearTimeout(form._t);
      form._t = setTimeout(update, 250);
    } else {
      update();
    }
  });
  form.addEventListener("change", update);
}

window.addEventListener("hashchange", render);
render();
