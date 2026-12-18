import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

type Props = { minutes: number; budget: number; speech: string; cue: number };

export function ProjectionBooth({ minutes, budget, speech, cue }: Props) {
  const rotation = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const turn = Animated.timing(rotation, { toValue: cue * 80, duration: 480, useNativeDriver: true });
    turn.start();
    return () => turn.stop();
  }, [cue, rotation]);
  const rotate = rotation.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] });
  const spare = budget - minutes;
  return <View style={s.booth}>
    <View style={s.scene}>
      <View style={s.projector} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={s.reels}>{[0, 1].map(i =>
          <Animated.View key={i} style={[s.reel, { transform: [{ rotate }] }]}>
            <View style={s.spoke} /><View style={[s.spoke, s.cross]} />
          </Animated.View>)}</View>
        <View style={s.lens} />
        <View style={s.body}><View style={s.eyes}><View style={s.eye} /><View style={s.eye} /></View>
          <View style={[s.mouth, spare < 0 && s.worried]} /></View>
      </View>
      <View style={s.bubble}><Text style={s.speech}>{speech}</Text></View>
    </View>
    <View style={s.timeline}>
      {Array.from({ length: budget }, (_, i) =>
        <View key={i} style={[s.minute, i < minutes && { backgroundColor: spare < 0 ? '#FFA592' : '#89E1BD' }]} />)}
    </View>
    <Text style={s.clock}>{spare < 0 ? `${-spare} minutes past showtime` : spare === 0 ? 'Ends exactly at showtime' :
      `${spare} ${spare === 1 ? 'minute' : 'minutes'} to spare`}</Text>
  </View>;
}

const s = StyleSheet.create({
  booth: { padding: 12, gap: 9, borderRadius: 14, backgroundColor: '#242044' },
  scene: { flexDirection: 'row', gap: 9, alignItems: 'center' },
  projector: { width: 74, height: 78, justifyContent: 'flex-end', paddingBottom: 5 },
  reels: { flexDirection: 'row', gap: 3, paddingLeft: 2 },
  reel: { width: 27, height: 27, borderRadius: 14, backgroundColor: '#C6B7ED', borderWidth: 3, borderColor: '#594376', alignItems: 'center', justifyContent: 'center' },
  spoke: { position: 'absolute', width: 17, height: 4, backgroundColor: '#594376', borderRadius: 2 },
  cross: { transform: [{ rotate: '90deg' }] },
  body: { height: 38, width: 59, borderRadius: 9, backgroundColor: '#FFCD69', alignItems: 'center', justifyContent: 'center', gap: 5 },
  eyes: { flexDirection: 'row', gap: 15 },
  eye: { width: 5, height: 7, borderRadius: 3, backgroundColor: '#332341' },
  mouth: { width: 13, height: 6, backgroundColor: '#332341', borderBottomLeftRadius: 7, borderBottomRightRadius: 7 },
  worried: { width: 8, height: 8, borderRadius: 4 },
  lens: { position: 'absolute', right: 4, bottom: 13, height: 20, width: 17, backgroundColor: '#94DDD0', borderRadius: 4 },
  bubble: { flex: 1, padding: 10, backgroundColor: '#FFF7DB', borderRadius: 12, borderBottomLeftRadius: 2 },
  speech: { fontSize: 15, fontWeight: '700', color: '#332341' },
  timeline: { flexDirection: 'row', gap: 3 },
  minute: { flex: 1, height: 9, borderRadius: 3, backgroundColor: '#5B5376' },
  clock: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
