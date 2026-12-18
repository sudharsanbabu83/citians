import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { today } from './focusStreak';

const name = 'CitiansStreak';
const key = 'citians.widget.snapshot';
export const widgetAvailable = Constants.executionEnvironment !== 'storeClient';
const { FlexWidget, TextWidget, getWidgetInfo, registerWidgetTaskHandler, requestPinWidget, requestWidgetUpdate } =
  (widgetAvailable ? require('react-native-android-widget') : {}) as typeof import('react-native-android-widget');
function StreakWidget({ days, done }: { days: number; done: boolean }) {
  return <FlexWidget clickAction="OPEN_APP" style={{ width: 'match_parent', height: 'match_parent',
    backgroundColor: '#001861', borderRadius: 24, padding: 18, justifyContent: 'center', alignItems: 'center' }}>
    <TextWidget text="CITIANS" style={{ color: '#FFD35A', fontSize: 14, fontWeight: 'bold' }} />
    <TextWidget text={`🔥 ${days}`} style={{ color: '#FFFFFF', fontSize: 38, fontWeight: 'bold' }} />
    <TextWidget text={`${days === 1 ? 'day' : 'days'} of consistency`} style={{ color: '#FFFFFF', fontSize: 14 }} />
    <TextWidget text={done ? 'Today is done. Keep growing.' : 'A little focus today goes a long way.'}
      style={{ color: '#FFD35A', fontSize: 12, textAlign: 'center' }} />
  </FlexWidget>;
}

if (widgetAvailable) registerWidgetTaskHandler(async ({ widgetAction, renderWidget }) => {
  if (widgetAction === 'WIDGET_DELETED') return;
  const raw = await AsyncStorage.getItem(key);
  const snapshot = raw ? JSON.parse(raw) : { days: 0, done: false, day: today() };
  const days = today() - snapshot.day > (snapshot.done ? 1 : 0) ? 0 : snapshot.days;
  renderWidget(<StreakWidget days={days} done={snapshot.done && snapshot.day === today()} />);
});

export async function syncStreakWidget(days: number, done: boolean) {
  if (!widgetAvailable) return;
  await AsyncStorage.setItem(key, JSON.stringify({ days, done, day: today() }));
  await requestWidgetUpdate({ widgetName: name, renderWidget: () => <StreakWidget days={days} done={done} /> });
}
export async function pinStreakWidget() {
  if (!widgetAvailable) return false;
  if ((await getWidgetInfo(name)).length) return true;
  return requestPinWidget({ widgetName: name });
}
