import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

const PETALS = ['#F8C441', '#FFD771', '#F3A6BC', '#9DB9FF', '#F8C441', '#FFD771', '#F3A6BC', '#9DB9FF'];

export function FlowerBurst() {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(progress, { toValue: 1, duration: 1050, easing: Easing.out(Easing.cubic), useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [progress]);

  const bloomScale = progress.interpolate({ inputRange: [0, 0.4, 0.7, 1], outputRange: [0.2, 1.14, 0.96, 1] });
  const particleOpacity = progress.interpolate({ inputRange: [0, 0.12, 0.65, 1], outputRange: [0, 1, 1, 0] });

  return <View style={styles.stage} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    {PETALS.map((color, index) => {
      const angle = (index * 45 - 90) * Math.PI / 180;
      const distance = 52 + (index % 3) * 10;
      return <Animated.View key={`burst-${index}`} style={[styles.particle, { backgroundColor: color, opacity: particleOpacity, transform: [
        { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(angle) * distance] }) },
        { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(angle) * distance] }) },
        { rotate: `${index * 45}deg` },
        { scale: progress.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.4, 1, 0.5] }) },
      ] }]} />;
    })}
    <Animated.View style={[styles.flower, { transform: [{ scale: bloomScale }] }]}>
      {PETALS.map((color, index) => {
        const angle = index * Math.PI / 4;
        return <View key={`petal-${index}`} style={[styles.petal, { backgroundColor: color, left: 63 + Math.cos(angle) * 21, top: 60 + Math.sin(angle) * 21, transform: [{ rotate: `${index * 45 + 90}deg` }] }]} />;
      })}
      <View style={styles.center} />
    </Animated.View>
  </View>;
}

const styles = StyleSheet.create({
  stage: { width: 140, height: 140, alignSelf: 'center', marginBottom: 12 },
  flower: { width: 140, height: 140 },
  petal: { position: 'absolute', width: 15, height: 24, borderRadius: 12 },
  center: { position: 'absolute', left: 63, top: 63, width: 14, height: 14, borderRadius: 7, backgroundColor: '#071F49' },
  particle: { position: 'absolute', left: 65, top: 65, width: 10, height: 16, borderRadius: 8 },
});
