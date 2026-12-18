import { Ionicons } from '@expo/vector-icons';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ButterflyLoader } from '@/src/components/ButterflyLoader';
import type { User } from '@campusflow/shared';
import { COLLECTIONS } from '@campusflow/shared';
import { db, deleteStudentAccountCallable, setUserAccountStatusCallable } from '@/src/config/firebase';
import { useTheme } from '@/src/hooks/useTheme';
import { useThemedStyles } from '@/src/hooks/useThemedStyles';
import type { AppTheme } from '@/src/lib/themeStore';
import { borderRadius, spacing } from '@/src/theme';

type StudentRow = User & { id: string };
export default function AdminStudentsScreen() {
  const { colors } = useTheme(); const styles = useThemedStyles(createStyles);
  const [rows, setRows] = useState<StudentRow[]>([]); const [loading, setLoading] = useState(true); const [refreshing, setRefreshing] = useState(false); const [error, setError] = useState('');
  const load = useCallback(async () => {
    try { setError(''); const snap = await getDocs(query(collection(db, COLLECTIONS.USERS), where('role', '==', 'STUDENT'))); setRows(snap.docs.map((d) => ({ ...(d.data() as User), id: d.id })).sort((a,b) => a.name.localeCompare(b.name))); }
    catch { setError('Could not load student accounts.'); } finally { setLoading(false); setRefreshing(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  const confirmStatus = (student: StudentRow) => Alert.alert(student.isActive ? 'Deactivate student?' : 'Reactivate student?', `${student.name} will ${student.isActive ? 'lose' : 'regain'} access to the app.`, [
    { text: 'Cancel', style: 'cancel' }, { text: student.isActive ? 'Deactivate' : 'Reactivate', style: student.isActive ? 'destructive' : 'default', onPress: async () => { try { await setUserAccountStatusCallable({ userId: student.id, isActive: !student.isActive, reason: student.isActive ? 'Deactivated by app administrator' : 'Reactivated by app administrator' }); await load(); } catch { Alert.alert('Action failed', 'Could not update this account.'); } } },
  ]);
  const confirmDelete = (student: StudentRow) => Alert.alert('Permanently remove student?', `This deletes ${student.name}'s login and student profile. This cannot be undone.`, [
    { text: 'Cancel', style: 'cancel' }, { text: 'Remove', style: 'destructive', onPress: async () => { try { await deleteStudentAccountCallable({ userId: student.id, reason: 'Removed by app administrator' }); await load(); } catch { Alert.alert('Removal failed', 'Could not remove this student account.'); } } },
  ]);
  return <ScrollView style={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(); }} />} contentContainerStyle={styles.content}>
    <Text style={styles.title}>Student accounts</Text><Text style={styles.caption}>Deactivate access temporarily or permanently remove a student account.</Text>
    {loading ? <ButterflyLoader color={colors.primary} /> : error ? <Text style={styles.error}>{error}</Text> : rows.length === 0 ? <Text style={styles.caption}>No student accounts found.</Text> : rows.map((student) => <View key={student.id} style={styles.card}>
      <View style={styles.row}><View style={{ flex: 1 }}><Text style={styles.name}>{student.name}</Text><Text style={styles.email}>{student.email}</Text><Text style={[styles.status, student.isActive ? styles.active : styles.inactive]}>{student.isActive ? 'Active' : 'Inactive'}</Text></View></View>
      <View style={styles.actions}><Pressable onPress={() => confirmStatus(student)} style={styles.action}><Ionicons name={student.isActive ? 'pause-circle-outline' : 'play-circle-outline'} size={18} color={colors.primary} /><Text style={styles.actionText}>{student.isActive ? 'Deactivate' : 'Reactivate'}</Text></Pressable><Pressable onPress={() => confirmDelete(student)} style={styles.action}><Ionicons name="trash-outline" size={18} color={colors.error} /><Text style={[styles.actionText, { color: colors.error }]}>Remove</Text></Pressable></View>
    </View>)}
  </ScrollView>;
}
const createStyles = (t: AppTheme) => StyleSheet.create({ container:{flex:1,backgroundColor:t.colors.background},content:{padding:spacing.md,gap:spacing.md},title:{...t.typography.heading},caption:{...t.typography.caption},card:{backgroundColor:t.colors.surface,borderRadius:borderRadius.md,padding:spacing.md,gap:spacing.md},row:{flexDirection:'row'},name:{fontSize:16,fontWeight:'700',color:t.colors.text},email:{fontSize:13,color:t.colors.textMuted,marginTop:3},status:{fontSize:12,marginTop:6},active:{color:t.colors.success},inactive:{color:t.colors.error},actions:{flexDirection:'row',gap:spacing.lg,borderTopWidth:StyleSheet.hairlineWidth,borderColor:t.colors.border,paddingTop:spacing.sm},action:{flexDirection:'row',alignItems:'center',gap:spacing.xs},actionText:{color:t.colors.primary,fontWeight:'600'},error:{color:t.colors.error}});
