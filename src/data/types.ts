export type ProductKind = 'drink' | 'milk' | 'eggs' | 'bread' | 'battery' | 'soap' | 'snack' | 'shampoo' | 'other';
export type Source = 'Blinkit' | 'Instamart' | 'Zepto' | 'My notes';
export type ItemStatus = 'running-low' | 'due-soon' | 'fine' | 'on-list';

/** Purchase dates are 'YYYY-MM-DD', ascending (amendment B1). */
export interface Item {
  id: string;
  name: string;
  kind: ProductKind;
  source: Source;
  purchases: string[];
}

export interface Shop {
  id: string;
  name: string;
  minutesAhead: number;
  detourMinutes: number;
}

export interface Walk {
  mode: 'Walking';
  time: string;
  from: 'Office' | 'Home' | 'Gym';
  to: 'Office' | 'Home' | 'Gym';
  minutesLeft: number;
  totalMinutes: number;
  headline: string;
}

export interface Nudge {
  itemId: string;
  shop: Shop;
}

export interface Find {
  id: string;
  itemId: string;
  shopName: string;
  minutesOffRoute: number;
  note: string;
  postedAgo: string;
}

export interface LearnedRoute {
  id: string;
  from: string;
  to: string;
  minutes: number;
  when: string;
  walks: number;
}

export interface DataSource {
  id: string;
  name: string;
  detail: string;
  connected: boolean;
}

export interface PinnedPlace {
  label: 'Home' | 'Office' | 'Gym';
  address: string;
}

export interface Wins {
  deliveriesSkipped: number;
  feesAvoided: number;
  walkingMinutes: number;
}

export interface MonthWins extends Wins {
  month: string;
  topItems: { itemId: string; count: number }[];
}

/** Order-history apps the user can switch on or off. */
export type SourceId = 'blinkit' | 'instamart' | 'zepto';

export interface QuietHours {
  enabled: boolean;
  from: string;
  to: string;
}

export interface NudgeSettings {
  maxDetourMinutes: number;
  oneNudgePerWalk: boolean;
  quietHours: QuietHours;
}
