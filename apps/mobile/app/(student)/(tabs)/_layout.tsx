import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { View } from 'react-native';

import { StudentScreenHeader } from '@/src/components/StudentScreenHeader';
import { useTheme } from '@/src/hooks/useTheme';
import { useNavigationTheme } from '@/src/hooks/useNavigationTheme';

export default function StudentTabLayout() {
  const nav = useNavigationTheme();
  const { colors } = useTheme();
  const pageBackground = colors.background;
  const tabIcon = (name: keyof typeof Ionicons.glyphMap) => ({ color, focused }: { color: string; focused: boolean }) => (
    <Ionicons name={focused ? name : `${name}-outline` as keyof typeof Ionicons.glyphMap} size={25} color={color} />
  );

  return (
    <View style={{ flex: 1 }}>
      <StudentScreenHeader />
      <Tabs
        screenOptions={{
          ...nav,
          headerShown: false,
          tabBarShowLabel: false,
          tabBarActiveTintColor: '#000000',
          tabBarInactiveTintColor: '#262626',
          tabBarActiveBackgroundColor: 'transparent',
          tabBarItemStyle: { borderRadius: 0, marginHorizontal: 0, marginVertical: 0 },
          animation: 'shift',
          transitionSpec: { animation: 'timing', config: { duration: 230 } },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{ title: 'Home', sceneStyle: { backgroundColor: pageBackground }, tabBarIcon: tabIcon('home') }}
        />
        <Tabs.Screen
          name="events"
          options={{ title: 'Events', sceneStyle: { backgroundColor: pageBackground }, tabBarIcon: tabIcon('calendar') }}
        />
        <Tabs.Screen
          name="competitions"
          options={{ title: 'Compete', sceneStyle: { backgroundColor: pageBackground }, tabBarIcon: tabIcon('trophy') }}
        />
        <Tabs.Screen
          name="search"
          options={{ title: 'Search', sceneStyle: { backgroundColor: pageBackground }, tabBarIcon: tabIcon('search') }}
        />
        <Tabs.Screen
          name="tools"
          options={{ title: 'Tools', sceneStyle: { backgroundColor: pageBackground }, tabBarIcon: tabIcon('briefcase') }}
        />
        <Tabs.Screen
          name="videos"
          options={{ title: 'Videos', sceneStyle: { backgroundColor: '#080808' }, tabBarIcon: tabIcon('play-circle') }}
        />
      </Tabs>
    </View>
  );
}
