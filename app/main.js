// Household Budget Planner — hash router + state. Everything is stored in
// this browser's localStorage; nothing is sent over the network, and the site
// works straight from the files in app/.
//
//   #/                home dashboard
//   #/calculator      budget calculator
//   #/planner         monthly planner (December 2026)
//   #/tracker         expense tracker (November 2026)
//   #/examples        three example household budgets
//   #/tips            saving tips + savings-goal calculator
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { CATEGORIES, EXAMPLE_FAMILY, EXAMPLE_HOUSEHOLDS, SEED_EXPENSES } from './data.js';
import { calculator, examples, home, missing, planner, tips, tracker } from './views.js';

const app = document.getElementById('app');
const KEY = 'hbf-state-v1';

function defaultState() {
  return {
    budget: { income: EXAMPLE_FAMILY.income, expenses: { ...EXAMPLE_FAMILY.expenses } },
    plan: { income: EXAMPLE_FAMILY.income, targets: { ...EXAMPLE_FAMILY.expenses } },
    expenses: SEED_EXPENSES.map((e) => ({ ...e })),
    pickedTips: ['meal-plan', 'cook-batch', 'subscriptions'],
    goal: { amount: 1000, monthly: 200 },
    filter: 'all',
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const s = JSON.parse(raw);
    if (!s.budget || !s.plan || !Array.isArray(s.expenses)) return defaultState();
    return { ...defaultState(), ...s, budget: { ...defaultState().budget, ...s.budget }, plan: { ...defaultState().plan, ...s.plan } };
  } catch {
    return defaultState();
  }
}

let state = loadState();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: keep working in memory */ }
}

function derived() {
  const spentByCat = {};
  state.expenses.forEach((e) => { spentByCat[e.cat] = (spentByCat[e.cat] || 0) + e.amount; });
  return {
    ...state,
    monthSpent: state.expenses.reduce((a, e) => a + e.amount, 0),
    expenseCount: state.expenses.length,
    spentByCat,
  };
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const d = derived();
  let html;
  if (hash === '#/' || hash === '') { document.title = 'Household Budget Planner — know where every dollar goes'; html = home(d); }
  else if (hash.startsWith('#/calculator')) { document.title = 'Budget calculator | Household Budget Planner'; html = calculator(d); }
  else if (hash.startsWith('#/planner')) { document.title = 'Monthly planner | Household Budget Planner'; html = planner(d); }
  else if (hash.startsWith('#/tracker')) { document.title = 'Expense tracker | Household Budget Planner'; html = tracker(d); }
  else if (hash.startsWith('#/examples')) { document.title = 'Example household budgets | Household Budget Planner'; html = examples(); }
  else if (hash.startsWith('#/tips')) { document.title = 'Money-saving tips | Household Budget Planner'; html = tips(d); }
  else { document.title = 'Page not found | Household Budget Planner'; html = missing(); }
  app.innerHTML = html;
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function rerender() { save(); render(); }

// --- events (delegated, so re-renders never lose the handlers) -------------
app.addEventListener('input', (ev) => {
  const t = ev.target;
  if (t.id === 'income-input') { state.budget.income = Math.max(0, Number(t.value) || 0); rerender(); }
  else if (t.dataset.cat) { state.budget.expenses[t.dataset.cat] = Math.max(0, Number(t.value) || 0); rerender(); }
  else if (t.id === 'plan-income') { state.plan.income = Math.max(0, Number(t.value) || 0); rerender(); }
  else if (t.dataset.planCat) { state.plan.targets[t.dataset.planCat] = Math.max(0, Number(t.value) || 0); rerender(); }
  else if (t.id === 'goal-amount') { state.goal.amount = Math.max(1, Number(t.value) || 1); rerender(); }
  else if (t.id === 'goal-monthly') { state.goal.monthly = Math.max(1, Number(t.value) || 1); rerender(); }
});

app.addEventListener('change', (ev) => {
  const t = ev.target;
  if (t.dataset.tip) {
    const id = t.dataset.tip;
    state.pickedTips = t.checked ? [...state.pickedTips, id] : state.pickedTips.filter((x) => x !== id);
    rerender();
  } else if (t.id === 'filter-cat') {
    state.filter = t.value;
    rerender();
  }
});

app.addEventListener('submit', (ev) => {
  if (ev.target.id !== 'expense-form') return;
  ev.preventDefault();
  const desc = document.getElementById('exp-desc').value.trim();
  const amount = Number(document.getElementById('exp-amount').value);
  const date = document.getElementById('exp-date').value || '2026-11-28';
  const cat = document.getElementById('exp-cat').value;
  const note = document.querySelector('[data-role="add-note"]');
  if (!desc || !(amount > 0)) { if (note) note.textContent = 'Enter a description and an amount over $0.'; return; }
  state.expenses.push({ date, desc, cat, amount: Math.round(amount * 100) / 100 });
  state.expenses.sort((a, b) => a.date.localeCompare(b.date));
  rerender();
  const note2 = document.querySelector('[data-role="add-note"]');
  if (note2) note2.textContent = `Added “${desc}” — ${'$' + amount.toFixed(2)}.`;
});

app.addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  if (action === 'load-example') {
    state.budget = { income: EXAMPLE_FAMILY.income, expenses: { ...EXAMPLE_FAMILY.expenses } };
    rerender();
  } else if (action === 'reset-budget') {
    state.budget = { income: 0, expenses: Object.fromEntries(CATEGORIES.map((c) => [c.id, 0])) };
    rerender();
  } else if (action === 'save-to-planner') {
    state.plan = { income: state.budget.income, targets: { ...state.budget.expenses } };
    save();
    const note = document.querySelector('[data-role="save-note"]');
    if (note) note.textContent = 'Saved — these numbers are now your December plan. Open the planner to see them.';
  } else if (action === 'save-plan') {
    save();
    const note = document.querySelector('[data-role="plan-note"]');
    if (note) note.textContent = 'Plan saved in this browser.';
  } else if (action === 'load-example-plan') {
    state.plan = { income: EXAMPLE_FAMILY.income, targets: { ...EXAMPLE_FAMILY.expenses } };
    rerender();
  } else if (action === 'delete-expense') {
    const i = Number(btn.dataset.index);
    if (Number.isInteger(i) && state.expenses[i]) { state.expenses.splice(i, 1); rerender(); }
  } else if (action === 'reset-expenses') {
    state.expenses = SEED_EXPENSES.map((e) => ({ ...e }));
    rerender();
  } else if (action === 'load-household') {
    const h = EXAMPLE_HOUSEHOLDS.find((x) => x.id === btn.dataset.household);
    if (h) {
      state.budget = { income: h.income, expenses: { ...h.expenses } };
      save();
      location.hash = '#/calculator';
    }
  }
});

window.addEventListener('hashchange', render);
render();
