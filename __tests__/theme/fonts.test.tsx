import { renderHook } from '@testing-library/react-native';
import { useFonts } from 'expo-font';
import { useAppFonts } from '@/theme/fonts';

jest.mock('expo-font', () => ({ ...jest.requireActual('expo-font'), useFonts: jest.fn() }));
const mockUseFonts = useFonts as jest.Mock;

test('is false while the fonts are still loading', async () => {
  mockUseFonts.mockReturnValue([false, null]);
  const { result } = await renderHook(() => useAppFonts());
  expect(result.current).toBe(false);
});

test('is true once the fonts are loaded', async () => {
  mockUseFonts.mockReturnValue([true, null]);
  const { result } = await renderHook(() => useAppFonts());
  expect(result.current).toBe(true);
});

test('a font error still lets the app render (C2)', async () => {
  mockUseFonts.mockReturnValue([false, new Error('font failed')]);
  const { result } = await renderHook(() => useAppFonts());
  expect(result.current).toBe(true);
});

test('loads all five families', async () => {
  mockUseFonts.mockReturnValue([true, null]);
  await renderHook(() => useAppFonts());
  expect(Object.keys(mockUseFonts.mock.calls[0][0]).sort()).toEqual([
    'Inter_400Regular', 'Inter_500Medium', 'Inter_600SemiBold', 'Inter_700Bold', 'PlusJakartaSans_800ExtraBold',
  ]);
});
