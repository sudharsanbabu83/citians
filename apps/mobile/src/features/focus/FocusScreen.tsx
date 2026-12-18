import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { router, Stack, type Href } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, FlatList, Image, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '@/src/lib/authStore';
import { blockerNative } from './native';
import { dayLabels, makeRule, parseRules, ruleDescription, type BlockRule, type BlockerStatus, type InstalledApp } from './blocker';
import { focusStorage } from './storage';

const green = '#B9EF8B';
const steps = ['Choose apps', 'Make space', 'Set up access'];
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function Action({ label, onPress, muted = false, disabled = false }: { label: string; onPress: () => void; muted?: boolean; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
    style={[s.action, muted && s.secondary, disabled && { opacity: .45 }]}><Text style={[s.actionText, muted && { color: '#FFFFFF' }]}>{label}</Text></Pressable>;
}
function AppIcon({ app, size = 42 }: { app?: InstalledApp; size?: number }) {
  return app?.icon ? <Image source={{ uri: 'data:image/png;base64,' + app.icon }} style={{ width: size, height: size, borderRadius: 12 }} />
    : <View style={[s.icon, { width: size, height: size }]}><Ionicons name="apps-outline" size={size / 2} color={green} /></View>;
}
export default function FocusScreen() {
  const uid = useAuthStore(state => state.user?.uid);
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<BlockerStatus>();
  const [rules, setRules] = useState<BlockRule[]>([]);
  const [apps, setApps] = useState<InstalledApp[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [picker, setPicker] = useState(false);
  const [appsLoading, setAppsLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(-1);
  const [kind, setKind] = useState<BlockRule['kind']>('now');
  const [name, setName] = useState('A little room for me');
  const [minutes, setMinutes] = useState('30');
  const [time, setTime] = useState('19:00');
  const [date, setDate] = useState(today);
  const [days, setDays] = useState([1, 2, 3, 4, 5]);
  const [editing, setEditing] = useState<string>();
  const [nativePicker, setNativePicker] = useState<'time' | 'date'>();
  const [help, setHelp] = useState(false);
  const [disclosure, setDisclosure] = useState<'accessibility' | 'alarms'>();
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [confirm, setConfirm] = useState<{ title: string; body: string; action: () => Promise<void> }>();
  const owner = useRef(uid); owner.current = uid;
  const apply = useCallback((snapshot: BlockerStatus) => { setStatus(snapshot); setRules(parseRules(snapshot)); }, []);
  const refresh = useCallback(async () => {
    if (!blockerNative || !uid) return;
    const snapshot = await blockerNative.status();
    if (owner.current === uid) apply(snapshot);
  }, [uid, apply]);
  useEffect(() => {
    let alive = true;
    setReady(false); setStatus(undefined); setRules([]); setApps([]); setSelected([]);
    setStep(-1); setError(''); setNotice('');
    if (!uid || !blockerNative) { setReady(true); return; }
    void (async () => {
      try {
        const snapshot = await blockerNative!.activateOwner(uid);
        if (alive && owner.current === uid) apply(snapshot);
        const seen = await focusStorage.getItem('citians.blocker.welcome.' + uid);
        if (alive && owner.current === uid && !seen) setStep(0);
      } catch (e) { if (alive) setError(String((e as Error).message)); }
      finally { if (alive) setReady(true); }
    })();
    return () => { alive = false; };
  }, [uid, refresh]);
  useEffect(() => {
    if (!uid || !blockerNative) return;
    const check = () => { if (AppState.currentState === 'active') void refresh().catch(e => setError(e.message)); };
    const listener = AppState.addEventListener('change', state => { if (state === 'active') check(); });
    const interval = setInterval(check, 5000);
    return () => { listener.remove(); clearInterval(interval); };
  }, [uid, refresh]);
  async function run(work: () => Promise<void>) {
    if (busy) return;
    setBusy(true); setError(''); setNotice('');
    try { await work(); } catch (e) { setError((e as Error).message || 'Something went wrong. Check setup and try again.'); }
    finally { setBusy(false); }
  }
  async function openApps() {
    if (!blockerNative) return;
    setPicker(true); setAppsLoading(true);
    try { const list = await blockerNative.apps(); setApps(list); setSelected(current => current.filter(id => list.some(app => app.id === id))); }
    catch (e) { setError('Could not load installed apps. Close the picker and try again. ' + (e as Error).message); }
    finally { setAppsLoading(false); }
  }
  async function save(next: BlockRule[]) {
    if (!uid || !blockerNative) throw Error('Install the Android Focus build and sign in first.');
    apply(await blockerNative.saveRules(uid, JSON.stringify(next)));
  }
  async function commit() {
    if (!blockerNative || !uid) return;
    const fresh = await blockerNative.status(); apply(fresh);
    if (!fresh.connected) { setDisclosure('accessibility'); return; }
    if (kind !== 'now' && !fresh.exactAlarms) { setDisclosure('alarms'); return; }
    const rule = makeRule({ name, apps: selected, kind, minutes, time, date, days });
    const current = parseRules(fresh).filter(r => r.id !== editing && (r.kind === 'weekly' || r.end > Date.now()));
    await save([...current, rule]);
    await focusStorage.setItem('citians.blocker.welcome.' + uid, 'done');
    setStep(-1); setEditing(undefined);
    setNotice(kind === 'now' ? 'Your selected apps are blocked. Try opening one below.' : 'Schedule saved on this phone. Apps unblock automatically at the end.');
  }
  function newBlock() { setEditing(undefined); setSelected([]); setName('A little room for me'); setKind('now'); setStep(0); setError(''); setNotice(''); }
  function edit(rule: BlockRule) {
    setEditing(rule.id); setSelected(rule.apps); setName(rule.name); setKind(rule.kind); setMinutes(String(rule.duration));
    setDays(rule.days); setTime(`${String(Math.floor(rule.minute / 60)).padStart(2, '0')}:${String(rule.minute % 60).padStart(2, '0')}`);
    setDate(rule.kind === 'once' ? todayFrom(rule.start) : today()); setStep(0);
  }
  const active = rules.filter(rule => status?.activeIds.includes(rule.id));
  const pending = rules.filter(rule => rule.kind === 'weekly' || rule.end > Date.now());
  const activeApps = [...new Set(active.flatMap(rule => rule.apps))];
  const available = !!blockerNative && !!uid;
  const connected = status?.connected && !status?.error;
  const shell = (content: React.ReactNode) => <View style={s.page}>
    <Stack.Screen options={{ headerShown: false }} />
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.content, { paddingTop: Math.max(insets.top, 16), paddingBottom: insets.bottom + 32 }]}>
      <View style={s.top}><Pressable accessibilityRole="button" accessibilityLabel="Back to Tools" hitSlop={12} onPress={() => router.replace('/(student)/(tabs)/tools' as Href)}><Ionicons name="arrow-back" color="#FFFFFF" size={25} /></Pressable><Text style={s.brand}>CITIANS / FOCUS BLOCKER</Text><Pressable accessibilityRole="button" accessibilityLabel="Blocker setup help" hitSlop={12} onPress={() => setHelp(true)}><Ionicons name="help-circle-outline" color={green} size={26} /></Pressable></View>
      {!!error && <View accessibilityLiveRegion="polite" style={s.error}><Text style={s.copy}>{error}</Text><Action label="Check setup" muted onPress={() => setHelp(true)} /></View>}
    {!!status?.error && <Text accessibilityRole="alert" style={s.warning}>{status.error}</Text>}
      {status && !status.exactAlarms && rules.some(rule => rule.enabled && rule.kind !== 'now') && <Text accessibilityRole="alert" style={s.warning}>Timing access is off. Scheduled blocks may start late. Restore Alarms & reminders in setup help.</Text>}
      {!!notice && <Text accessibilityLiveRegion="polite" style={s.success}>{notice}</Text>}
      {content}
    </ScrollView>
  </View>;
  if (!available) return shell(<>
    <View style={s.art}><Ionicons name="shield-checkmark-outline" size={86} color={green} /></View>
    <Text style={s.kicker}>LESS SCROLLING. MORE YOU.</Text><Text style={s.title}>Make a little space.</Text>
    <Text style={s.copy}>Choose the apps that pull you away. Give them a break for a while, or set a weekly quiet pocket. They unlock automatically when your block ends.</Text>
    <View style={s.card}><Text style={s.heading}>{!uid ? 'Your phone. Your boundaries.' : 'This preview cannot block other apps.'}</Text>
      <Text style={s.copy}>{!uid ? 'Sign in to set up your personal app blocker on Android.' : Platform.OS === 'android' ? 'Install the new Citians Focus APK. Expo Go and older APKs cannot run this blocker.' : 'App blocking works in the Android Focus APK. The web preview and iPhone do not have the required Android service.'}</Text></View>
    {!uid && <Action label="Sign in to set up blocking" onPress={() => router.push('/login' as Href)} />}
    <Text style={s.small}>Install the Android Focus build to finish setup on your phone.</Text>
    {help && <Help onClose={() => setHelp(false)} />}
  </>);
  return shell(<>
    {!ready ? <Text style={s.copy}>Checking your phone’s blocker…</Text> : step < 0 ? <>
      <View style={s.hero}><View style={s.row}><View style={s.shield}><Ionicons name={active.length && connected ? 'shield-checkmark' : 'leaf-outline'} size={44} color={green} /></View><Text style={s.pill}>{active.length && connected ? 'BLOCKING NOW' : pending.length ? 'YOUR QUIET POCKETS' : 'YOUR SPACE STARTS HERE'}</Text></View>
        <Text style={s.title}>{active.length ? connected ? 'Distractions can wait.' : 'Your blocker needs you.' : 'Your next hour\nbelongs to you.'}</Text>
        <Text style={s.copy}>{active.length ? connected ? `${activeApps.length} selected apps are paused. Access returns at ${new Date(status!.activeUntil).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.` : 'A block period is scheduled, but Accessibility is off or the service has an error. Finish setup to protect it.' : 'A project, a chapter, a little headspace. Pick what matters and let the noisy apps take a break.'}</Text>
      </View>
      {!connected && <View style={s.card}><Text style={s.heading}>One setup step, then you’re in.</Text><Text style={s.copy}>Citians needs Accessibility access to cover your selected apps during a block.</Text><Action label="Set up app blocking" onPress={() => setDisclosure('accessibility')} /></View>}
      {!!activeApps.length && connected && <View style={s.card}><Text style={s.heading}>Try your blocker</Text><Text style={s.copy}>Open a selected app. You should see your Citians block screen. Return here if it doesn’t appear.</Text>
        {activeApps.slice(0, 4).map(id => <Action key={id} muted label={'Open ' + (apps.find(app => app.id === id)?.name ?? id)} onPress={() => void run(() => blockerNative!.launchApp(id))} />)}
        <Action muted label="Release current blocks early" onPress={() => setConfirm({ title: 'Need access now?', body: 'This releases all current blocks. Future weekly blocks will still run.', action: async () => { apply(await blockerNative!.stopCurrent()); setNotice('Current blocks released.'); } })} />
      </View>}
      <Action label="Choose apps & create a block" disabled={busy} onPress={newBlock} />
      <View style={s.row}><Text style={s.heading}>Your schedules</Text><Text style={s.small}>{pending.length} saved</Text></View>
      {!pending.length && <View style={s.card}><Text style={s.copy}>Nothing to keep track of yet. Start with a two-minute test and see how a quieter phone feels.</Text></View>}
      {pending.map(rule => <View key={rule.id} style={s.card}>
        <View style={s.row}><Text style={[s.heading, { flex: 1 }]}>{rule.name}</Text><Text style={s.pill}>{!rule.enabled ? 'OFF' : status?.activeIds.includes(rule.id) ? connected ? 'BLOCKED' : 'SETUP NEEDED' : 'SCHEDULED'}</Text></View>
        <Text style={s.copy}>{ruleDescription(rule)}</Text><Text style={s.small}>{rule.apps.length} selected apps</Text>
        <View style={s.wrap}><Action muted label="Edit" onPress={() => edit(rule)} />
          {rule.kind === 'weekly' && <Action muted label={rule.enabled ? 'Turn off' : 'Turn on'} onPress={() => void run(() => save(rules.map(r => r.id === rule.id ? { ...r, enabled: !r.enabled } : r)))} />}
          <Action muted label="Remove" onPress={() => setConfirm({ title: 'Remove this block?', body: 'Selected apps will be available unless another block still covers them.', action: () => save(rules.filter(r => r.id !== rule.id)) })} /></View>
      </View>)}
      <Action muted label="Permissions & troubleshooting" onPress={() => setHelp(true)} />
      <Action muted label="Clear all block schedules" onPress={() => setConfirm({ title: 'Clear all schedules?', body: 'This removes saved block schedules and releases every selected app on this phone. Your account and learning progress are kept.', action: async () => { await blockerNative!.releaseAll(); apply(await blockerNative!.activateOwner(uid!)); } })} />
    </> : <>
      <View style={s.wrap}>{steps.map((label, index) => <Text key={label} style={[s.step, step === index && { color: green, borderColor: green }]}>{index + 1} / {label}</Text>)}</View>
      {step === 0 && <>
        <View style={s.art}><Ionicons name="phone-portrait-outline" size={84} color={green} /><View style={s.floatIcon}><Ionicons name="moon" size={34} color="#0A100D" /></View></View>
        <Text style={s.kicker}>LET’S QUIETEN THE NOISE</Text><Text style={s.title}>{'What keeps\npulling you back?'}</Text>
        <Text style={s.copy}>You don’t have to delete anything. Choose the apps you want a little distance from.</Text>
        <Action label={selected.length ? `${selected.length} apps selected · change selection` : 'Choose apps to block'} onPress={() => void openApps()} />
        {!!selected.length && <View style={s.wrap}>{selected.map(id => <View key={id} style={s.appChip}><AppIcon app={apps.find(app => app.id === id)} size={32} /><Text style={s.small}>{apps.find(app => app.id === id)?.name ?? id}</Text></View>)}</View>}
        <Text style={s.small}>Calls, Settings, your launcher, keyboard and essential safety apps stay available. Preinstalled entertainment apps can be selected too.</Text>
        <Action label="These can wait →" disabled={!selected.length} onPress={() => setStep(1)} />
      </>}
      {step === 1 && <>
        <Text style={s.kicker}>A POCKET OF UNINTERRUPTED TIME</Text><Text style={s.title}>{'When is this\ntime yours?'}</Text>
        <Text style={s.copy}>Start now, pick a date, or make it a weekly habit. Your apps come back automatically at the end.</Text>
        <Text style={s.label}>Make room for…</Text><TextInput accessibilityLabel="Block name" value={name} onChangeText={setName} maxLength={80} style={s.input} placeholder="That project I keep putting off" placeholderTextColor="#9DAAA1" />
        <View style={s.wrap}>{([{ key: 'now', label: 'Start now' }, { key: 'once', label: 'Pick a date' }, { key: 'weekly', label: 'Repeat weekly' }] as const).map(item => <Pressable accessibilityRole="button" accessibilityState={{ selected: kind === item.key }} key={item.key} onPress={() => setKind(item.key)} style={[s.chip, kind === item.key && s.chosen]}><Text style={[s.copy, kind === item.key && { color: '#0A100D' }]}>{item.label}</Text></Pressable>)}</View>
        {kind !== 'now' && <>
          {kind === 'once' && <><Text style={s.label}>Date · YYYY-MM-DD</Text><TextInput accessibilityLabel="Block date" value={date} onChangeText={setDate} style={s.input} />{Platform.OS === 'android' && <Action muted label="Choose date" onPress={() => setNativePicker('date')} />}</>}
          <Text style={s.label}>Start time · 24-hour clock</Text><TextInput accessibilityLabel="Block start time" value={time} onChangeText={setTime} style={s.input} placeholder="19:00" placeholderTextColor="#9DAAA1" />
          {Platform.OS === 'android' && <Action muted label="Choose start time" onPress={() => setNativePicker('time')} />}
          {kind === 'weekly' && <View style={s.wrap}>{dayLabels.map((day, index) => <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: days.includes(index) }} key={day} onPress={() => setDays(current => current.includes(index) ? current.filter(d => d !== index) : [...current, index])} style={[s.chip, days.includes(index) && s.chosen]}><Text style={[s.copy, days.includes(index) && { color: '#0A100D' }]}>{day}</Text></Pressable>)}</View>}
        </>}
        <Text style={s.label}>Block for · minutes</Text><View style={s.wrap}>{[2, 15, 30, 60, 120].map(value => <Pressable accessibilityRole="button" accessibilityState={{ selected: minutes === String(value) }} style={[s.chip, minutes === String(value) && s.chosen]} key={value} onPress={() => setMinutes(String(value))}><Text style={[s.copy, minutes === String(value) && { color: '#0A100D' }]}>{value === 2 ? '2 min test' : `${value} min`}</Text></Pressable>)}</View>
        <TextInput accessibilityLabel="Block duration minutes" value={minutes} onChangeText={setMinutes} keyboardType="number-pad" style={s.input} />
        <Text style={s.small}>1 minute to 24 hours. Weekly schedules follow this phone’s local time, including overnight blocks.</Text>
        <Action label="Check my block →" onPress={() => { try { makeRule({ name, apps: selected, kind, minutes, time, date, days }); setError(''); setStep(2); } catch (e) { setError((e as Error).message); } }} />
        <Action label="Back to apps" muted onPress={() => setStep(0)} />
      </>}
      {step === 2 && <>
        <View style={s.art}><Ionicons name="shield-checkmark-outline" size={88} color={green} /></View><Text style={s.kicker}>YOU’RE IN CONTROL</Text><Text style={s.title}>{'Let Citians\nhold the door.'}</Text>
        <Text style={s.copy}>{selected.length} selected apps · {minutes} minutes · {kind === 'now' ? 'starting when you confirm' : kind === 'weekly' ? 'repeating on your chosen days' : `${date} at ${time}`}.</Text>
        <Permission title="App blocking access" complete={!!status?.connected} copy="Accessibility lets Citians detect an app opening and show your block screen." action={() => setDisclosure('accessibility')} />
        {kind !== 'now' && <Permission title="Scheduled timing" complete={!!status?.exactAlarms} copy="Alarms & reminders lets Android wake the blocker at your chosen start and end." action={() => setDisclosure('alarms')} />}
        <Text style={s.small}>You can leave Citians after saving. An emergency release is always available. If blocks overlap, an app unlocks after its last active block ends.</Text>
        <Action label={busy ? 'Saving your block…' : kind === 'now' ? 'Block my selected apps' : editing ? 'Save updated schedule' : 'Save my schedule'} disabled={busy || !ready} onPress={() => void run(commit)} />
        <Action label="Back to schedule" muted onPress={() => setStep(1)} />
      </>}
      <Action label="Back to my blocks" muted onPress={() => setStep(-1)} />
    </>}
    <Text style={s.small}>Your app selections and schedules stay on this phone. No screen content is read. Blocking is optional and can be turned off in Android settings.</Text>
    <Modal visible={picker} animationType="slide" onRequestClose={() => setPicker(false)}>
      <View style={[s.page, { padding: 20, paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 }]}>
        <View style={s.top}><Text style={s.heading}>Choose apps to block</Text><Pressable accessibilityRole="button" accessibilityLabel="Close app picker" onPress={() => setPicker(false)}><Ionicons name="close" color="#FFFFFF" size={30} /></Pressable></View>
        <TextInput accessibilityLabel="Search installed apps" placeholder="Search your installed apps" placeholderTextColor="#9DAAA1" value={search} onChangeText={setSearch} style={[s.input, { marginVertical: 16 }]} />
        <Text style={s.small}>{selected.length} selected · Essential apps are protected.</Text>
        <FlatList data={apps.filter(app => app.name.toLowerCase().includes(search.toLowerCase()))} keyExtractor={app => app.id} keyboardShouldPersistTaps="handled"
          ListEmptyComponent={<Text style={[s.copy, { paddingVertical: 24 }]}>{appsLoading ? 'Finding your installed apps…' : 'No apps found. Try another search, or close and reopen the picker.'}</Text>}
          renderItem={({ item: app }) => <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: selected.includes(app.id) }} accessibilityLabel={app.name}
            onPress={() => setSelected(current => current.includes(app.id) ? current.filter(id => id !== app.id) : [...current, app.id])} style={s.appRow}>
            <AppIcon app={app} /><Text style={[s.copy, { flex: 1, fontWeight: '700' }]}>{app.name}</Text><Ionicons name={selected.includes(app.id) ? 'checkmark-circle' : 'ellipse-outline'} size={27} color={selected.includes(app.id) ? green : '#748077'} /></Pressable>} />
        <Action label={`Keep ${selected.length} selected apps`} onPress={() => setPicker(false)} />
      </View>
    </Modal>
    <Modal transparent visible={!!disclosure} animationType="fade" onRequestClose={() => setDisclosure(undefined)}>
      <View style={s.backdrop}><View style={s.sheet}><Text style={s.heading}>{disclosure === 'accessibility' ? 'Your permission. Your boundaries.' : 'Let your schedule run on time.'}</Text>
        <Text style={s.copy}>{disclosure === 'accessibility' ? 'Citians uses Android Accessibility to detect the names of apps you open and cover only the apps you selected during your block periods. Your app selections and schedules stay on this phone. We do not read screen text, messages, passwords or browsing history, and do not send app activity to Firebase or your college. Android will ask you to enable Citians Focus Blocker manually.' : 'Allow Alarms & reminders so Android can start and end your saved blocks at the scheduled boundaries, including when Citians is closed. This does not give Citians access to your calendar. Without this access you can still use Start now.'}</Text>
        <Action label={disclosure === 'accessibility' ? 'I agree · open Accessibility settings' : 'Open Alarms & reminders'} onPress={() => { const target = disclosure!; setDisclosure(undefined); void run(() => blockerNative!.openSettings(target === 'accessibility' ? 'accessibility' : 'alarms')); }} />
        <Action label="Not now" muted onPress={() => setDisclosure(undefined)} />
      </View></View>
    </Modal>
    <Modal transparent visible={!!confirm} animationType="fade" onRequestClose={() => setConfirm(undefined)}><View style={s.backdrop}><View style={s.sheet}>
      <Text style={s.heading}>{confirm?.title}</Text><Text style={s.copy}>{confirm?.body}</Text><Action label="Confirm" onPress={() => { const action = confirm!.action; setConfirm(undefined); void run(action); }} /><Action muted label="Keep my blocks" onPress={() => setConfirm(undefined)} />
    </View></View></Modal>
    {nativePicker && <DateTimePicker mode={nativePicker} value={pickerDate(date, time)} is24Hour onChange={(_, value) => { const mode = nativePicker; setNativePicker(undefined); if (!value) return; if (mode === 'date') setDate(todayFrom(value.getTime())); else setTime(`${String(value.getHours()).padStart(2, '0')}:${String(value.getMinutes()).padStart(2, '0')}`); }} />}
    {help && <Help status={status} onClose={() => setHelp(false)} onSettings={target => {
      if (target === 'accessibility' || target === 'alarms') { setHelp(false); setDisclosure(target); }
      else void run(() => blockerNative!.openSettings(target));
    }} onRefresh={() => void run(refresh)} />}
  </>);
}
function todayFrom(timestamp: number) { const d = new Date(timestamp); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function pickerDate(date: string, time: string) { const value = new Date(`${date}T${time}:00`); return Number.isFinite(value.getTime()) ? value : new Date(); }
function Permission({ title, copy, complete, action }: { title: string; copy: string; complete: boolean; action: () => void }) {
  return <View style={s.card}><View style={s.row}><Ionicons name={complete ? 'checkmark-circle' : 'ellipse-outline'} color={green} size={26} /><Text style={s.heading}>{title}</Text></View><Text style={s.copy}>{copy}</Text><Action muted label={complete ? 'Ready · review access' : 'Set up access'} onPress={action} /></View>;
}
function Help({ status, onClose, onSettings, onRefresh }: { status?: BlockerStatus; onClose: () => void; onSettings?: (kind: 'accessibility' | 'alarms' | 'battery' | 'app') => void; onRefresh?: () => void }) {
  return <Modal visible animationType="slide" onRequestClose={onClose}><ScrollView style={s.page} contentContainerStyle={[s.content, { paddingTop: 40 }]}>
    <Text style={s.kicker}>SETUP & RECOVERY</Text><Text style={s.title}>{'Let’s get\nyour blocker ready.'}</Text>
    <Text style={s.copy}>Android APK required. Web, Expo Go and iPhone cannot block other Android apps.</Text>
    <View style={s.card}><Text style={s.heading}>1 / Accessibility</Text><Text style={s.copy}>{status?.connected ? 'Connected and ready.' : status?.enabled ? 'Enabled, but the service has not connected. Wait a moment, then turn Citians off and on in Accessibility settings if needed.' : 'Open Android Settings → Accessibility → Downloaded or Installed apps → Citians Focus Blocker. Read the Android disclosure and choose whether to enable it.'}</Text>
      {onSettings && <Action muted label="Open Accessibility settings" onPress={() => onSettings('accessibility')} />}</View>
    <View style={s.card}><Text style={s.heading}>2 / Scheduled timing</Text><Text style={s.copy}>{status?.exactAlarms ? 'Timing access is ready.' : 'For saved schedules, allow Citians under Settings → Apps → Special app access → Alarms & reminders. Start now remains available without it.'} If you revoke this access, Android cancels exact alarms. Reopen Citians to check setup before relying on future schedules.</Text>{onSettings && <Action muted label="Open timing settings" onPress={() => onSettings('alarms')} />}</View>
    <View style={s.card}><Text style={s.heading}>3 / Battery & restart behaviour</Text><Text style={s.copy}>{status ? `${status.manufacturer} · Android API ${status.androidSdk}. ` : ''}If your phone stops the blocker in the background, review Citians battery settings and your phone’s Auto-start setting. Choose Unrestricted only if you want it. A force-stop prevents background work until you reopen Citians. Weekly schedules are restored after a normal phone restart and unlock.</Text>{onSettings && <Action muted label="Review battery settings" onPress={() => onSettings('battery')} />}</View>
    <View style={s.card}><Text style={s.heading}>An installed APK says “Restricted setting”?</Text><Text style={s.copy}>Android may restrict Accessibility for sideloaded apps. Only if you trust this Citians build: App info → ⋮ → Allow restricted settings. Then return to Accessibility and read the permission prompt. A managed college/work phone may disallow this; Citians cannot override that restriction.</Text>{onSettings && <Action muted label="Open Citians app info" onPress={() => onSettings('app')} />}</View>
    <View style={s.card}><Text style={s.heading}>What this blocks</Text><Text style={s.copy}>Whole selected apps, including YouTube. It does not filter Shorts, channels, websites, work-profile apps or cloned copies. Choose each available installed copy. Split-screen, picture-in-picture, manufacturer battery restrictions and permission revocation need checking on your phone.</Text></View>
    <View style={s.card}><Text style={s.heading}>Always a way back</Text><Text style={s.copy}>Use Release current blocks early, remove a schedule, or turn off Citians in Android Accessibility. Calls, Settings, the launcher, keyboards and essential safety apps stay available. No Usage Access, device administrator, VPN or additional “display over other apps” permission is needed for this blocker.</Text></View>
    {onRefresh && <Action label="Recheck my setup" onPress={onRefresh} />}<Action muted label="Back to my blocker" onPress={onClose} />
  </ScrollView></Modal>;
}
const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#0A100D' }, content: { width: '100%', maxWidth: 720, alignSelf: 'center', padding: 22, gap: 20 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16, minHeight: 48 }, brand: { color: '#D7E3D9', fontSize: 12, letterSpacing: 1.6, fontWeight: '800', flexShrink: 1 },
  kicker: { color: green, fontSize: 11, fontWeight: '800', letterSpacing: 2 }, title: { color: '#FFFFFF', fontSize: 38, lineHeight: 44, fontWeight: '800', letterSpacing: -1.3 },
  heading: { color: '#FFFFFF', fontSize: 20, fontWeight: '700', flexShrink: 1 }, copy: { color: '#CCD7CE', fontSize: 16, lineHeight: 25 }, small: { color: '#A9B8AC', fontSize: 13, lineHeight: 21 }, label: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  hero: { gap: 20, paddingVertical: 24 }, card: { backgroundColor: '#172019', padding: 20, borderRadius: 22, gap: 14, borderWidth: 1, borderColor: '#2D3D30' },
  action: { backgroundColor: green, padding: 17, minHeight: 54, borderRadius: 28, alignItems: 'center', justifyContent: 'center', flexShrink: 1 }, actionText: { color: '#0A100D', fontSize: 15, fontWeight: '800', textAlign: 'center' }, secondary: { backgroundColor: '#243228', borderWidth: 1, borderColor: '#3B4D3E' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 }, pill: { color: green, fontSize: 10, fontWeight: '800', letterSpacing: .7, flexShrink: 1 },
  art: { height: 176, alignSelf: 'center', width: 176, borderRadius: 88, backgroundColor: '#172A1C', alignItems: 'center', justifyContent: 'center', marginVertical: 16, borderWidth: 1, borderColor: '#395135' }, floatIcon: { position: 'absolute', bottom: 5, right: 0, width: 60, height: 60, backgroundColor: green, alignItems: 'center', justifyContent: 'center', borderRadius: 30 },
  shield: { padding: 18, borderRadius: 26, backgroundColor: '#203722' }, input: { color: '#FFFFFF', backgroundColor: '#172019', borderColor: '#4C6151', borderWidth: 1, borderRadius: 14, padding: 16, minHeight: 54, fontSize: 16 },
  chip: { padding: 13, backgroundColor: '#1D2A20', borderRadius: 16, borderWidth: 1, borderColor: '#3D5141', minHeight: 48, justifyContent: 'center' }, chosen: { backgroundColor: green, borderColor: green },
  appRow: { minHeight: 76, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: 16, borderBottomWidth: 1, borderBottomColor: '#26362B' }, icon: { backgroundColor: '#2D4031', borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, appChip: { padding: 10, borderRadius: 14, backgroundColor: '#1D2A20', flexDirection: 'row', alignItems: 'center', gap: 8, maxWidth: '100%' },
  step: { color: '#9DAFA1', borderBottomWidth: 2, borderColor: '#324537', paddingBottom: 12, fontSize: 12, fontWeight: '700' },
  backdrop: { flex: 1, backgroundColor: '#000000CC', justifyContent: 'center', padding: 20 }, sheet: { width: '100%', maxWidth: 600, alignSelf: 'center', borderRadius: 24, padding: 24, gap: 20, backgroundColor: '#172019' },
  error: { backgroundColor: '#471E23', padding: 16, gap: 12, borderRadius: 16 }, warning: { color: '#FFCB8B', fontSize: 14, lineHeight: 22 }, success: { color: green, fontSize: 15, lineHeight: 23 },
});
