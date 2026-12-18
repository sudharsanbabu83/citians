import { Ionicons } from '@expo/vector-icons';
import { Redirect, router, type Href } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ButterflyLoader } from '@/src/components/ButterflyLoader';
import { useTheme } from '@/src/hooks/useTheme';
import { useThemedStyles } from '@/src/hooks/useThemedStyles';
import type { AppTheme } from '@/src/lib/themeStore';
import { useAuthStore } from '@/src/lib/authStore';
import { borderRadius, spacing } from '@/src/theme';
import { LogoutButton } from '@/src/components/LogoutButton';

const sections = [
  { title: 'Student accounts', subtitle: 'Review, deactivate, reactivate, or remove students', icon: 'people-outline' as const, route: '/(admin)/students' as Href },
  { title: 'Hosted event approvals', subtitle: 'Approve events before they appear to students', icon: 'calendar-outline' as const, route: '/(admin)/event-approvals' as Href },
  { title: 'Hackathons & competitions', subtitle: 'Add and manage listings for the campus', icon: 'trophy-outline' as const, route: '/(competitions-admin)/(tabs)' as Href },
  { title: 'Video studio', subtitle: 'Upload videos to the student feed', icon: 'videocam-outline' as const, route: '/(admin)/video-studio' as Href },
  { title: 'Challenge studio', subtitle: 'Write logic puzzles and choose which students see them', icon: 'bulb-outline' as const, route: '/(admin)/challenge-studio' as Href },
];

export default function AdminScreen() {
  const { colors } = useTheme(); const styles = useThemedStyles(createStyles);
  const { user, profile, isAuthLoading } = useAuthStore();
  if (isAuthLoading) return <View style={styles.center}><ButterflyLoader color={colors.primary} /></View>;
  if (!user) return <Redirect href="/login" />;
  if (!profile || !['ADMIN', 'SUPER_ADMIN'].includes(profile.role)) {
    if (profile?.role === 'COMPETITIONS_ADMIN') return <Redirect href="/(competitions-admin)/(tabs)" />;
    if (profile?.role === 'STUDENT') return <Redirect href="/(student)/(tabs)" />;
    if (profile?.role === 'HOD') return <Redirect href="/(hod)/(tabs)" />;
    return <Redirect href="/login" />;
  }
  return <ScrollView style={styles.container} contentContainerStyle={styles.content}>
    <Text style={styles.eyebrow}>CITIANS ADMIN</Text><Text style={styles.title}>App controls</Text><Text style={styles.caption}>Manage student access, hosted events, and competitions.</Text>
    {sections.map((item) => <Pressable key={item.title} style={styles.card} onPress={() => router.push(item.route)}><View style={styles.icon}><Ionicons name={item.icon} size={24} color={colors.primary} /></View><View style={styles.text}><Text style={styles.cardTitle}>{item.title}</Text><Text style={styles.cardCaption}>{item.subtitle}</Text></View><Ionicons name="chevron-forward" size={20} color={colors.textMuted} /></Pressable>)}
    <Text style={styles.signed}>Signed in as {profile.name} · {profile.email}</Text><LogoutButton />
  </ScrollView>;
}
const createStyles = (t: AppTheme) => StyleSheet.create({container:{flex:1,backgroundColor:t.colors.background},content:{padding:spacing.md,gap:spacing.md},center:{flex:1,alignItems:'center',justifyContent:'center'},eyebrow:{fontSize:12,fontWeight:'700',letterSpacing:1,color:t.colors.primary},title:{...t.typography.heading},caption:{...t.typography.caption,marginBottom:spacing.sm},card:{flexDirection:'row',alignItems:'center',gap:spacing.md,backgroundColor:t.colors.surface,borderRadius:borderRadius.md,padding:spacing.md,borderWidth:1,borderColor:t.colors.border},icon:{width:48,height:48,borderRadius:borderRadius.md,backgroundColor:t.colors.accentBg,alignItems:'center',justifyContent:'center'},text:{flex:1},cardTitle:{fontSize:16,fontWeight:'700',color:t.colors.text},cardCaption:{fontSize:12,color:t.colors.textMuted,marginTop:4},signed:{fontSize:12,color:t.colors.textMuted,marginTop:spacing.md}});
