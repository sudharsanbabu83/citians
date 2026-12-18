import { useEffect, useState } from 'react';
import { Alert, AppState, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuthStore } from '@/src/lib/authStore';
import { today, useFocusStreak, visibleStreak } from '@/src/lib/focusStreak';
import { pinStreakWidget, syncStreakWidget, widgetAvailable } from '@/src/lib/streakWidget';

export function FocusStreak() {
  const uid = useAuthStore(state => state.user?.uid);
  const progress = useFocusStreak(state => uid ? state.users[uid] : undefined);
  const [day, setDay] = useState(today);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const days = visibleStreak(progress, day);
  const done = progress?.lastDay === day;
  useEffect(() => {
    const update = () => setDay(today());
    const timer = setInterval(update, 30_000);
    const subscription = AppState.addEventListener('change', update);
    return () => { clearInterval(timer); subscription.remove(); };
  }, []);
  useEffect(() => {
    void syncStreakWidget(days, done).catch(() => undefined);
  }, [days, done, uid]);
  useEffect(() => {
    setOpen(widgetAvailable && !!uid && days > 0 && !progress?.dismissed);
  }, [days, progress?.dismissed, uid]);
  function dismiss() {
    if (uid) useFocusStreak.getState().dismiss(uid);
    setOpen(false);
  }
  async function add() {
    setBusy(true);
    try {
      if (await pinStreakWidget()) dismiss();
      else Alert.alert('Add from your home screen', 'Touch and hold your home screen, choose Widgets, then Citians Streak.');
    } catch {
      Alert.alert('Couldn’t open widget setup', 'Try again, or add Citians Streak from your home screen’s Widgets menu.');
    } finally { setBusy(false); }
  }
  if (!uid) return null;
  return <>
    <Pressable style={s.card} onPress={() => setOpen(true)} accessibilityRole="button" accessibilityLabel="View your consistency streak">
      <Text style={s.title}>🔥 {days} {days === 1 ? 'day' : 'days'} of consistency</Text>
      <Text style={s.copy}>{done ? 'Today is done. See you tomorrow.' : 'Finish a Logic Lab challenge or an AlgoMaster practice lesson.'}</Text>
    </Pressable>
    <Modal visible={open} transparent animationType="slide" onRequestClose={dismiss}>
      <View style={s.overlay}><View style={s.sheet}>
        <View style={s.preview}><Text style={s.number}>🔥 {days}</Text><Text style={s.title}>Citians streak</Text></View>
        <Text style={s.heading}>Keep your progress in sight</Text>
        <Text style={s.copy}>Complete a Logic Lab challenge or an AlgoMaster practice lesson each day. Your streak follows your Citians account.</Text>
        {widgetAvailable ? <Pressable disabled={busy} style={s.button} onPress={() => void add()} accessibilityRole="button">
          <Text>{busy ? 'Opening setup…' : 'Add widget'}</Text>
        </Pressable> : <Text style={s.copy}>The home-screen widget is available in the Android APK.</Text>}
        <Pressable disabled={busy} onPress={dismiss} style={s.button} accessibilityRole="button"><Text>Not now</Text></Pressable>
      </View></View>
    </Modal>
  </>;
}
const s = StyleSheet.create({
  card: { backgroundColor: '#001861', borderRadius: 16, padding: 16, marginBottom: 14, gap: 5 },
  title: { color: '#FFD35A', fontSize: 18, fontWeight: '800' },
  copy: { color: '#DEE5FF', fontSize: 14, lineHeight: 21, textAlign: 'center' },
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#00000099' },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: '#00133D', padding: 28, paddingBottom: 42, gap: 20 },
  preview: { alignSelf: 'center', alignItems: 'center', padding: 24, borderRadius: 24, backgroundColor: '#001861' },
  number: { fontSize: 42, color: '#FFFFFF', fontWeight: '900' },
  heading: { color: '#FFFFFF', textAlign: 'center', fontSize: 26, fontWeight: '800' },
  button: { minHeight: 48, backgroundColor: '#FFD35A', borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
});
