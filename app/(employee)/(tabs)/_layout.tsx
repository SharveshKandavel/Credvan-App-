import { Tabs } from 'expo-router';

import { TabBar } from '@/components/TabBar';

/** The five Figma tabs: Home, Shifts, Transfer, Activity, Settings. */
export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="home" />
      <Tabs.Screen name="shifts" />
      <Tabs.Screen name="transfer" />
      <Tabs.Screen name="activity" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}
