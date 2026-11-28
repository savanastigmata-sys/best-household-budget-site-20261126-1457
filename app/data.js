// Household Budget Planner — all data is original and self-contained.
// Every figure below is a real, internally consistent example: each household's
// listed expenses add up to its stated take-home pay minus its stated remainder.

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2e7d5b' },
  { id: 'food', label: 'Food & groceries', color: '#d98e32' },
  { id: 'transport', label: 'Transport', color: '#3a7ca5' },
  { id: 'utilities', label: 'Utilities & bills', color: '#7a5fb5' },
  { id: 'insurance', label: 'Insurance & health', color: '#c0506e' },
  { id: 'childcare', label: 'Childcare & school', color: '#4a9e8f' },
  { id: 'fun', label: 'Fun & eating out', color: '#b5543a' },
  { id: 'savings', label: 'Savings', color: '#2f6f4f' },
  { id: 'other', label: 'Everything else', color: '#8a8f98' },
];

export const catLabel = (id) => (CATEGORIES.find((c) => c.id === id) || { label: id }).label;
export const catColor = (id) => (CATEGORIES.find((c) => c.id === id) || { color: '#888' }).color;

// The example household used as the default everywhere (calculator, planner,
// home dashboard). Take-home pay $5,400/month; expenses total $5,300; $100 left.
export const EXAMPLE_FAMILY = {
  name: 'The Rivera family',
  detail: 'Two adults, two children (ages 6 and 9), one car, renting a 3-bedroom home.',
  income: 5400,
  expenses: {
    housing: 1650,
    food: 780,
    transport: 520,
    utilities: 310,
    insurance: 340,
    childcare: 600,
    fun: 180,
    savings: 540,
    other: 380,
  },
};

export const EXAMPLE_HOUSEHOLDS = [
  {
    id: 'rivera',
    name: 'The Rivera family',
    detail: 'Two adults, two children (ages 6 and 9), one car, renting a 3-bedroom home.',
    income: 5400,
    expenses: { ...EXAMPLE_FAMILY.expenses },
    note: 'Savings are 10% of take-home pay — $540 a month, $6,480 a year. The $100 left over is their buffer for the odd month.',
  },
  {
    id: 'maya',
    name: 'Maya, living alone',
    detail: 'Single renter, 29, works in town, cycles to work three days a week.',
    income: 3150,
    expenses: {
      housing: 1150,
      food: 420,
      transport: 260,
      utilities: 150,
      insurance: 180,
      childcare: 0,
      fun: 150,
      savings: 470,
      other: 220,
    },
    note: 'Rent is 37% of her pay — a little over the 30% guide, so she keeps food and fun tight and still saves 15% ($470 a month).',
  },
  {
    id: 'okafor',
    name: 'The Okafor couple',
    detail: 'Two adults, no children, two incomes, one car, paying off a small loan.',
    income: 6800,
    expenses: {
      housing: 1900,
      food: 650,
      transport: 610,
      utilities: 280,
      insurance: 420,
      childcare: 0,
      fun: 320,
      savings: 1360,
      other: 760,
    },
    note: 'They save 20% of take-home pay ($1,360 a month). The $760 "everything else" covers the loan payment, clothes, gifts and phone plans.',
  },
];

// Money-saving tips. Each carries a realistic monthly saving for a typical
// family of four; the Tips page adds up whichever ones the reader picks.
export const TIPS = [
  { id: 'meal-plan', title: 'Plan meals for the week before you shop', text: 'A list stops impulse buys and cuts food waste. Families who plan typically throw away a third less food.', save: 65 },
  { id: 'cook-batch', title: 'Cook in batches and freeze portions', text: 'Two big cook-ups a week replace four takeaway nights. A home-cooked family dinner costs about $12; the same takeaway is $35 or more.', save: 90 },
  { id: 'energy', title: 'Drop the thermostat 1°C and fix draughts', text: 'Heating is the biggest home energy cost. One degree lower and draught excluders on the two worst doors save a noticeable slice of the bill.', save: 28 },
  { id: 'subscriptions', title: 'Audit every subscription once a quarter', text: 'List them all — streaming, apps, gym, cloud storage — and cancel anything unused for 30 days. Most households find at least two.', save: 32 },
  { id: 'generic', title: 'Switch own-brand on the 20 most-bought groceries', text: 'Store brands on milk, bread, pasta, rice, tinned tomatoes and cleaning products are often 20–40% cheaper for the same thing.', save: 48 },
  { id: 'transport', title: 'One car-free day a week', text: 'Walk, cycle or take the bus for one day a week. Fuel, wear and parking add up faster than most people think.', save: 40 },
  { id: 'water', title: 'Shorter showers and a washing-machine cold cycle', text: 'Cutting two minutes off each shower and washing at 30°C instead of 40°C trims both the water and the energy bill.', save: 18 },
  { id: 'secondhand', title: 'Buy kids’ clothes and toys second-hand first', text: 'Children outgrow things in months. Good-condition second-hand clothes cost a fraction of new and resell again afterwards.', save: 35 },
  { id: 'debt', title: 'Pay more than the minimum on the most expensive debt', text: 'An extra $50 a month on a card charging 22% saves hundreds in interest over the life of the balance.', save: 55 },
  { id: 'impulse', title: 'Use a 48-hour rule for non-essential purchases', text: 'Want it? Wait two days. If you still want it, buy it. Most impulse wants fade — and the ones that survive are the ones worth buying.', save: 70 },
  { id: 'bulk', title: 'Buy non-perishables in bulk once a month', text: 'Rice, pasta, oats, toilet paper and soap are cheaper per unit in larger packs and never go off in a month.', save: 22 },
  { id: 'eating-out', title: 'Cap eating out to twice a month — and make it count', text: 'A family meal out easily costs $60–$80. Two planned outings a month instead of six keeps the pleasure and frees real money.', save: 85 },
];

// Realistic November expenses pre-loaded into the tracker so the page is never
// empty on a first visit. They belong to the Rivera family and add to $3,046.
export const SEED_EXPENSES = [
  { date: '2026-11-02', desc: 'Weekly grocery shop', cat: 'food', amount: 186 },
  { date: '2026-11-03', desc: 'Rent — November', cat: 'housing', amount: 1650 },
  { date: '2026-11-05', desc: 'Bus passes (2 adults)', cat: 'transport', amount: 96 },
  { date: '2026-11-07', desc: 'Electricity bill', cat: 'utilities', amount: 142 },
  { date: '2026-11-09', desc: 'Weekly grocery shop', cat: 'food', amount: 174 },
  { date: '2026-11-11', desc: 'Kids’ school lunches', cat: 'childcare', amount: 58 },
  { date: '2026-11-13', desc: 'Fuel', cat: 'transport', amount: 52 },
  { date: '2026-11-15', desc: 'Family pizza night', cat: 'fun', amount: 38 },
  { date: '2026-11-16', desc: 'Weekly grocery shop', cat: 'food', amount: 192 },
  { date: '2026-11-19', desc: 'Pharmacy — cold medicine', cat: 'insurance', amount: 24 },
  { date: '2026-11-21', desc: 'Internet + phone', cat: 'utilities', amount: 118 },
  { date: '2026-11-24', desc: 'Cinema tickets (family of 4)', cat: 'fun', amount: 46 },
  { date: '2026-11-26', desc: 'Transfer to savings', cat: 'savings', amount: 270 },
];
