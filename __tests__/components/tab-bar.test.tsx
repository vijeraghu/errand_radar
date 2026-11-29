import { fireEvent, screen } from '@testing-library/react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';

import { renderWithState } from '../../test/test-utils';
import { TabBar, TabIcon, type TabIconName } from '@/components';
import { colors, radii, uiType } from '@/theme/tokens';

const tabs: { name: string; title: string; icon: TabIconName }[] = [
  { name: 'index', title: 'Today', icon: 'today' },
  { name: 'list', title: 'My list', icon: 'list' },
  { name: 'finds', title: 'Finds', icon: 'finds' },
  { name: 'places', title: 'Places', icon: 'places' },
];

function makeProps(index = 0, defaultPrevented = false) {
  const emit = jest.fn(() => ({ defaultPrevented }));
  const navigateToTab = jest.fn();
  const tabBarIcon = jest.fn(({ color }: { color: string }) => <TabIcon name="today" color={color} />);
  const props = {
    state: { index, routes: tabs.map((t) => ({ key: `${t.name}-key`, name: t.name })) },
    descriptors: Object.fromEntries(
      tabs.map((t) => [`${t.name}-key`, { options: { title: t.title, tabBarIcon } }]),
    ),
    emitter: { emit },
    navigateToTab,
    insets: { top: 0, right: 0, bottom: 16, left: 0 },
  } as unknown as BottomTabBarProps;
  return { props, emit, navigateToTab, tabBarIcon };
}

test('shows the four tabs in order', async () => {
  await renderWithState(<TabBar {...makeProps().props} />);
  const names = screen.getAllByRole('tab').map((t) => t.props.accessibilityLabel);
  expect(names).toEqual(['Today', 'My list', 'Finds', 'Places']);
  for (const t of tabs) expect(screen.getByText(t.title)).toHaveStyle({ fontFamily: uiType.tab.fontFamily, fontSize: 12 });
});

test('is a white bar with a hairline top border above the bottom inset', async () => {
  await renderWithState(<TabBar {...makeProps().props} />);
  // the tablist container is not itself an accessibility element (that would hide the tabs), so query by testID
  const bar = screen.getByTestId('tab-bar');
  expect(bar).toHaveProp('accessibilityRole', 'tablist');
  expect(bar).toHaveStyle({
    backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.hairline, paddingBottom: 16 + 8,
  });
});

test('marks the focused tab: selected, ink label, pill indicator, ink icon', async () => {
  const { props, tabBarIcon } = makeProps(1);
  await renderWithState(<TabBar {...props} />);
  expect(screen.getByRole('tab', { name: 'My list' })).toBeSelected();
  expect(screen.getByRole('tab', { name: 'Today' })).not.toBeSelected();
  expect(screen.getByText('My list')).toHaveStyle({ color: colors.ink });
  expect(screen.getByText('Today')).toHaveStyle({ color: colors.muted });
  const indicators = screen.getAllByTestId('tab-indicator');
  expect(indicators).toHaveLength(1);
  expect(indicators[0]).toHaveStyle({ width: 56, height: 32, borderRadius: radii.pill, backgroundColor: colors.background });
  expect(tabBarIcon).toHaveBeenCalledWith(expect.objectContaining({ focused: true, color: colors.ink }));
  expect(tabBarIcon).toHaveBeenCalledWith(expect.objectContaining({ focused: false, color: colors.muted }));
});

test('pressing another tab emits tabPress and navigates to it (C3)', async () => {
  const { props, emit, navigateToTab } = makeProps(0);
  await renderWithState(<TabBar {...props} />);
  await fireEvent.press(screen.getByRole('tab', { name: 'My list' }));
  expect(emit).toHaveBeenCalledWith({ type: 'tabPress', target: 'list-key', canPreventDefault: true });
  expect(navigateToTab).toHaveBeenCalledWith('list-key');
});

test('pressing the focused tab does not navigate', async () => {
  const { props, emit, navigateToTab } = makeProps(0);
  await renderWithState(<TabBar {...props} />);
  await fireEvent.press(screen.getByRole('tab', { name: 'Today' }));
  expect(emit).toHaveBeenCalledWith(expect.objectContaining({ type: 'tabPress', target: 'index-key' }));
  expect(navigateToTab).not.toHaveBeenCalled();
});

test('a prevented tabPress does not navigate', async () => {
  const { props, navigateToTab } = makeProps(0, true);
  await renderWithState(<TabBar {...props} />);
  await fireEvent.press(screen.getByRole('tab', { name: 'Finds' }));
  expect(navigateToTab).not.toHaveBeenCalled();
});

test('long press emits tabLongPress', async () => {
  const { props, emit } = makeProps(0);
  await renderWithState(<TabBar {...props} />);
  await fireEvent(screen.getByRole('tab', { name: 'Places' }), 'longPress');
  expect(emit).toHaveBeenCalledWith({ type: 'tabLongPress', target: 'places-key' });
});

test('every tab icon renders at its size', async () => {
  await renderWithState(
    <>
      {tabs.map((t) => (
        <TabIcon key={t.icon} name={t.icon} color={colors.ink} size={26} />
      ))}
    </>,
  );
  for (const t of tabs) expect(screen.getByTestId(`tab-icon-${t.icon}`)).toBeOnTheScreen();
});
