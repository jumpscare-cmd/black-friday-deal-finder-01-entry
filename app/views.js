// Views: turns deal data into HTML for the list page and the detail page.
// No network calls, no templates from outside: every string here is built
// from data.js and plain DOM-safe escaping.

import { CHECKED_DATE, discountPct, dollarsSaved } from './data.js';

export const SIGNAL_LABELS = {
  'new-low': 'New low',
  strong: 'Strong price',
  routine: 'Routine sale',
};

export function money(n) {
  return '$' + n.toFixed(2).replace(/\.00$/, '');
}

export function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function signalChip(deal) {
  return `<span class="signal signal-${deal.signal}">${SIGNAL_LABELS[deal.signal]}</span>`;
}

export function dealCard(deal) {
  const pct = discountPct(deal);
  return `<article class="card">
    <div class="card-top"><span class="pct">-${pct}%</span>${signalChip(deal)}</div>
    <h3><a href="#/deal/${deal.id}">${escapeHtml(deal.name)}</a></h3>
    <p class="store">${escapeHtml(deal.store)} &middot; ${escapeHtml(deal.category)}</p>
    <p class="prices"><span class="sale">${money(deal.sale)}</span>
      <span class="usual"><s>${money(deal.usual)}</s></span>
      <span class="saved">save ${money(dollarsSaved(deal))}</span></p>
    <p class="note">${escapeHtml(deal.note)}</p>
    <p class="meta">Checked ${CHECKED_DATE} &middot; ${escapeHtml(deal.source)}</p>
    <p class="actions"><a class="btn" href="${escapeHtml(deal.link)}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} &nearr;</a>
      <a class="btn ghost" href="#/deal/${deal.id}">Details</a></p>
  </article>`;
}

export function renderList(deals, state) {
  const count = deals.length;
  // The "best cut" callout must never crown a deal whose own note says its
  // percentage is inflated: pick the deepest cut among genuine deals.
  const genuine = deals.filter((d) => d.signal !== 'routine');
  const best = [...(genuine.length ? genuine : deals)].sort((a, b) => discountPct(b) - discountPct(a))[0];
  const bestLine = best
    ? `<p class="best-line">Best cut right now: <a href="#/deal/${best.id}">${escapeHtml(best.name)}</a> at ${escapeHtml(best.store)} \u2014 ${money(best.sale)} (was ${money(best.usual)}, -${discountPct(best)}%).</p>`
    : '';
  return `<section class="toolbar" aria-label="Search and filters">
    <input id="q" type="search" placeholder="Search deals, products, stores\u2026" value="${escapeHtml(state.q)}" aria-label="Search deals">
    <select id="cat" aria-label="Filter by category">
      <option value="">All categories</option>
      ${state.categories.map((c) => `<option value="${escapeHtml(c)}"${state.cat === c ? ' selected' : ''}>${escapeHtml(c)}</option>`).join('')}
    </select>
    <select id="store" aria-label="Filter by store">
      <option value="">All stores</option>
      ${state.stores.map((s) => `<option value="${escapeHtml(s)}"${state.store === s ? ' selected' : ''}>${escapeHtml(s)}</option>`).join('')}
    </select>
    <select id="minpct" aria-label="Minimum discount">
      <option value="0"${state.minPct === 0 ? ' selected' : ''}>Any discount</option>
      <option value="25"${state.minPct === 25 ? ' selected' : ''}>25% off or more</option>
      <option value="40"${state.minPct === 40 ? ' selected' : ''}>40% off or more</option>
      <option value="50"${state.minPct === 50 ? ' selected' : ''}>50% off or more</option>
    </select>
    <select id="sort" aria-label="Sort deals">
      <option value="pct"${state.sort === 'pct' ? ' selected' : ''}>Biggest discount</option>
      <option value="saved"${state.sort === 'saved' ? ' selected' : ''}>Biggest saving</option>
      <option value="price"${state.sort === 'price' ? ' selected' : ''}>Lowest price</option>
    </select>
  </section>
  ${bestLine}
  <p class="count" role="status">${count} deal${count === 1 ? '' : 's'} found &middot; all prices checked ${CHECKED_DATE}</p>
  <div class="grid">${deals.map(dealCard).join('')}</div>
  ${count === 0 ? '<p class="empty">No deals match. Try clearing a filter.</p>' : ''}`;
}

export function renderDetail(deal) {
  const pct = discountPct(deal);
  return `<article class="detail">
    <p><a href="#/">&larr; All deals</a></p>
    <div class="card-top"><span class="pct big">-${pct}%</span>${signalChip(deal)}</div>
    <h2>${escapeHtml(deal.name)}</h2>
    <p class="store">${escapeHtml(deal.store)} &middot; ${escapeHtml(deal.category)}</p>
    <p class="prices big"><span class="sale">${money(deal.sale)}</span>
      <span class="usual"><s>${money(deal.usual)}</s></span>
      <span class="saved">you save ${money(dollarsSaved(deal))}</span></p>
    <h3>Is it really a deal?</h3>
    <p><strong>${SIGNAL_LABELS[deal.signal]}.</strong> ${escapeHtml(deal.note)}</p>
    <h3>Where this price was checked</h3>
    <p>Checked ${CHECKED_DATE}. Source: ${escapeHtml(deal.source)}. The discount above is
    computed from the two prices shown, so it always adds up.</p>
    <p class="actions"><a class="btn" href="${escapeHtml(deal.link)}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} &nearr;</a></p>
  </article>`;
}
