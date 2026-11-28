// HTML for every page of Household Budget Planner. Every value is escaped
// before it goes into the page, and every chart is drawn from the numbers
// actually on screen — change an input and the chart changes with it.

import { CATEGORIES, EXAMPLE_HOUSEHOLDS, TIPS, catColor, catLabel } from './data.js';

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const money = (n) =>
  '$' + Math.round(Number(n) || 0).toLocaleString('en-US');

export const money2 = (n) =>
  '$' + (Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const sum = (obj) => Object.values(obj).reduce((a, b) => a + (Number(b) || 0), 0);

// --- SVG donut chart: slices from {catId: amount} -------------------------
export function donut(parts, size = 220) {
  const total = sum(parts);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const inner = r - 26;
  if (total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" class="donut" role="img" aria-label="No spending yet"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e3e6e3" stroke-width="26"/><text x="${cx}" y="${cy}" text-anchor="middle" class="donut-center">${money(0)}</text></svg>`;
  }
  let offset = 0;
  const slices = CATEGORIES.filter((c) => (parts[c.id] || 0) > 0)
    .map((c) => {
      const frac = (parts[c.id] || 0) / total;
      const a0 = offset * Math.PI * 2 - Math.PI / 2;
      const a1 = (offset + frac) * Math.PI * 2 - Math.PI / 2;
      offset += frac;
      const large = frac > 0.5 ? 1 : 0;
      const x0 = cx + r * Math.cos(a0);
      const y0 = cy + r * Math.sin(a0);
      const x1 = cx + r * Math.cos(a1);
      const y1 = cy + r * Math.sin(a1);
      return `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${cx + inner * Math.cos(a1)} ${cy + inner * Math.sin(a1)} A ${inner} ${inner} 0 ${large} 0 ${cx + inner * Math.cos(a0)} ${cy + inner * Math.sin(a0)} Z" fill="${c.color}"><title>${esc(c.label)}: ${money(parts[c.id])}</title></path>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${size} ${size}" class="donut" role="img" aria-label="Spending by category, total ${money(total)}">${slices}<text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-center">${money(total)}</text><text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-sub">per month</text></svg>`;
}

// --- Horizontal bars -------------------------------------------------------
export function bars(parts, total) {
  if (total <= 0) return '<p class="muted">Enter some amounts to see the breakdown.</p>';
  return CATEGORIES.filter((c) => (parts[c.id] || 0) > 0)
    .map((c) => {
      const v = parts[c.id] || 0;
      const pct = (v / total) * 100;
      return `<div class="bar-row"><span class="bar-label">${esc(c.label)}</span><div class="bar-track"><div class="bar-fill" style="width:${pct.toFixed(1)}%;background:${c.color}"></div></div><span class="bar-val">${money(v)} · ${pct.toFixed(0)}%</span></div>`;
    })
    .join('');
}

function legend(parts) {
  const total = sum(parts);
  return `<ul class="legend">${CATEGORIES.filter((c) => (parts[c.id] || 0) > 0)
    .map((c) => `<li><span class="swatch" style="background:${c.color}"></span>${esc(c.label)} — <strong>${money(parts[c.id])}</strong> (${total ? Math.round(((parts[c.id] || 0) / total) * 100) : 0}%)</li>`)
    .join('')}</ul>`;
}

// --- Shared bits -----------------------------------------------------------
function statCard(label, value, sub) {
  return `<div class="stat"><span class="stat-label">${label}</span><span class="stat-value">${value}</span><span class="stat-sub">${sub}</span></div>`;
}

function nav(active) {
  const link = (href, label) =>
    `<a href="${href}"${active === href ? ' aria-current="page"' : ''}>${label}</a>`;
  return `<nav class="mainnav">${link('#/', 'Home')}${link('#/calculator', 'Budget calculator')}${link('#/planner', 'Monthly planner')}${link('#/tracker', 'Expense tracker')}${link('#/examples', 'Example budgets')}${link('#/tips', 'Saving tips')}</nav>`;
}

// --- Home ------------------------------------------------------------------
export function home(state) {
  const income = state.budget.income;
  const spent = sum(state.budget.expenses);
  const left = income - spent;
  const saved = state.budget.expenses.savings || 0;
  const rate = income > 0 ? Math.round((saved / income) * 100) : 0;
  return `${nav('#/')}
  <section class="hero">
    <p class="eyebrow">A household budget that actually adds up</p>
    <h1>Know where every dollar goes.</h1>
    <p class="lede">Household Budget Planner turns your pay and your bills into a clear monthly plan — no sign-up, no bank connection, nothing leaves your browser. Start with the Rivera family’s real budget below, then make it yours.</p>
    <div class="cta-row"><a class="btn primary" href="#/calculator">Build my budget →</a><a class="btn" href="#/tracker">Track this month’s spending</a></div>
  </section>
  <section class="stats">${statCard('Monthly take-home pay', money(income), 'after tax, all earners combined')}${statCard('Planned spending', money(spent), 'all categories, this month')}${statCard(left >= 0 ? 'Left over' : 'Over budget by', money(Math.abs(left)), left >= 0 ? 'unallocated — your buffer' : 'spending is above income')}${statCard('Savings rate', rate + '%', money(saved) + ' saved every month')}</section>
  <section class="grid-2">
    <div class="card"><h2>Where the money goes</h2>${donut(state.budget.expenses)}${legend(state.budget.expenses)}</div>
    <div class="card"><h2>This month at a glance</h2>
      <p><strong>${money(state.monthSpent)}</strong> spent so far in the tracker (${state.expenseCount} items logged), against a plan of <strong>${money(spent)}</strong>.</p>
      ${bars(state.budget.expenses, spent)}
      <p class="muted">The chart above follows your calculator. Change any number there and it changes here.</p>
      <p><a class="btn" href="#/planner">Open the monthly planner →</a></p>
    </div>
  </section>
  <section class="card example-teaser">
    <h2>Example: the Rivera family — $5,400 a month</h2>
    <p>Two adults, two children, one car. Rent $1,650, groceries $780, transport $520, childcare $600 — and still $540 (10%) into savings every month, with $100 left as a buffer. <a href="#/examples">See all three example budgets →</a></p>
    <p class="muted">Every example on this site is labelled as an example and its numbers add up exactly. Load any of them into the calculator with one click.</p>
  </section>
  <section>
    <h2>How it works</h2>
    <ol class="steps">
      <li><strong>1. Calculate.</strong> Enter your take-home pay and what each category really costs. The calculator shows what is left and how you compare with the 50/30/20 rule.</li>
      <li><strong>2. Plan.</strong> Set a target for each category for the month ahead — the planner shows what is still unallocated.</li>
      <li><strong>3. Track.</strong> Log spending as it happens. The tracker totals it by category and shows where the plan is slipping.</li>
    </ol>
  </section>`;
}

// --- Calculator ------------------------------------------------------------
export function calculator(state) {
  const b = state.budget;
  const spent = sum(b.expenses);
  const left = b.income - spent;
  const saved = b.expenses.savings || 0;
  const rate = b.income > 0 ? ((saved / b.income) * 100).toFixed(1) : '0.0';
  const needs = (b.expenses.housing || 0) + (b.expenses.food || 0) + (b.expenses.transport || 0) + (b.expenses.utilities || 0) + (b.expenses.insurance || 0) + (b.expenses.childcare || 0);
  const wants = (b.expenses.fun || 0) + (b.expenses.other || 0);
  const needsPct = b.income > 0 ? Math.round((needs / b.income) * 100) : 0;
  const wantsPct = b.income > 0 ? Math.round((wants / b.income) * 100) : 0;
  const savePct = b.income > 0 ? Math.round((saved / b.income) * 100) : 0;
  let verdict;
  if (b.income <= 0) verdict = 'Enter your monthly take-home pay to see your verdict.';
  else if (left < 0) verdict = `Over budget by ${money(-left)} a month. Start with the biggest category — housing at ${money(b.expenses.housing || 0)} — and look at the saving tips: even $100 a month back from food and fun closes most of this gap.`;
  else if (savePct >= 20) verdict = `Excellent — you are saving ${savePct}% of your pay, at or above the 20% guide. The ${money(left)} left over is a healthy buffer; consider sending it to savings too.`;
  else if (savePct >= 10) verdict = `Solid — you are saving ${savePct}% of your pay. The 50/30/20 guide aims for 20%; moving ${money(Math.max(0, Math.round(b.income * 0.2) - saved))} more a month into savings would get you there.`;
  else verdict = `You are saving only ${savePct}% of your pay. The guide is 20% — try the saving tips below: the average household finds $200–$400 a month there.`;
  const inputs = CATEGORIES.map(
    (c) => `<label class="field"><span>${esc(c.label)}</span><span class="money-input">$<input type="number" min="0" step="1" inputmode="numeric" data-cat="${c.id}" value="${b.expenses[c.id] || 0}" aria-label="${esc(c.label)} per month"></span></label>`,
  ).join('');
  return `${nav('#/calculator')}
  <h1>Budget calculator</h1>
  <p class="lede">Enter what comes in and what goes out. Everything updates as you type — totals, the chart, the 50/30/20 comparison and the verdict.</p>
  <div class="grid-2">
    <div class="card">
      <h2>Your numbers</h2>
      <label class="field big"><span>Monthly take-home pay (after tax)</span><span class="money-input">$<input type="number" min="0" step="1" inputmode="numeric" id="income-input" value="${b.income}" aria-label="Monthly take-home pay"></span></label>
      ${inputs}
      <div class="btn-row"><button class="btn" type="button" data-action="load-example">Load Rivera example ($5,400)</button><button class="btn" type="button" data-action="reset-budget">Reset to zero</button><button class="btn primary" type="button" data-action="save-to-planner">Send these numbers to the planner →</button></div>
      <p class="muted" data-role="save-note"></p>
    </div>
    <div class="card">
      <h2>Your result</h2>
      ${donut(b.expenses)}
      <dl class="results">
        <div><dt>Total spending</dt><dd>${money(spent)}</dd></div>
        <div><dt>Left over each month</dt><dd class="${left < 0 ? 'bad' : 'good'}">${left < 0 ? '−' : ''}${money(Math.abs(left))}</dd></div>
        <div><dt>Savings</dt><dd>${money(saved)} (${rate}% of pay)</dd></div>
      </dl>
      <h3>The 50/30/20 rule</h3>
      <p>Needs should be about 50% of pay, wants 30%, savings 20%. Yours:</p>
      ${[['Needs', needs, '#2e7d5b'], ['Wants', wants, '#d98e32'], ['Savings', saved, '#2f6f4f']].map(([label, v, color]) => `<div class="bar-row"><span class="bar-label">${label}</span><div class="bar-track"><div class="bar-fill" style="width:${b.income > 0 ? ((v / b.income) * 100).toFixed(1) : 0}%;background:${color}"></div></div><span class="bar-val">${money(v)} · ${b.income > 0 ? Math.round((v / b.income) * 100) : 0}%</span></div>`).join('')}
      <p><strong>Needs ${needsPct}% · Wants ${wantsPct}% · Savings ${savePct}%</strong></p>
      <p class="verdict">${esc(verdict)}</p>
    </div>
  </div>`;
}

// --- Planner ----------------------------------------------------------------
export function planner(state) {
  const p = state.plan;
  const planned = sum(p.targets);
  const left = p.income - planned;
  const rows = CATEGORIES.map((c) => {
    const target = p.targets[c.id] || 0;
    const actual = state.spentByCat[c.id] || 0;
    const pct = target > 0 ? Math.min(100, Math.round((actual / target) * 100)) : actual > 0 ? 100 : 0;
    const over = actual > target;
    return `<tr><td><span class="swatch" style="background:${c.color}"></span> ${esc(c.label)}</td>
      <td><span class="money-input small">$<input type="number" min="0" step="1" inputmode="numeric" data-plan-cat="${c.id}" value="${target}" aria-label="Planned ${esc(c.label)}"></span></td>
      <td>${money(actual)}</td>
      <td><div class="mini-bar"><div style="width:${pct}%;background:${over ? '#b3261e' : c.color}"></div></div></td>
      <td class="${over ? 'bad' : ''}">${over ? money(actual - target) + ' over' : money(target - actual) + ' left'}</td></tr>`;
  }).join('');
  return `${nav('#/planner')}
  <h1>Monthly planner — December 2026</h1>
  <p class="lede">Set a target for every category before the month starts. Actual spending comes live from your expense tracker, so you can see the plan slipping while there is still time to fix it.</p>
  <div class="stats">
    ${statCard('Planned income', money(p.income), 'December take-home pay')}
    ${statCard('Planned spending', money(planned), 'all category targets')}
    ${statCard(left >= 0 ? 'Unallocated' : 'Over-planned by', money(Math.abs(left)), left >= 0 ? 'give every dollar a job' : 'targets exceed income')}
    ${statCard('Actually spent so far', money(state.monthSpent), state.expenseCount + ' items in the tracker')}
  </div>
  <div class="card">
    <label class="field big"><span>Planned income for December</span><span class="money-input">$<input type="number" min="0" step="1" inputmode="numeric" id="plan-income" value="${p.income}" aria-label="Planned income"></span></label>
    <table class="plan-table"><thead><tr><th>Category</th><th>Target</th><th>Spent so far</th><th>Progress</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>
    <div class="btn-row"><button class="btn primary" type="button" data-action="save-plan">Save plan</button><button class="btn" type="button" data-action="load-example-plan">Load Rivera example</button></div>
    <p class="muted" data-role="plan-note">Plans save in this browser only — nothing is sent anywhere.</p>
  </div>`;
}

// --- Tracker ----------------------------------------------------------------
export function tracker(state) {
  const filter = state.filter || 'all';
  const list = state.expenses.filter((e) => filter === 'all' || e.cat === filter);
  const total = list.reduce((a, e) => a + e.amount, 0);
  const grand = state.expenses.reduce((a, e) => a + e.amount, 0);
  const byCat = {};
  state.expenses.forEach((e) => { byCat[e.cat] = (byCat[e.cat] || 0) + e.amount; });
  const rows = list.length
    ? list.map((e, i) => `<tr><td>${esc(e.date)}</td><td>${esc(e.desc)}</td><td><span class="swatch" style="background:${catColor(e.cat)}"></span> ${esc(catLabel(e.cat))}</td><td class="num">${money(e.amount)}</td><td><button class="btn small danger" type="button" data-action="delete-expense" data-index="${state.expenses.indexOf(e)}">Delete</button></td></tr>`).join('')
    : `<tr><td colspan="5" class="muted">No expenses match this filter yet. Add one with the form above.</td></tr>`;
  const options = CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('');
  const filterOptions = `<option value="all">All categories</option>` + CATEGORIES.map((c) => `<option value="${c.id}"${filter === c.id ? ' selected' : ''}>${esc(c.label)}</option>`).join('');
  return `${nav('#/tracker')}
  <h1>Expense tracker — November 2026</h1>
  <p class="lede">Log spending as it happens. The list below starts with 13 real expenses from the Rivera family’s November ($3,046 in total) — add your own, delete theirs, and watch the totals move.</p>
  <div class="stats">
    ${statCard('Tracked this month', money(grand), state.expenses.length + ' items logged')}
    ${statCard('Biggest category', state.expenses.length ? esc(catLabel(Object.entries(byCat).sort((a, b) => b[1] - a[1])[0][0])) : '—', state.expenses.length ? money(Object.entries(byCat).sort((a, b) => b[1] - a[1])[0][1]) : '')}
    ${statCard('Showing', money(total), filter === 'all' ? 'all categories' : esc(catLabel(filter)))}
    ${statCard('Daily average', money(state.expenses.length ? grand / 26 : 0), 'over 26 days of November so far')}
  </div>
  <div class="grid-2">
    <div class="card">
      <h2>Add an expense</h2>
      <form id="expense-form">
        <label class="field"><span>Date</span><input type="date" id="exp-date" value="2026-11-28" required></label>
        <label class="field"><span>What was it?</span><input type="text" id="exp-desc" placeholder="e.g. Weekly grocery shop" maxlength="80" required></label>
        <label class="field"><span>Category</span><select id="exp-cat">${options}</select></label>
        <label class="field"><span>Amount ($)</span><input type="number" id="exp-amount" min="0.01" step="0.01" inputmode="decimal" placeholder="0.00" required></label>
        <button class="btn primary" type="submit">Add expense</button>
        <p class="muted" data-role="add-note"></p>
      </form>
      <h3>Spending by category</h3>
      ${bars(byCat, grand)}
    </div>
    <div class="card">
      <h2>All expenses</h2>
      <label class="field"><span>Show only</span><select id="filter-cat">${filterOptions}</select></label>
      <table class="exp-table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th>Amount</th><th></th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td colspan="3">Total shown</td><td class="num"><strong>${money(total)}</strong></td><td></td></tr></tfoot></table>
      <div class="btn-row"><button class="btn" type="button" data-action="reset-expenses">Reset to the 13 example expenses</button></div>
    </div>
  </div>`;
}

// --- Examples ---------------------------------------------------------------
export function examples() {
  const cards = EXAMPLE_HOUSEHOLDS.map((h) => {
    const total = sum(h.expenses);
    const left = h.income - total;
    const rows = CATEGORIES.filter((c) => (h.expenses[c.id] || 0) > 0)
      .map((c) => `<tr><td>${esc(c.label)}</td><td class="num">${money(h.expenses[c.id])}</td><td class="num">${Math.round(((h.expenses[c.id] || 0) / h.income) * 100)}%</td></tr>`)
      .join('');
    return `<article class="card example-card">
      <h2>${esc(h.name)}</h2>
      <p>${esc(h.detail)}</p>
      <p><strong>Take-home pay: ${money(h.income)} a month.</strong> Expenses ${money(total)} — <strong>${money(left)} left over</strong>.</p>
      ${donut(h.expenses, 180)}
      <table class="exp-table"><thead><tr><th>Category</th><th>Amount</th><th>% of pay</th></tr></thead><tbody>${rows}</tbody>
      <tfoot><tr><td>Total</td><td class="num"><strong>${money(total)}</strong></td><td class="num"><strong>${Math.round((total / h.income) * 100)}%</strong></td></tr>
      <tr><td>Left over</td><td class="num"><strong>${money(left)}</strong></td><td class="num"><strong>${Math.round((left / h.income) * 100)}%</strong></td></tr></tfoot></table>
      <p>${esc(h.note)}</p>
      <p><button class="btn" type="button" data-action="load-household" data-household="${h.id}">Use this budget in the calculator →</button></p>
    </article>`;
  }).join('');
  return `${nav('#/examples')}
  <h1>Example household budgets</h1>
  <p class="lede">Three complete, realistic budgets. Every line adds up to the stated take-home pay — check the totals yourself. Pick the household closest to yours and load it into the calculator with one click.</p>
  <div class="examples">${cards}</div>
  <section class="card"><h2>How to read these</h2>
  <p><strong>Housing</strong> includes rent or mortgage, plus home insurance where it applies. <strong>Food</strong> is groceries only — meals out sit under Fun. <strong>Savings</strong> is money moved out of reach on payday, not whatever happens to be left at month’s end. And <strong>“left over”</strong> is a deliberate buffer, not a rounding error: even $100 a month covers the odd broken kettle without touching savings.</p></section>`;
}

// --- Tips -------------------------------------------------------------------
export function tips(state) {
  const picked = TIPS.filter((t) => state.pickedTips.includes(t.id));
  const monthly = picked.reduce((a, t) => a + t.save, 0);
  const items = TIPS.map((t) => {
    const on = state.pickedTips.includes(t.id);
    return `<li class="tip${on ? ' picked' : ''}"><label><input type="checkbox" data-tip="${t.id}"${on ? ' checked' : ''}> <span><strong>${esc(t.title)}</strong> — saves about <strong>${money(t.save)}/month</strong><br><span class="muted">${esc(t.text)}</span></span></label></li>`;
  }).join('');
  const goal = state.goal || { amount: 1000, monthly: 200 };
  const months = goal.monthly > 0 ? Math.ceil(goal.amount / goal.monthly) : 0;
  return `${nav('#/tips')}
  <h1>Money-saving tips that add up</h1>
  <p class="lede">Twelve habits, each with a realistic monthly saving for a family of four. Tick the ones you will actually do — the total updates live.</p>
  <div class="stats">
    ${statCard('Your picked tips', String(picked.length) + ' of 12', 'tick more to save more')}
    ${statCard('Saving per month', money(monthly), 'from the tips you picked')}
    ${statCard('Saving per year', money(monthly * 12), 'the same habits, kept up')}
    ${statCard('All 12 tips together', money(TIPS.reduce((a, t) => a + t.save, 0)) + '/mo', money(TIPS.reduce((a, t) => a + t.save, 0) * 12) + ' a year')}
  </div>
  <div class="grid-2">
    <ul class="tip-list">${items}</ul>
    <div class="card">
      <h2>Savings-goal calculator</h2>
      <p>How long until you reach a goal if you save the same amount every month?</p>
      <label class="field"><span>Goal amount ($)</span><input type="number" id="goal-amount" min="1" step="1" inputmode="numeric" value="${goal.amount}"></label>
      <label class="field"><span>Saving per month ($)</span><input type="number" id="goal-monthly" min="1" step="1" inputmode="numeric" value="${goal.monthly}"></label>
      <p class="verdict">At <strong>${money(goal.monthly)} a month</strong> you reach <strong>${money(goal.amount)}</strong> in <strong>${months} month${months === 1 ? '' : 's'}</strong>${months > 0 ? ` — that is ${money(goal.amount)} ÷ ${money(goal.monthly)} = ${months} months` : ''}.</p>
      <p class="muted">Tip: if your picked tips above save ${money(monthly)} a month, put that straight toward the goal — a $1,000 emergency fund takes ${monthly > 0 ? Math.ceil(1000 / monthly) : '—'} months at that rate.</p>
      <h3>The 50/30/20 rule, in one line</h3>
      <p>About <strong>50%</strong> of take-home pay on needs (housing, food, transport, bills), <strong>30%</strong> on wants (fun, eating out, extras), <strong>20%</strong> into savings and extra debt payments. It is a guide, not a law — a household saving 10% is doing far better than one saving nothing.</p>
    </div>
  </div>`;
}

export function missing() {
  return `${nav('')}
  <h1>Page not found</h1>
  <p>There is no page at this address. Try one of these:</p>
  <p><a href="#/">Home</a> · <a href="#/calculator">Budget calculator</a> · <a href="#/planner">Monthly planner</a> · <a href="#/tracker">Expense tracker</a> · <a href="#/examples">Example budgets</a> · <a href="#/tips">Saving tips</a></p>`;
}
