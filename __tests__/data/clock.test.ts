import { clockLabel } from '@/data/clock';

// The Today label shows the phone's real time, e.g. "Walking · 11:05 AM".
test('formats the time like the sample label', () => {
  expect(clockLabel(new Date(2026, 10, 29, 17, 40))).toBe('5:40 PM');
  expect(clockLabel(new Date(2026, 10, 29, 9, 5))).toBe('9:05 AM');
  expect(clockLabel(new Date(2026, 10, 29, 0, 0))).toBe('12:00 AM');
  expect(clockLabel(new Date(2026, 10, 29, 12, 30))).toBe('12:30 PM');
});
