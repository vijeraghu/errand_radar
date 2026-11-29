import { Tabs } from 'expo-router/js-tabs';

import { TabBar, TabIcon } from '@/components';
import { colors } from '@/theme/tokens';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}>
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: ({ color }) => <TabIcon name="today" color={color} /> }} />
      <Tabs.Screen name="list" options={{ title: 'My list', tabBarIcon: ({ color }) => <TabIcon name="list" color={color} /> }} />
      <Tabs.Screen name="finds" options={{ title: 'Finds', tabBarIcon: ({ color }) => <TabIcon name="finds" color={color} /> }} />
      <Tabs.Screen name="places" options={{ title: 'Places', tabBarIcon: ({ color }) => <TabIcon name="places" color={color} /> }} />
    </Tabs>
  );
}
