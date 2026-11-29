import { DELIVERY_FEE, DEMO_TODAY, monthWins, nudgeSettings, sampleItems, sampleNudge, walk, weekWins } from '@/data/mock';
import { avgDaysBetween, daysSinceLast, statusFor } from '@/data/status';

const byId = (id: string) => sampleItems.find((i) => i.id === id)!;

test('the demo day is fixed', () => {
  expect(DEMO_TODAY).toBe('2026-11-26');
});

test('sample items have the planned statuses on the demo day (B1)', () => {
  const statuses = Object.fromEntries(sampleItems.map((i) => [i.id, statusFor(i, DEMO_TODAY)]));
  expect(statuses).toEqual({
    'diet-coke': 'running-low',
    eggs: 'due-soon',
    'snacks': 'due-soon',
    shampoo: 'on-list',
    milk: 'fine',
    bread: 'fine',
  });
});

test('Diet Coke is bought every 5 days and was last ordered 6 days ago', () => {
  const coke = byId('diet-coke');
  expect(coke.name).toBe('Diet Coke');
  expect(coke.source).toBe('Blinkit');
  expect(avgDaysBetween(coke)).toBe(5);
  expect(daysSinceLast(coke, DEMO_TODAY)).toBe(6);
});

test('the demo walk and nudge', () => {
  expect(walk).toMatchObject({ id: 'walk-demo-1', mode: 'Walking', time: '5:40 PM', from: 'Gym', to: 'Home', minutesLeft: 10 });
  expect(sampleNudge).toEqual({ itemId: 'diet-coke', shop: { id: 'village-hyper-market', name: 'Village Hyper Market', minutesAhead: 2, detourMinutes: 1 } });
});

test('wins and settings sample values', () => {
  expect(DELIVERY_FEE).toBe(30);
  expect(weekWins).toEqual({ deliveriesSkipped: 2, feesAvoided: 60, walkingMinutes: 9 });
  expect(monthWins).toMatchObject({ month: 'November', deliveriesSkipped: 7, feesAvoided: 210, walkingMinutes: 46 });
  expect(nudgeSettings).toEqual({ maxDetourMinutes: 3, oneNudgePerWalk: true, quietHours: { enabled: true, from: '9:30 PM', to: '8:00 AM' } });
});
