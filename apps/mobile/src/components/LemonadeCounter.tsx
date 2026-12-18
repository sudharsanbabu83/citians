import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

const ink = '#382945';

export function LemonadeCounter({ step }: { step: number }) {
  const look = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const motion = Animated.spring(look, {
      toValue: step === 2 ? -4 : step === 3 ? 4 : 0,
      speed: 12, bounciness: 3, useNativeDriver: true,
    });
    motion.start();
    return () => motion.stop();
  }, [look, step]);

  const speech = [
    'I keep the last three order tickets.',
    '6 + 2 + 4. Twelve drinks!',
    'That first ticket is old. Keep the middle two!',
    'One fresh ticket! Just add its seven drinks.',
  ];
  return <View style={s.shop}>
    <View style={s.awning}>{Array.from({ length: 10 }, (_, i) =>
      <View key={i} style={[s.stripe, i % 2 === 0 && s.orange]} />)}</View>
    <View style={s.scene}>
      <View style={s.character} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={s.leaf} />
        <View style={s.lemon}>
          <Animated.View style={[s.face, { transform: [{ translateX: look }] }]}>
            <View style={s.eyes}><View style={s.eye} /><View style={s.eye} /></View>
            <View style={s.smile} />
          </Animated.View>
        </View>
        <View style={s.apron} />
      </View>
      <View style={s.bubble}><Text style={s.speech}>{speech[step]}</Text></View>
    </View>
    <View style={s.counter} />
  </View>;
}

export function OrderTicket({ value, minute, counted, role }: {
  value: number; minute: number; counted: boolean; role: string;
}) {
  const raised = useRef(new Animated.Value(counted ? 0 : 1)).current;
  useEffect(() => {
    const slide = Animated.timing(raised, { toValue: counted ? 0 : 1, duration: 380, useNativeDriver: true });
    slide.start();
    return () => slide.stop();
  }, [counted, raised]);
  return <Animated.View style={[s.ticket, counted ? s.live : s.parked, role === 'In' && s.fresh,
    { transform: [{ translateY: raised.interpolate({ inputRange: [0, 1], outputRange: [0, -9] }) },
      { rotate: raised.interpolate({ inputRange: [0, 1], outputRange: ['0deg', minute === 1 ? '-5deg' : '5deg'] }) }] }]}>
    <Text style={s.minute}>Min {minute}</Text>
    <Text style={s.value}>{value}</Text>
    <Text style={s.stamp}>{role || (counted ? 'Counted' : minute === 1 ? 'Filed' : 'Next')}</Text>
  </Animated.View>;
}

const s = StyleSheet.create({
  shop: { backgroundColor: '#FFF1D7', borderWidth: 2, borderColor: ink, borderRadius: 14, overflow: 'hidden' },
  awning: { flexDirection: 'row', height: 16, backgroundColor: '#FFE3AC' },
  stripe: { flex: 1, backgroundColor: '#FFF9EA', borderBottomLeftRadius: 8, borderBottomRightRadius: 8 },
  orange: { backgroundColor: '#F58552' },
  scene: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, gap: 8, paddingTop: 6 },
  character: { width: 77, height: 88, alignItems: 'center', justifyContent: 'flex-end' },
  leaf: { position: 'absolute', top: 1, left: 37, width: 23, height: 13, borderRadius: 8, backgroundColor: '#3D9669', borderWidth: 2, borderColor: ink, transform: [{ rotate: '-24deg' }] },
  lemon: { width: 65, height: 58, borderRadius: 27, backgroundColor: '#FFD44D', borderWidth: 2, borderColor: ink, alignItems: 'center', justifyContent: 'center' },
  face: { alignItems: 'center', gap: 3 },
  eyes: { flexDirection: 'row', gap: 14 },
  eye: { width: 5, height: 8, borderRadius: 4, backgroundColor: ink },
  smile: { width: 14, height: 7, backgroundColor: ink, borderBottomLeftRadius: 8, borderBottomRightRadius: 8 },
  apron: { width: 49, height: 19, borderWidth: 2, borderColor: ink, borderTopLeftRadius: 10, borderTopRightRadius: 10, backgroundColor: '#91CEB0' },
  bubble: { flex: 1, borderWidth: 1.5, borderColor: ink, backgroundColor: '#FFFDF7', borderRadius: 13, borderBottomLeftRadius: 2, padding: 9, marginBottom: 5 },
  speech: { color: ink, fontWeight: '700', fontSize: 14 },
  counter: { height: 8, backgroundColor: '#BA7353', borderTopWidth: 2, borderColor: ink },
  ticket: { alignItems: 'center', borderRadius: 5, paddingVertical: 5, borderWidth: 1.5, borderColor: '#6B5147' },
  live: { backgroundColor: '#FFF4B8' }, parked: { backgroundColor: '#EEEBE5' }, fresh: { backgroundColor: '#C6F0CA' },
  minute: { fontSize: 11, color: ink }, value: { fontSize: 23, fontWeight: '900', color: ink },
  stamp: { fontSize: 10, fontWeight: '700', color: ink, borderTopWidth: 1, borderColor: '#B7A67D', paddingTop: 2 },
});
