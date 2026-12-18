import { Redirect, Stack } from 'expo-router';

import { useLogoHeaderOptions } from '@/src/hooks/useLogoHeaderOptions';
import { getRoleHomeRoute } from '@/src/lib/auth';
import { useAuthStore } from '@/src/lib/authStore';

export default function AdminLayout() {
  const headerOptions = useLogoHeaderOptions('Admin');
  const videoHeaderOptions = useLogoHeaderOptions('Video studio');
  const { user, profile, isAuthLoading } = useAuthStore();

  if (!isAuthLoading && !user) return <Redirect href="/login" />;
  if (!isAuthLoading && user && !profile) return <Redirect href="/login" />;
  if (!isAuthLoading && profile && !['ADMIN', 'SUPER_ADMIN'].includes(profile.role)) {
    return <Redirect href={getRoleHomeRoute(profile.role)} />;
  }

  return (
    <Stack screenOptions={{ ...headerOptions, animation: 'fade_from_bottom', animationDuration: 260, animationMatchesGesture: true }}>
      <Stack.Screen name="index" options={{ title: 'Admin' }} />
      <Stack.Screen name="students" options={{ title: 'Students' }} />
      <Stack.Screen name="event-approvals" options={{ title: 'Event approvals' }} />
      <Stack.Screen name="video-studio" options={videoHeaderOptions} />
      <Stack.Screen name="challenge-studio" options={{ title: 'Challenge studio' }} />
    </Stack>
  );
}
