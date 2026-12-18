import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, Share } from 'react-native';
import { httpsCallable } from 'firebase/functions';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, functions } from '@/src/config/firebase';
import { useAuthStore } from '@/src/lib/authStore';
import { command } from './store';

type Room = { goal: string; memberIds: string[]; names: Record<string, string>; deadline: number | null; ended: boolean; hostId: string };
export function Rooms() {
  const uid = useAuthStore(state => state.user?.uid);
  const [code, setCode] = useState('');
  const [joined, setJoined] = useState('');
  const [goal, setGoal] = useState('');
  const [room, setRoom] = useState<Room>();
  const [error, setError] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [offset, setOffset] = useState(0);
  const act = async (action: string) => {
    setBusy(true); setError('');
    try {
      const response = await httpsCallable<object, { code: string; serverTime: number }>(functions, 'focusRoom')({ action, code: joined || code, goal, minutes: 25, consent });
      setOffset(response.data.serverTime - Date.now());
      setJoined(action === 'leave' ? '' : response.data.code);
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not reach the room.'); }
    finally { setBusy(false); }
  };
  useEffect(() => {
    if (!joined) { setRoom(undefined); return; }
    return onSnapshot(doc(db, 'focusRooms', joined), snapshot => setRoom(snapshot.data() as Room),
      () => { setRoom(undefined); setError('Room unavailable or disconnected. Your private timer can continue.'); });
  }, [joined]);
  const button = (label: string, onPress: () => void) => <Pressable disabled={busy} accessibilityRole="button" onPress={onPress} style={{ minHeight: 48, padding: 12, backgroundColor: '#EDE9FE', borderRadius: 12, marginVertical: 4 }}><Text style={{ color: '#4C1D95' }}>{label}</Text></Pressable>;
  return <View style={{ padding: 20, backgroundColor: '#FFFFFF', borderRadius: 20, gap: 12 }}>
    <Text style={{ color: '#102319', fontSize: 22, fontWeight: '700' }}>Focus with your people</Text>
    {!!error && <Text style={{ color: '#B91C1C' }}>{error}</Text>}
    {!joined ? <>
      {button(consent ? '✓ Share my name with room members' : 'Allow sharing my name with room members', () => setConsent(!consent))}
      <TextInput accessibilityLabel="Team goal" placeholder="Your team’s goal" value={goal} onChangeText={setGoal} style={{ minHeight: 48, color: '#102319' }} />
      {button('Create private room', () => void act('create'))}
      <TextInput accessibilityLabel="Room invite code" placeholder="Invite code" value={code} onChangeText={setCode} autoCapitalize="characters" style={{ minHeight: 48, color: '#102319' }} />
      {button('Join by invite', () => void act('join'))}
    </> : <>
      <Text style={{ color: '#102319' }}>{room?.goal ?? 'Connecting…'} · {joined}</Text>
      {Object.entries(room?.names ?? {}).map(([id, name]) => <Text key={id} style={{ color: '#102319' }}>{name}</Text>)}
      {button('Share invite code', () => void Share.share({ message: `Join my Citians Focus room with code ${joined}` }))}
      {room?.hostId === uid && button('Start a 25-minute room round', () => void act('start'))}
      {room?.deadline && !room.ended ? button('Join the remaining round on my phone', () => {
        const minutes = (room.deadline! - Date.now() - offset) / 60000;
        if (minutes < 1) { setError('This round is ending. Start a private session or wait for the host.'); return; }
        void command(uid!, 'start', { goal: room.goal, mode: 'countdown', minutes, rounds: 1, breakMinutes: 5, autoAdvance: false, intensity: 'light', packages: [] }).catch(e => setError(e.message));
      }) : <Text style={{ color: '#102319' }}>{room?.ended ? 'Room ended' : 'Waiting for the host'}</Text>}
      {button('Leave room and keep my private timer', () => void act('leave'))}
    </>}
  </View>;
}
