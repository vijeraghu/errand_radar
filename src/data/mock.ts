import type {
  DataSource, Find, Item, LearnedRoute, MonthWins, Nudge, NudgeSettings, PinnedPlace, Walk, Wins,
} from './types';

/** Milestone 1 runs on a fixed demo day so the sample statuses never drift. */
export const DEMO_TODAY = '2026-11-26';

/** Typical quick-commerce delivery fee, counted as saved per pickup. */
export const DELIVERY_FEE = 30;

export const sampleItems: Item[] = [
  { id: 'diet-coke', name: 'Diet Coke', kind: 'drink', source: 'Blinkit', purchases: ['2026-11-05', '2026-11-10', '2026-11-15', '2026-11-20'] }, // every 5, last 6 → running low
  { id: 'eggs', name: 'Eggs', kind: 'eggs', source: 'Zepto', purchases: ['2026-11-06', '2026-11-13', '2026-11-20'] }, // every 7, last 6 → due soon
  { id: 'snacks', name: 'Snacks', kind: 'snack', source: 'Instamart', purchases: ['2026-10-02', '2026-11-01'] }, // popcorn, Lay's: every 30, last 25 → due soon
  { id: 'shampoo', name: 'Shampoo', kind: 'shampoo', source: 'My notes', purchases: [] }, // added by voice to notes → on your list
  { id: 'milk', name: 'Toned milk', kind: 'milk', source: 'Instamart', purchases: ['2026-11-21', '2026-11-23', '2026-11-25'] }, // every 2, last 1 → fine
  { id: 'bread', name: 'Brown bread', kind: 'bread', source: 'Blinkit', purchases: ['2026-11-16', '2026-11-20', '2026-11-24'] }, // every 4, last 2 → fine
];

export const walk: Walk & { id: string } = {
  id: 'walk-demo-1',
  mode: 'Walking',
  time: '5:40 PM',
  from: 'Gym',
  to: 'Home',
  minutesLeft: 10,
  totalMinutes: 12,
  headline: 'On your way home.',
};

export const sampleNudge: Nudge = {
  itemId: 'diet-coke',
  shop: { id: 'village-hyper-market', name: 'Village Hyper Market', minutesAhead: 2, detourMinutes: 1 },
};

export const places: { home: PinnedPlace; office: PinnedPlace; gym: PinnedPlace } = {
  home: { label: 'Home', address: 'Koramangala, Bengaluru' },
  office: { label: 'Office', address: '27th Main, HSR Layout' },
  gym: { label: 'Gym', address: 'FitHub Gym, Koramangala 5th Block' },
};

export const learnedRoutes: LearnedRoute[] = [
  { id: 'evening', from: 'Office', to: 'Home', minutes: 28, when: 'Weekdays, around 5:30 PM', walks: 23 },
  { id: 'morning', from: 'Home', to: 'Office', minutes: 26, when: 'Weekdays, around 9:15 AM', walks: 19 },
  { id: 'gym', from: 'Gym', to: 'Home', minutes: 12, when: 'Most days, after your workout', walks: 11 },
];

export const dataSources: DataSource[] = [
  { id: 'blinkit', name: 'Blinkit', detail: 'Order history', connected: true },
  { id: 'instamart', name: 'Instamart', detail: 'Order history', connected: true },
  { id: 'zepto', name: 'Zepto', detail: 'Order history', connected: true },
  { id: 'notes', name: 'My notes', detail: 'Your "to buy" list', connected: true },
  { id: 'location', name: 'Location', detail: 'Only on your walks between these places', connected: true },
];

export const nudgeSettings: NudgeSettings = {
  maxDetourMinutes: 3,
  oneNudgePerWalk: true,
  quietHours: { enabled: true, from: '9:30 PM', to: '8:00 AM' },
};

export const weekWins: Wins = { deliveriesSkipped: 2, feesAvoided: 60, walkingMinutes: 9 };

export const monthWins: MonthWins = {
  month: 'November',
  deliveriesSkipped: 7,
  feesAvoided: 210,
  walkingMinutes: 46,
  topItems: [
    { itemId: 'diet-coke', count: 4 },
    { itemId: 'snacks', count: 3 },
    { itemId: 'milk', count: 2 },
  ],
};

export const finds: Find[] = [
  { id: 'f1', itemId: 'diet-coke', shopName: 'Village Hyper Market', minutesOffRoute: 1, note: 'Cold cans in the second fridge.', postedAgo: '2h ago' },
  { id: 'f2', itemId: 'eggs', shopName: 'Daily Needs', minutesOffRoute: 2, note: 'Brown eggs are back.', postedAgo: 'Yesterday' },
  { id: 'f3', itemId: 'snacks', shopName: 'Village Hyper Market', minutesOffRoute: 1, note: 'Popcorn and Lay\'s by the billing counter.', postedAgo: '2 days ago' },
];
