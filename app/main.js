// App entry: hash routing, search / filter / sort state, and rendering.
// List at #/ (or no hash), one detail page per deal at #/deal/<id>.
// Everything runs from local files; nothing is fetched at run time.

import { CATEGORIES, DEALS, STORES, discountPct, dollarsSaved } from './data.js';
import { renderDetail, renderList } from './views.js';

const app = document.getElementById('app');

const state = {
  q: '',
  cat: '',
  store: '',
  minPct: 0,
  sort: 'pct',
  categories: CATEGORIES,
  stores: STORES,
};

function visibleDeals() {
  const q = state.q.trim().toLowerCase();
  let list = DEALS.filter((d) => {
    if (state.cat && d.category !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (discountPct(d) < state.minPct) return false;
    if (q && !(d.name + ' ' + d.store + ' ' + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  if (state.sort === 'pct') list.sort((a, b) => discountPct(b) - discountPct(a));
  if (state.sort === 'saved') list.sort((a, b) => dollarsSaved(b) - dollarsSaved(a));
  if (state.sort === 'price') list.sort((a, b) => a.sale - b.sale);
  return list;
}

function render() {
  const hash = location.hash;
  const match = hash.match(/^#\/deal\/([\w-]+)$/);
  if (match) {
    const deal = DEALS.find((d) => d.id === match[1]);
    app.innerHTML = deal
      ? renderDetail(deal)
      : '<p class="empty">That deal is not in the list. <a href="#/">Back to all deals</a></p>';
    window.scrollTo(0, 0);
    return;
  }
  app.innerHTML = renderList(visibleDeals(), state);
  wireToolbar();
}

function wireToolbar() {
  const q = document.getElementById('q');
  const cat = document.getElementById('cat');
  const store = document.getElementById('store');
  const minpct = document.getElementById('minpct');
  const sort = document.getElementById('sort');
  if (!q) return;
  q.addEventListener('input', () => {
    state.q = q.value;
    refreshGridOnly();
  });
  cat.addEventListener('change', () => { state.cat = cat.value; render(); });
  store.addEventListener('change', () => { state.store = store.value; render(); });
  minpct.addEventListener('change', () => { state.minPct = Number(minpct.value); render(); });
  sort.addEventListener('change', () => { state.sort = sort.value; render(); });
  q.focus();
  q.setSelectionRange(q.value.length, q.value.length);
}

// Typing in search re-renders the grid without losing the caret.
function refreshGridOnly() {
  const list = visibleDeals();
  const grid = document.querySelector('.grid');
  const count = document.querySelector('.count');
  const empty = document.querySelector('.empty');
  if (grid) {
    import('./views.js').then(({ dealCard }) => {
      grid.innerHTML = list.map(dealCard).join('');
    });
  }
  if (count) {
    count.textContent = `${list.length} deal${list.length === 1 ? '' : 's'} found \u00b7 all prices checked 2026-11-28`;
  }
  if (empty && list.length > 0) empty.remove();
  if (!empty && list.length === 0) {
    const p = document.createElement('p');
    p.className = 'empty';
    p.textContent = 'No deals match. Try clearing a filter.';
    app.appendChild(p);
  }
}

window.addEventListener('hashchange', render);
render();
