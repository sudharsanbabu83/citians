import { Ionicons } from '@expo/vector-icons';
import { addDoc, collection, getDocs, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { db } from '@/src/config/firebase';
import { buildAudienceKeys, LOGIC_CHALLENGES_COLLECTION, parseLogicChallenge, type LogicChallenge } from '@/src/lib/logicLab';
import { fontFamilies, spacing } from '@/src/theme';

type Kind = LogicChallenge['kind'];
type Difficulty = LogicChallenge['difficulty'];
type StudioItem = LogicChallenge & { status: string };
const KINDS: Kind[] = ['PICK', 'BUG', 'EDGE', 'PAIR'];
const DIFFICULTIES: Difficulty[] = ['WARM_UP', 'CORE', 'STRETCH'];
const YEARS = ['1', '2', '3', '4'];
const splitLines = (value: string) => value.split('\n').map((line) => line.trimEnd()).filter((line) => line.trim().length > 0);
const splitCsv = (value: string) => value.split(',').map((part) => part.trim()).filter(Boolean);

function Field({ label, value, onChangeText, placeholder, multiline = false }: { label: string; value: string; onChangeText: (value: string) => void; placeholder?: string; multiline?: boolean }) {
  return <View style={styles.field}><Text style={styles.fieldLabel}>{label}</Text><TextInput style={[styles.input, multiline && styles.multiline]} value={value} onChangeText={onChangeText} placeholder={placeholder} multiline={multiline} textAlignVertical={multiline ? 'top' : 'center'} autoCapitalize="sentences" /></View>;
}

export default function ChallengeStudio() {
  const scrollRef = useRef<ScrollView>(null);
  const [kind, setKind] = useState<Kind>('PICK');
  const [difficulty, setDifficulty] = useState<Difficulty>('CORE');
  const [title, setTitle] = useState('');
  const [prompt, setPrompt] = useState('');
  const [options, setOptions] = useState('');
  const [correct, setCorrect] = useState('');
  const [target, setTarget] = useState('');
  const [insight, setInsight] = useState('');
  const [followUp, setFollowUp] = useState('');
  const [departments, setDepartments] = useState('');
  const [years, setYears] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [items, setItems] = useState<StudioItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const refresh = async () => {
    const snapshot = await getDocs(collection(db, LOGIC_CHALLENGES_COLLECTION));
    setItems(snapshot.docs.map((entry) => {
      const data = entry.data();
      const challenge = parseLogicChallenge(entry.id, data);
      return challenge ? { ...challenge, status: String(data.status ?? 'DRAFT') } : null;
    }).filter((item): item is StudioItem => item !== null));
  };

  useEffect(() => { void refresh().catch((error) => setMessage(`Could not load challenges: ${String(error)}`)); }, []);

  const save = async (status: 'DRAFT' | 'PUBLISHED') => {
    const choices = splitLines(options);
    const answers = splitCsv(correct).map((value) => Number(value) - 1);
    if (!title.trim() || !prompt.trim() || !insight.trim() || choices.length < 2 || choices.length > 8) {
      setMessage('Add a title, question, explanation, and 2–8 choices or code lines.'); return;
    }
    if (!answers.length || answers.some((index) => !Number.isInteger(index) || index < 0 || index >= choices.length) || (kind !== 'PAIR' && answers.length !== 1) || (kind === 'PAIR' && (answers.length !== 2 || answers[0] === answers[1]))) {
      setMessage(kind === 'PAIR' ? 'Enter two correct tile numbers, such as 1, 3.' : 'Enter one correct choice number, such as 2.'); return;
    }
    const pairSum = Number(choices[answers[0]!]) + Number(choices[answers[1]!]);
    if (kind === 'PAIR' && (choices.some((choice) => !Number.isFinite(Number(choice))) || !target.trim() || !Number.isFinite(Number(target)) || Number(target) !== pairSum)) {
      setMessage('Pair tiles must be numbers, and the correct pair must add up to the target.'); return;
    }
    const data = {
      kind, difficulty, title: title.trim(), prompt: prompt.trim(), insight: insight.trim(), followUp: followUp.trim(),
      label: kind === 'BUG' ? 'CATCH THE BUG' : kind === 'EDGE' ? 'FIND THE EDGE CASE' : kind === 'PAIR' ? 'TAP THE PAIR' : 'MAKE THE CALL',
      accent: kind === 'BUG' ? '#A254E2' : kind === 'EDGE' ? '#008F7A' : '#315BFF',
      options: kind === 'BUG' ? [] : choices, codeLines: kind === 'BUG' ? choices : [], correctIndices: answers,
      ...(kind === 'PAIR' ? { target: Number(target) } : {}),
      audience: { departments: splitCsv(departments), years }, audienceKeys: buildAudienceKeys(splitCsv(departments), years), status, updatedAt: serverTimestamp(),
    };
    setBusy(true); setMessage('');
    try {
      if (editingId) await updateDoc(doc(db, LOGIC_CHALLENGES_COLLECTION, editingId), data);
      else await addDoc(collection(db, LOGIC_CHALLENGES_COLLECTION), { ...data, createdAt: serverTimestamp() });
      setMessage(status === 'PUBLISHED' ? 'Published. Matching students can see it now.' : 'Draft saved. Students cannot see it yet.');
      setEditingId(null); setTitle(''); setPrompt(''); setOptions(''); setCorrect(''); setTarget(''); setInsight(''); setFollowUp(''); setDepartments(''); setYears([]);
      await refresh();
    } catch (error) { setMessage(`Could not save: ${String(error)}`); }
    finally { setBusy(false); }
  };

  const changeStatus = async (item: StudioItem) => {
    setBusy(true); setMessage('');
    try {
      const status = item.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
      await updateDoc(doc(db, LOGIC_CHALLENGES_COLLECTION, item.id), { status, updatedAt: serverTimestamp() });
      setMessage(status === 'PUBLISHED' ? 'Challenge published.' : 'Challenge hidden from students.');
      await refresh();
    } catch (error) { setMessage(`Could not update: ${String(error)}`); }
    finally { setBusy(false); }
  };

  const edit = (item: StudioItem) => {
    setEditingId(item.id); setKind(item.kind); setDifficulty(item.difficulty); setTitle(item.title); setPrompt(item.prompt);
    setOptions((item.kind === 'BUG' ? item.codeLines ?? [] : item.options).join('\n'));
    setCorrect(item.correctIndices.map((index) => String(index + 1)).join(', ')); setTarget(item.target === undefined ? '' : String(item.target));
    setInsight(item.insight); setFollowUp(item.followUp); setDepartments(item.audience.departments.join(', ')); setYears(item.audience.years); setMessage(`Editing ${item.title}`);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  return <ScrollView ref={scrollRef} style={styles.root} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
    <Text style={styles.eyebrow}>LOGIC LAB · ADMIN</Text><Text style={styles.title}>{editingId ? 'Edit challenge' : 'Challenge studio'}</Text>
    <Text style={styles.caption}>Publish a puzzle without rebuilding the app. Choose who sees it by department and year. Leave either audience field empty to include everyone.</Text>
    <Text style={styles.section}>Challenge format</Text>
    <View style={styles.chips}>{KINDS.map((value) => <Pressable key={value} onPress={() => setKind(value)} style={[styles.chip, kind === value && styles.chipActive]}><Text style={[styles.chipText, kind === value && styles.chipTextActive]}>{value === 'PICK' ? 'Choose one' : value === 'BUG' ? 'Find bug' : value === 'EDGE' ? 'Edge case' : 'Number pair'}</Text></Pressable>)}</View>
    <Text style={styles.section}>Difficulty</Text><View style={styles.chips}>{DIFFICULTIES.map((value) => <Pressable key={value} onPress={() => setDifficulty(value)} style={[styles.chip, difficulty === value && styles.chipActive]}><Text style={[styles.chipText, difficulty === value && styles.chipTextActive]}>{value.replace('_', ' ')}</Text></Pressable>)}</View>
    <Field label="Title" value={title} onChangeText={setTitle} placeholder="A surprising question" />
    <Field label="Question" value={prompt} onChangeText={setPrompt} placeholder="What should the student reason through?" multiline />
    <Field label={kind === 'BUG' ? 'Code lines · one per line' : 'Answer choices · one per line'} value={options} onChangeText={setOptions} placeholder={kind === 'BUG' ? 'const result = ...\nreturn result;' : 'Choice A\nChoice B\nChoice C'} multiline />
    {kind === 'PAIR' && <Field label="Target sum" value={target} onChangeText={setTarget} placeholder="9" />}
    <Field label={kind === 'PAIR' ? 'Correct tile numbers · e.g. 1, 3' : kind === 'BUG' ? 'Buggy line number · e.g. 2' : 'Correct choice number · e.g. 2'} value={correct} onChangeText={setCorrect} placeholder={kind === 'PAIR' ? '1, 3' : '2'} />
    <Field label="Explanation shown after a choice" value={insight} onChangeText={setInsight} placeholder="Explain the key idea, not just the answer" multiline />
    <Field label="Follow-up thought" value={followUp} onChangeText={setFollowUp} placeholder="What changes if the input is larger?" multiline />
    <Text style={styles.section}>Who sees this?</Text>
    <Field label="Departments · comma separated; blank means all" value={departments} onChangeText={setDepartments} placeholder="CSE, ECE" />
    <Text style={styles.fieldLabel}>Years · no selection means all</Text><View style={styles.chips}>{YEARS.map((value) => <Pressable key={value} onPress={() => setYears((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value])} style={[styles.chip, years.includes(value) && styles.chipActive]}><Text style={[styles.chipText, years.includes(value) && styles.chipTextActive]}>{value}</Text></Pressable>)}</View>
    {message ? <Text style={styles.message}>{message}</Text> : null}
    <View style={styles.actions}><Pressable disabled={busy} onPress={() => void save('DRAFT')} style={styles.secondaryButton}><Text style={styles.secondaryText}>Save draft</Text></Pressable><Pressable disabled={busy} onPress={() => void save('PUBLISHED')} style={styles.primaryButton}><Text style={styles.primaryText}>{busy ? 'Saving…' : 'Publish'}</Text><Ionicons name="arrow-forward" size={18} color="#FFFFFF" /></Pressable></View>
    {editingId && <Pressable onPress={() => { setEditingId(null); setMessage(''); }} style={styles.cancelEdit}><Text style={styles.itemActionText}>Cancel editing</Text></Pressable>}
    <Text style={styles.section}>Your challenges</Text>
    {items.map((item) => <View key={item.id} style={styles.item}><View style={styles.itemCopy}><Text style={styles.itemTitle}>{item.title}</Text><Text style={styles.itemMeta}>{item.difficulty.replace('_', ' ')} · {item.status} · {item.audience.years.length ? `Year ${item.audience.years.join(', ')}` : 'All years'} · {item.audience.departments.length ? item.audience.departments.join(', ') : 'All departments'}</Text></View><Pressable disabled={busy} onPress={() => edit(item)} style={styles.itemAction}><Text style={styles.itemActionText}>Edit</Text></Pressable><Pressable disabled={busy} onPress={() => void changeStatus(item)} style={styles.itemAction}><Text style={styles.itemActionText}>{item.status === 'PUBLISHED' ? 'Hide' : 'Publish'}</Text></Pressable></View>)}
  </ScrollView>;
}

const NAVY = '#071F49';
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF' }, content: { width: '100%', maxWidth: 700, alignSelf: 'center', padding: spacing.lg, paddingBottom: 64 },
  eyebrow: { color: '#315BFF', fontFamily: fontFamilies.mono, fontSize: 11, letterSpacing: 1.2 },
  title: { color: NAVY, fontFamily: fontFamilies.displayStrong, fontSize: 32, marginTop: spacing.sm },
  caption: { color: '#56647C', fontFamily: fontFamilies.medium, fontSize: 14, lineHeight: 21, marginTop: spacing.sm },
  section: { color: NAVY, fontFamily: fontFamilies.bold, fontSize: 17, marginTop: spacing.xl, marginBottom: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, chip: { borderRadius: 999, borderWidth: 1, borderColor: '#C9D4E5', paddingHorizontal: 13, paddingVertical: 9 }, chipActive: { backgroundColor: NAVY, borderColor: NAVY }, chipText: { color: NAVY, fontFamily: fontFamilies.semibold, fontSize: 12 }, chipTextActive: { color: '#FFFFFF' },
  field: { marginTop: spacing.lg }, fieldLabel: { color: NAVY, fontFamily: fontFamilies.bold, fontSize: 13, marginBottom: 7 }, input: { borderWidth: 1, borderColor: '#C9D4E5', borderRadius: 12, color: NAVY, minHeight: 48, paddingHorizontal: 13, fontFamily: fontFamilies.medium }, multiline: { minHeight: 90, paddingTop: 12 },
  message: { color: NAVY, backgroundColor: '#E9F0FF', padding: 12, borderRadius: 10, marginTop: spacing.lg, fontFamily: fontFamilies.semibold },
  actions: { flexDirection: 'row', gap: 10, marginTop: spacing.lg }, secondaryButton: { borderWidth: 1, borderColor: NAVY, borderRadius: 12, paddingHorizontal: 18, minHeight: 48, alignItems: 'center', justifyContent: 'center' }, secondaryText: { color: NAVY, fontFamily: fontFamilies.bold }, primaryButton: { flex: 1, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: NAVY, borderRadius: 12, minHeight: 48 }, primaryText: { color: '#FFFFFF', fontFamily: fontFamilies.bold },
  item: { borderWidth: 1, borderColor: '#E5EAF2', borderRadius: 12, padding: 13, marginTop: 9, flexDirection: 'row', alignItems: 'center', gap: 10 }, itemCopy: { flex: 1 }, itemTitle: { color: NAVY, fontFamily: fontFamilies.bold, fontSize: 14 }, itemMeta: { color: '#60718D', fontFamily: fontFamilies.medium, fontSize: 11, marginTop: 4 }, itemAction: { padding: 8 }, itemActionText: { color: '#315BFF', fontFamily: fontFamilies.bold },
  cancelEdit: { alignSelf: 'center', padding: 12 },
});
