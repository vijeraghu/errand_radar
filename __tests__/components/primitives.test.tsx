import { fireEvent, screen } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { StyleSheet } from 'react-native';

import { mockRouter, renderWithState } from '../../test/test-utils';
import {
  AddField, AppText, Card, Chip, DayMeter, PillButton, PlaceIcon, ProductImage, RefillRing, RouteStrip, Screen,
  SectionLabel, StatTile, StatusChip, Toggle, TopBar,
} from '@/components';
import { buttonHeight, colors, elevation, radii, type, uiType } from '@/theme/tokens';

beforeEach(() => jest.clearAllMocks());

describe('AppText', () => {
  test('defaults to body text', async () => {
    await renderWithState(<AppText>Hello</AppText>);
    expect(screen.getByText('Hello')).toHaveStyle(type.body);
  });

  test('takes a variant and a colour', async () => {
    await renderWithState(<AppText variant="label" color={colors.ink}>Walking</AppText>);
    expect(screen.getByText('Walking')).toHaveStyle({ ...type.label, color: colors.ink });
  });
});

describe('PillButton', () => {
  test('calls onPress', async () => {
    const onPress = jest.fn();
    await renderWithState(<PillButton label="I'll pick it up" onPress={onPress} />);
    await fireEvent.press(screen.getByText("I'll pick it up"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('primary is a 56px coral pill with ink text', async () => {
    await renderWithState(<PillButton label="I'll pick it up" onPress={() => {}} />);
    expect(screen.getByRole('button', { name: "I'll pick it up" })).toHaveStyle({
      height: buttonHeight, borderRadius: radii.pill, backgroundColor: colors.accent, ...elevation.raised,
    });
    expect(screen.getByText("I'll pick it up")).toHaveStyle({ ...type.button, color: colors.ink });
  });

  test('secondary is white and raised; quiet is outlined', async () => {
    await renderWithState(
      <>
        <PillButton label="Not today" variant="secondary" onPress={() => {}} />
        <PillButton label="Never suggest" variant="quiet" onPress={() => {}} />
      </>,
    );
    expect(screen.getByRole('button', { name: 'Not today' })).toHaveStyle({ backgroundColor: colors.card, ...elevation.raised });
    expect(screen.getByRole('button', { name: 'Never suggest' })).toHaveStyle({ borderWidth: 1, borderColor: colors.hairline });
  });

  test('only the primary button gives a haptic tap', async () => {
    const haptic = jest.spyOn(Haptics, 'impactAsync');
    await renderWithState(
      <>
        <PillButton label="Go" onPress={() => {}} />
        <PillButton label="Later" variant="secondary" onPress={() => {}} />
      </>,
    );
    await fireEvent.press(screen.getByText('Later'));
    expect(haptic).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByText('Go'));
    expect(haptic).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Light);
  });

  test('a disabled button does nothing', async () => {
    const onPress = jest.fn();
    await renderWithState(<PillButton label="Go" onPress={onPress} disabled />);
    expect(screen.getByRole('button', { name: 'Go' })).toBeDisabled();
    await fireEvent.press(screen.getByText('Go'));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('Card', () => {
  test('defaults to a raised white card with radius 24 and padding 20', async () => {
    await renderWithState(<Card testID="card"><AppText>in</AppText></Card>);
    expect(screen.getByTestId('card')).toHaveStyle({
      backgroundColor: colors.card, borderRadius: radii.card, padding: 20, ...elevation.raised,
    });
  });

  test('takes a tint, level, radius and padding', async () => {
    await renderWithState(<Card testID="hero" tint="#FDECEA" level="flat" radius={radii.hero} padding={24}><AppText>in</AppText></Card>);
    expect(screen.getByTestId('hero')).toHaveStyle({ backgroundColor: '#FDECEA', borderRadius: radii.hero, padding: 24 });
    expect(screen.getByTestId('hero')).not.toHaveStyle(elevation.raised);
  });
});

describe('Chip', () => {
  test('a white pill with a dot and an ink label', async () => {
    await renderWithState(<Chip label="On your route" dotColor={colors.onRoute} />);
    expect(screen.getByText('On your route')).toHaveStyle(uiType.chip);
    expect(screen.getByTestId('chip')).toHaveStyle({ height: 28, borderRadius: radii.pill, backgroundColor: colors.card });
    expect(screen.getByTestId('chip-dot')).toHaveStyle({ width: 8, height: 8, backgroundColor: colors.onRoute });
  });

  test('frost and outline tones; no dot unless given', async () => {
    await renderWithState(
      <>
        <Chip label="Diet Coke" tone="frost" />
        <Chip label="Off" tone="outline" />
      </>,
    );
    const [frost, outline] = screen.getAllByTestId('chip');
    expect(frost).toHaveStyle({ backgroundColor: colors.frost, borderColor: colors.frostBorder });
    expect(outline).toHaveStyle({ borderColor: colors.hairline, borderWidth: 1 });
    expect(screen.queryByTestId('chip-dot')).not.toBeOnTheScreen();
  });
});

describe('StatusChip', () => {
  test('uses spec wording and the status colour', async () => {
    await renderWithState(<StatusChip status="due-soon" />);
    expect(screen.getByText('Due soon')).toBeOnTheScreen();
    expect(screen.getByTestId('chip-dot')).toHaveStyle({ backgroundColor: colors.dueSoon });
  });
});

describe('product and place images', () => {
  test('ProductImage shows the 3D product at the given size', async () => {
    await renderWithState(<ProductImage kind="drink" size={148} testID="product" />);
    expect(screen.getByTestId('product')).toHaveStyle({ width: 148, height: 148 });
    expect(screen.getByTestId('product')).toHaveProp('contentFit', 'contain');
  });

  test('PlaceIcon shows the 3D place at the given size', async () => {
    await renderWithState(<PlaceIcon name="shop" size={32} testID="place" />);
    expect(screen.getByTestId('place')).toHaveStyle({ width: 32, height: 32 });
  });
});

describe('DayMeter (C6)', () => {
  const colorsOf = (id: string) =>
    screen.getAllByTestId(id).map((s) => StyleSheet.flatten(s.props.style).backgroundColor);

  test('fills one segment per day', async () => {
    await renderWithState(<DayMeter days={4} usual={5} />);
    expect(screen.getAllByTestId('meter-on')).toHaveLength(4);
    expect(screen.getAllByTestId('meter-off')).toHaveLength(2);
    expect(colorsOf('meter-on')).toEqual(Array(4).fill(colors.ink));
    expect(colorsOf('meter-off')).toEqual(Array(2).fill(colors.track));
  });

  test('days past the usual gap are coral: Diet Coke shows 5 ink + 1 coral', async () => {
    await renderWithState(<DayMeter days={6} usual={5} />);
    expect(colorsOf('meter-on')).toEqual([...Array(5).fill(colors.ink), colors.runningLow]);
    expect(screen.queryAllByTestId('meter-off')).toHaveLength(0);
  });

  test('with no usual gap every filled segment is ink; total is configurable', async () => {
    await renderWithState(<DayMeter days={3} usual={null} total={4} />);
    expect(colorsOf('meter-on')).toEqual(Array(3).fill(colors.ink));
    expect(screen.getAllByTestId('meter-off')).toHaveLength(1);
  });

  test('reports days as a progress value', async () => {
    await renderWithState(<DayMeter days={6} usual={5} />);
    expect(screen.getByRole('progressbar')).toHaveAccessibilityValue({ min: 0, max: 6, now: 6 });
  });
});

describe('RouteStrip (C8)', () => {
  test('labels every stop', async () => {
    await renderWithState(<RouteStrip from="Office" to="Home" youAt={0.36} shopAt={0.43} shopName="Village Hyper Market" />);
    for (const t of ['Office', 'You', 'Village Hyper Market', 'Home']) expect(screen.getByText(t)).toBeOnTheScreen();
  });

  test('draws the walked part solid blue and the part ahead dashed, with svg lines', async () => {
    await renderWithState(<RouteStrip from="Office" to="Home" youAt={0.36} shopAt={0.43} shopName="Village Hyper Market" />);
    const walked = screen.getByTestId('route-walked');
    const ahead = screen.getByTestId('route-ahead');
    expect(walked.type).toBe('RNSVGLine');
    expect(walked.props).toMatchObject({ x1: '0%', x2: '36%' });
    expect(walked.props.strokeDasharray).toBeUndefined();
    expect(ahead.type).toBe('RNSVGLine');
    expect(ahead.props).toMatchObject({ x1: '36%', x2: '100%' });
    expect(ahead.props.strokeDasharray).toBeDefined();
  });

  test('places You and the shop pin along the route', async () => {
    await renderWithState(<RouteStrip from="Office" to="Home" youAt={0.36} shopAt={0.43} shopName="Village Hyper Market" />);
    expect(screen.getByTestId('route-you')).toHaveStyle({ left: '36%', backgroundColor: colors.you });
    expect(screen.getByTestId('route-shop')).toHaveStyle({ left: '43%' });
  });
});

describe('Toggle', () => {
  test('flips', async () => {
    const onChange = jest.fn();
    await renderWithState(<Toggle value={false} onValueChange={onChange} accessibilityLabel="Quiet hours" />);
    await fireEvent.press(screen.getByRole('switch'));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  test('exposes its state as checked, green when on and a visible grey when off (C7)', async () => {
    await renderWithState(
      <>
        <Toggle value onValueChange={() => {}} accessibilityLabel="One nudge per walk" />
        <Toggle value={false} onValueChange={() => {}} accessibilityLabel="Quiet hours" />
      </>,
    );
    const on = screen.getByRole('switch', { name: 'One nudge per walk' });
    const off = screen.getByRole('switch', { name: 'Quiet hours' });
    expect(on).toBeChecked();
    expect(on.props.accessibilityState).toEqual({ checked: true });
    expect(off).not.toBeChecked();
    expect(on).toHaveStyle({ width: 52, height: 32, backgroundColor: colors.onRoute });
    expect(off).toHaveStyle({ backgroundColor: colors.trackStrong });
  });
});

describe('RefillRing', () => {
  test('renders its children', async () => {
    await renderWithState(<RefillRing progress={0.5} color="#1F8A5B"><AppText>inside</AppText></RefillRing>);
    expect(screen.getByText('inside')).toBeOnTheScreen();
  });

  test('reports its progress and has round caps in the status colour', async () => {
    await renderWithState(<RefillRing progress={0.5} color={colors.onRoute} size={88} stroke={7} />);
    expect(screen.getByRole('progressbar')).toHaveAccessibilityValue({ min: 0, max: 100, now: 50 });
    expect(screen.getByTestId('refill-ring')).toHaveStyle({ width: 88, height: 88 });
    expect(screen.getByTestId('refill-arc').props).toMatchObject({ strokeWidth: 7, strokeLinecap: 1 });
  });
});

describe('StatTile (C5)', () => {
  test('shows a big value over a caption', async () => {
    await renderWithState(<StatTile value="₹60" caption="fees avoided" />);
    expect(screen.getByText('₹60')).toHaveStyle(type.title);
    expect(screen.getByText('fees avoided')).toHaveStyle(type.small);
  });
});

describe('AddField (C5)', () => {
  test('adds the trimmed text on the button and clears', async () => {
    const onAdd = jest.fn();
    await renderWithState(<AddField onAdd={onAdd} />);
    const input = screen.getByPlaceholderText('Add something to buy…');
    await fireEvent.changeText(input, '  Dish soap ');
    await fireEvent.press(screen.getByRole('button', { name: 'Add to list' }));
    expect(onAdd).toHaveBeenCalledWith('Dish soap');
    expect(input).toHaveDisplayValue('');
  });

  test('adds on keyboard submit too', async () => {
    const onAdd = jest.fn();
    await renderWithState(<AddField onAdd={onAdd} placeholder="Anything else?" />);
    const input = screen.getByPlaceholderText('Anything else?');
    await fireEvent.changeText(input, 'Bulbs');
    await fireEvent(input, 'submitEditing');
    expect(onAdd).toHaveBeenCalledWith('Bulbs');
  });

  test('ignores an empty entry', async () => {
    const onAdd = jest.fn();
    await renderWithState(<AddField onAdd={onAdd} />);
    await fireEvent.changeText(screen.getByPlaceholderText('Add something to buy…'), '   ');
    await fireEvent.press(screen.getByRole('button', { name: 'Add to list' }));
    expect(onAdd).not.toHaveBeenCalled();
  });
});

describe('SectionLabel', () => {
  test('is an uppercase label with section spacing', async () => {
    await renderWithState(<SectionLabel>Routes it learned</SectionLabel>);
    expect(screen.getByText('Routes it learned')).toHaveStyle({ ...type.label, marginTop: 28, marginBottom: 10 });
  });
});

describe('TopBar', () => {
  test('goes back with the router by default', async () => {
    await renderWithState(<TopBar title="Small wins" />);
    expect(screen.getByText('Small wins')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    expect(mockRouter.back).toHaveBeenCalledTimes(1);
  });

  test('uses onBack when given', async () => {
    const onBack = jest.fn();
    await renderWithState(<TopBar onBack={onBack} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(mockRouter.back).not.toHaveBeenCalled();
  });
});

describe('Screen (C4)', () => {
  // test-utils safe-area insets: top 24, bottom 16
  test('scrolls on ivory, keeps taps while the keyboard is up, pads below the status bar', async () => {
    await renderWithState(<Screen testID="screen"><AppText>child</AppText></Screen>);
    const scroll = screen.getByTestId('screen');
    expect(scroll).toHaveStyle({ backgroundColor: colors.background });
    expect(scroll).toHaveProp('keyboardShouldPersistTaps', 'handled');
    expect(StyleSheet.flatten(scroll.props.contentContainerStyle)).toMatchObject({
      paddingTop: 36, paddingHorizontal: 20, paddingBottom: 32,
    });
    expect(screen.getByText('child')).toBeOnTheScreen();
  });

  test('adds the bottom inset on stack screens (edgeBottom)', async () => {
    await renderWithState(<Screen testID="screen" edgeBottom><AppText>child</AppText></Screen>);
    expect(StyleSheet.flatten(screen.getByTestId('screen').props.contentContainerStyle)).toMatchObject({ paddingBottom: 48 });
  });

  test('can render without scrolling', async () => {
    await renderWithState(<Screen testID="screen" scroll={false}><AppText>child</AppText></Screen>);
    expect(screen.getByTestId('screen')).toHaveStyle({ flex: 1, backgroundColor: colors.background, paddingTop: 36 });
    expect(screen.getByTestId('screen')).not.toHaveProp('keyboardShouldPersistTaps');
  });
});
