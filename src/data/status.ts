import { colors, neutralTint, productTints } from '@/theme/tokens';

import type { Item, ItemStatus, ProductKind, Source } from './types';

/** An item is "due soon" once this share of its usual gap has passed. */
export const DUE_AT = 0.8;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole days from `from` to `to` ('YYYY-MM-DD', parsed as UTC). Negative if `to` is earlier. */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);
}

/** Mean gap in days between consecutive purchases; null with fewer than two purchases. */
export function avgDaysBetween(item: Item): number | null {
  const { purchases } = item;
  if (purchases.length < 2) return null;
  return daysBetween(purchases[0], purchases[purchases.length - 1]) / (purchases.length - 1);
}

/** Days since the most recent purchase; null if it was never bought. */
export function daysSinceLast(item: Item, today: string): number | null {
  const last = item.purchases[item.purchases.length - 1];
  return last === undefined ? null : daysBetween(last, today);
}

function refillRatio(item: Item, today: string): number | null {
  const avg = avgDaysBetween(item);
  const since = daysSinceLast(item, today);
  if (avg === null || avg <= 0 || since === null) return null;
  return since / avg;
}

/** How far through its usual gap the item is, clamped to [0, 1]; 0 when unknown. */
export function refillProgress(item: Item, today: string): number {
  const ratio = refillRatio(item, today);
  return ratio === null ? 0 : Math.min(1, Math.max(0, ratio));
}

export function statusFor(item: Item, today: string): ItemStatus {
  const ratio = refillRatio(item, today);
  if (ratio === null) return 'on-list';
  if (ratio >= 1) return 'running-low';
  if (ratio >= DUE_AT) return 'due-soon';
  return 'fine';
}

export const statusLabel: Record<ItemStatus, string> = {
  'running-low': 'Probably running low',
  'due-soon': 'Due soon',
  fine: 'Fine for now',
  'on-list': 'On your list',
};

export const statusColor: Record<ItemStatus, string> = {
  'running-low': colors.runningLow,
  'due-soon': colors.dueSoon,
  fine: colors.onRoute,
  'on-list': colors.muted,
};

/** One filled segment per day, `total` segments; negative days count as 0. */
export function meterSegments(days: number, total = 6): boolean[] {
  const filled = Math.max(0, days);
  return Array.from({ length: total }, (_, i) => i < filled);
}

const KIND_WORDS: [ProductKind, RegExp][] = [
  ['drink', /\b(coke|cola|soda|juice|drinks?|water|sprite)\b/i],
  ['milk', /\b(milk|curd|dahi|paneer|lassi)\b/i],
  ['eggs', /\b(eggs?)\b/i],
  ['bread', /\b(bread|pav|buns?|loaf)\b/i],
  ['battery', /\b(battery|batteries|aa|aaa)\b/i],
  ['soap', /\b(soap|handwash|detergent)\b/i],
  ['shampoo', /\b(shampoo|conditioner)\b/i],
  ['snack', /\b(snacks?|popcorn|chips|lay'?s|namkeen|biscuits?|kurkure)\b/i],
];

/** Keyword guess for a note, on whole words. "Baking soda" is not a drink. */
export function kindFor(name: string): ProductKind {
  const text = name.replace(/\bbaking\s+soda\b/gi, '');
  return KIND_WORDS.find(([, re]) => re.test(text))?.[0] ?? 'other';
}

export function sourceLabel(source: Source): string {
  return source === 'My notes' ? 'From my notes' : `From ${source}`;
}

/** Hero/tile tint for a product (D2: neutral for kinds the spec gives no tint). */
export function tintFor(kind: ProductKind): string {
  return kind in productTints ? productTints[kind as keyof typeof productTints] : neutralTint;
}

export function formatRupees(n: number): string {
  return `₹${n}`;
}

const URGENCY: Record<ItemStatus, number> = { 'running-low': 0, 'due-soon': 1, 'on-list': 2, fine: 3 };

/** Running low, then due soon, then on your list, then fine. Stable within a status. */
export function sortByUrgency(items: Item[], today: string): Item[] {
  return items
    .map((item, index) => ({ item, index, rank: URGENCY[statusFor(item, today)] }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map(({ item }) => item);
}
