import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ButterflyLoader } from '@/src/components/ButterflyLoader';
import { useTheme } from '@/src/hooks/useTheme';
import { useThemedStyles } from '@/src/hooks/useThemedStyles';
import type { AppTheme } from '@/src/lib/themeStore';
import { useAuthStore } from '@/src/lib/authStore';
import { borderRadius, spacing } from '@/src/theme';

export default function AdminAccessScreen() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const signIn = useAuthStore((state) => state.signIn);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      await signIn(email.trim(), password);
      const profile = useAuthStore.getState().profile;
      if (!profile || !['ADMIN', 'SUPER_ADMIN'].includes(profile.role)) {
        await useAuthStore.getState().signOut();
        throw new Error('This sign-in is for app administrators only.');
      }
      router.replace('/(admin)');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.container}>
      <Pressable onPress={() => router.back()} style={styles.back}><Ionicons name="arrow-back" size={22} color={colors.text} /><Text style={styles.backText}>Back</Text></Pressable>
      <View style={styles.card}>
        <Ionicons name="shield-checkmark-outline" size={42} color={colors.primary} />
        <Text style={styles.title}>Administrator sign in</Text>
        <Text style={styles.caption}>Use your designated admin account credentials.</Text>
        {!!error && <Text style={styles.error}>{error}</Text>}
        <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="Admin email" autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
        <TextInput style={styles.input} value={password} onChangeText={setPassword} placeholder="Password" secureTextEntry autoComplete="password" />
        <Pressable style={styles.button} onPress={submit} disabled={busy || !email || !password}>
          {busy ? <ButterflyLoader color={colors.white} /> : <Text style={styles.buttonText}>Sign in</Text>}
        </Pressable>
      </View>
    </View>
  );
}

const createStyles = (theme: AppTheme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background, padding: spacing.md, justifyContent: 'center' },
  back: { position: 'absolute', top: spacing.xl, left: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  backText: { color: theme.colors.text, fontSize: 15 },
  card: { padding: spacing.lg, backgroundColor: theme.colors.surface, borderRadius: borderRadius.lg, gap: spacing.md },
  title: { ...theme.typography.heading }, caption: { ...theme.typography.caption },
  input: { borderWidth: 1, borderColor: theme.colors.border, borderRadius: borderRadius.md, padding: spacing.md, color: theme.colors.text },
  button: { backgroundColor: theme.colors.primary, alignItems: 'center', padding: spacing.md, borderRadius: borderRadius.md },
  buttonText: { color: theme.colors.white, fontWeight: '700' }, error: { color: theme.colors.error },
});
