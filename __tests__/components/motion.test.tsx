import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { animatedPropsOf, renderWithState } from '../../test/test-utils';
import { AppText, PressableScale, RefillRing, Toggle } from '@/components';
import { colors } from '@/theme/tokens';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const settle = () => act(async () => void jest.advanceTimersByTime(2000));

test('PressableScale squishes to 96% on press in and springs back on release', async () => {
  const onPress = jest.fn();
  await renderWithState(
    <PressableScale testID="press" onPress={onPress}>
      <AppText>Tap</AppText>
    </PressableScale>,
  );
  const press = screen.getByTestId('press');
  expect(press).toHaveAnimatedStyle({ transform: [{ scale: 1 }] });

  await fireEvent(press, 'pressIn');
  await settle();
  expect(press).toHaveAnimatedStyle({ transform: [{ scale: 0.96 }] });

  await fireEvent(press, 'pressOut');
  await settle();
  expect(press).toHaveAnimatedStyle({ transform: [{ scale: 1 }] });

  await fireEvent.press(press);
  expect(onPress).toHaveBeenCalledTimes(1);
});

test('PressableScale still calls the caller press-in/out handlers', async () => {
  const onPressIn = jest.fn();
  const onPressOut = jest.fn();
  await renderWithState(<PressableScale testID="press" onPressIn={onPressIn} onPressOut={onPressOut} />);
  await fireEvent(screen.getByTestId('press'), 'pressIn');
  await fireEvent(screen.getByTestId('press'), 'pressOut');
  expect(onPressIn).toHaveBeenCalledTimes(1);
  expect(onPressOut).toHaveBeenCalledTimes(1);
});

test('Toggle knob springs across when switched on', async () => {
  // plain render so rerender keeps the same component instance
  const { rerender } = await render(<Toggle value={false} onValueChange={() => {}} accessibilityLabel="Quiet hours" />);
  expect(screen.getByTestId('toggle-knob')).toHaveAnimatedStyle({ transform: [{ translateX: 0 }] });
  await rerender(<Toggle value onValueChange={() => {}} accessibilityLabel="Quiet hours" />);
  await settle();
  expect(screen.getByTestId('toggle-knob')).toHaveAnimatedStyle({ transform: [{ translateX: 20 }] });
});

test('RefillRing animates its arc from `from` to `progress`, starting at 12 o\'clock', async () => {
  const size = 64;
  const stroke = 5;
  const c = 2 * Math.PI * ((size - stroke) / 2);
  await renderWithState(<RefillRing progress={0.25} from={1} color={colors.onRoute} />);
  const arc = screen.getByTestId('refill-arc');
  expect(arc.props.strokeDasharray).toEqual([String(c), String(c)]);
  expect(animatedPropsOf(arc).strokeDashoffset).toBeCloseTo(0); // from = 1: full ring

  await settle();
  expect(animatedPropsOf(arc).strokeDashoffset).toBeCloseTo(c * 0.75); // a quarter filled
});

test('RefillRing animates again when progress changes', async () => {
  const c = 2 * Math.PI * ((64 - 5) / 2);
  const { rerender } = await render(<RefillRing progress={0.5} color={colors.onRoute} />);
  await settle();
  expect(animatedPropsOf(screen.getByTestId('refill-arc')).strokeDashoffset).toBeCloseTo(c * 0.5);
  await rerender(<RefillRing progress={1} color={colors.onRoute} />);
  await settle();
  expect(animatedPropsOf(screen.getByTestId('refill-arc')).strokeDashoffset).toBeCloseTo(0);
});
