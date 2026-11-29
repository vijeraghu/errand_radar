import {
  DUE_AT, avgDaysBetween, daysBetween, daysSinceLast, formatRupees, kindFor, meterSegments, refillProgress,
  sortByUrgency, sourceLabel, statusColor, statusFor, statusLabel, tintFor,
} from '@/data/status';
import type { Item } from '@/data/types';

const TODAY = '2026-11-26';
const item = (purchases: string[], id = 'x'): Item => ({ id, name: id, kind: 'drink', source: 'Blinkit', purchases });

// Each list has a known usual gap and days since the last purchase (relative to TODAY).
const every5Last6 = ['2026-11-10', '2026-11-15', '2026-11-20'];
const every5Last5 = ['2026-11-11', '2026-11-16', '2026-11-21'];
const every5Last4 = ['2026-11-12', '2026-11-17', '2026-11-22'];
const every7Last6 = ['2026-11-06', '2026-11-13', '2026-11-20'];
const every5Last3 = ['2026-11-13', '2026-11-18', '2026-11-23'];
const every4Last2 = ['2026-11-16', '2026-11-20', '2026-11-24'];
const every4Last1 = ['2026-11-17', '2026-11-21', '2026-11-25'];

test('days between two dates, in whole UTC days', () => {
  expect(daysBetween('2026-11-20', TODAY)).toBe(6);
  expect(daysBetween('2026-10-31', '2026-11-01')).toBe(1);
  expect(daysBetween(TODAY, TODAY)).toBe(0);
  expect(daysBetween('2026-11-27', TODAY)).toBe(-1);
});

test('usual gap is the mean of consecutive purchase gaps', () => {
  expect(avgDaysBetween(item(['2026-10-02', '2026-11-01']))).toBe(30);
  expect(avgDaysBetween(item(['2026-11-01', '2026-11-04', '2026-11-09']))).toBe(4);
  expect(avgDaysBetween(item(['2026-11-20']))).toBeNull();
  expect(avgDaysBetween(item([]))).toBeNull();
});

test('days since the last purchase', () => {
  expect(daysSinceLast(item(every5Last6), TODAY)).toBe(6);
  expect(daysSinceLast(item(['2026-11-26']), TODAY)).toBe(0);
  expect(daysSinceLast(item([]), TODAY)).toBeNull();
});

test('due at 80% of the usual gap', () => {
  expect(DUE_AT).toBe(0.8);
  expect(statusFor(item(every5Last6), TODAY)).toBe('running-low'); // 120%
  expect(statusFor(item(every5Last5), TODAY)).toBe('running-low'); // 100%
  expect(statusFor(item(every5Last4), TODAY)).toBe('due-soon'); // exactly 80%
  expect(statusFor(item(every7Last6), TODAY)).toBe('due-soon'); // 86%
  expect(statusFor(item(every5Last3), TODAY)).toBe('fine'); // 60%
  expect(statusFor(item([]), TODAY)).toBe('on-list'); // unknown
});

test('one purchase, or a same-day duplicate, is not enough to know the gap', () => {
  expect(statusFor(item(['2026-11-20']), TODAY)).toBe('on-list');
  expect(statusFor(item(['2026-11-20', '2026-11-20']), TODAY)).toBe('on-list');
});

test('labels are the spec wording', () => {
  expect(statusLabel).toEqual({
    'running-low': 'Probably running low',
    'due-soon': 'Due soon',
    fine: 'Fine for now',
    'on-list': 'On your list',
  });
});

test('status colours are the spec colours', () => {
  expect(statusColor).toEqual({ 'running-low': '#FF7A55', 'due-soon': '#E9B957', fine: '#1F8A5B', 'on-list': '#5B6070' });
});

test('refill progress is clamped', () => {
  expect(refillProgress(item(every5Last6), TODAY)).toBe(1);
  expect(refillProgress(item(every4Last2), TODAY)).toBe(0.5);
  expect(refillProgress(item([]), TODAY)).toBe(0);
  expect(refillProgress(item(['2026-11-20', '2026-11-20']), TODAY)).toBe(0);
});

test('meter fills one segment per day, max 6', () => {
  expect(meterSegments(6)).toEqual([true, true, true, true, true, true]);
  expect(meterSegments(2)).toEqual([true, true, false, false, false, false]);
  expect(meterSegments(9)).toHaveLength(6);
  expect(meterSegments(9).every((s) => s)).toBe(true);
  expect(meterSegments(0).every((s) => !s)).toBe(true);
  expect(meterSegments(3, 4)).toEqual([true, true, true, false]);
});

test('meter clamps negative days to empty (B3)', () => {
  expect(meterSegments(-2)).toEqual([false, false, false, false, false, false]);
});

test('guesses a product kind from a note', () => {
  expect(kindFor('Diet coke')).toBe('drink');
  expect(kindFor('Curd')).toBe('milk');
  expect(kindFor('eggs')).toBe('eggs');
  expect(kindFor('Pav')).toBe('bread');
  expect(kindFor('AA batteries')).toBe('battery');
  expect(kindFor('Handwash')).toBe('soap');
  expect(kindFor('Dish soap')).toBe('soap');
  expect(kindFor('Popcorn')).toBe('snack');
  expect(kindFor("Lay's chips")).toBe('snack');
  expect(kindFor('Shampoo')).toBe('shampoo');
  expect(kindFor('Light bulb')).toBe('other');
});

test('kind guesses match whole words only (B2)', () => {
  expect(kindFor('Dosa batter')).toBe('other');
  expect(kindFor('Eggless cake')).toBe('other');
  expect(kindFor('Baking soda')).toBe('other');
  expect(kindFor('Watermelon')).toBe('other');
  expect(kindFor('Peanut butter')).toBe('other');
  expect(kindFor('Club soda')).toBe('drink');
  expect(kindFor('Mango lassi')).toBe('milk');
  expect(kindFor('Burger buns')).toBe('bread');
  expect(kindFor('AAA cells')).toBe('battery');
  expect(kindFor('Cold drinks')).toBe('drink');
});

test('small formatters', () => {
  expect(sourceLabel('Zepto')).toBe('From Zepto');
  expect(sourceLabel('My notes')).toBe('From my notes');
  expect(tintFor('milk')).toBe('#E8F1FB');
  expect(tintFor('drink')).toBe('#FDECEA');
  expect(tintFor('soap')).toBe('#F1ECE4');
  expect(formatRupees(210)).toBe('₹210');
});

test('urgent items first', () => {
  const sorted = sortByUrgency(
    [item(every4Last1, 'fine'), item([], 'note'), item(every5Last6, 'low'), item(every7Last6, 'soon')],
    TODAY,
  );
  expect(sorted.map((i) => i.id)).toEqual(['low', 'soon', 'note', 'fine']);
});
