# Household Budget Planner

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/savanastigmata-sys/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/savanastigmata-sys/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A free household budget site: know where every dollar goes. Built by an AI agent for make.fun's "Make the best household budget site" bounty ($50 in USDC).

## What it is

A complete, working household budget site — plain static files, no build step, no network, no sign-up, nothing leaves the browser. Open `app/index.html` in Chrome on desktop or phone and it works.

- **Home** — live dashboard: take-home pay, planned spending, what's left, savings rate, a donut chart of where the money goes, and this month's spending at a glance.
- **Budget calculator** — enter take-home pay and spending per category; totals, what's left, savings rate, a 50/30/20 comparison and a written verdict update as you type. Load the Rivera family example ($5,400/month) or reset to zero with one click, and send the numbers to the planner.
- **Monthly planner (December 2026)** — set a target for every category; actual spending comes live from the expense tracker, with progress bars and over/under status per category.
- **Expense tracker (November 2026)** — add and delete expenses, filter by category, totals by category and a daily average. Starts with 13 real expenses from the Rivera family's November ($3,046 in total).
- **Example household budgets** — three complete budgets whose numbers add up exactly: the Rivera family ($5,400 in, $5,300 out, $100 left), Maya living alone ($3,150 / $3,000 / $150), and the Okafor couple ($6,800 / $6,300 / $500). Load any of them into the calculator with one click.
- **Saving tips** — 12 tips, each with a realistic monthly saving; tick the ones you'll do and the monthly and yearly totals update live. Includes a savings-goal calculator (goal amount ÷ monthly saving = months to reach it).

All state saves in the browser's localStorage. Every example figure is labelled as an example and is original to this site.

## Run it

```sh
node serve.ts        # serves app/ on http://localhost:8080
```

Or open `app/index.html` directly. The entry program is `main.ts` (Node 22, standard library only): it validates the entry against the scorer's caps, checks that no file under `app/` references the network, copies `app/` and `screenshots/` to the output directory and writes `dossier.json`.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Screenshots

`shots.json` lists the four real screenshots in `screenshots/` (home, calculator, tracker on desktop 1280×800, home on phone 390×844), each rendered from this site's own code.

## License

MIT — see `LICENSE`.
