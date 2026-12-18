import { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

const butterfly = require('../../assets/images/golden-butterfly-icon.png');

type ButterflyFlapProps = {
  width: number;
  height: number;
  style?: StyleProp<ViewStyle>;
  loading?: boolean;
};

export function ButterflyFlap({ width, height, style, loading = false }: ButterflyFlapProps) {
  const wing = useRef(new Animated.Value(1)).current;
  const half = width / 2;
  const wingOffset = wing.interpolate({ inputRange: [0.32, 1], outputRange: [half * 0.34, 0] });
  const oppositeOffset = wing.interpolate({ inputRange: [0.32, 1], outputRange: [-half * 0.34, 0] });

  useEffect(() => {
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(wing, { toValue: 0.32, duration: 200, useNativeDriver: true }),
      Animated.timing(wing, { toValue: 1, duration: 270, useNativeDriver: true }),
      Animated.delay(loading ? 180 : 550),
    ]));
    animation.start();
    return () => animation.stop();
  }, [loading, wing]);

  return (
    <View style={[{ width, height }, style]} accessible={loading} accessibilityRole={loading ? 'progressbar' : undefined} accessibilityLabel={loading ? 'Loading' : undefined}>
      <Animated.View style={[styles.wing, { left: 0, width: half, height, transform: [{ translateX: wingOffset }, { scaleX: wing }] }]}>
        <Image source={butterfly} resizeMode="stretch" style={{ width, height }} />
      </Animated.View>
      <Animated.View style={[styles.wing, { left: half, width: half, height, transform: [{ translateX: oppositeOffset }, { scaleX: wing }] }]}>
        <Image source={butterfly} resizeMode="stretch" style={{ width, height, marginLeft: -half }} />
      </Animated.View>
      <View style={[styles.body, { left: half - 2, width: 4, height }]}>
        <Image source={butterfly} resizeMode="stretch" style={{ width, height, marginLeft: -(half - 2) }} />
      </View>
    </View>
  );
}

type ButterflyLoaderProps = {
  size?: 'small' | 'large' | number;
  color?: string;
  style?: StyleProp<ViewStyle>;
  animating?: boolean;
};

export function ButterflyLoader({ size = 'small', style, animating = true }: ButterflyLoaderProps) {
  if (!animating) return null;
  const dimension = typeof size === 'number' ? size : size === 'large' ? 48 : 28;
  return <ButterflyFlap width={dimension} height={dimension * 2 / 3} style={style} loading />;
}

const styles = StyleSheet.create({
  wing: { position: 'absolute', top: 0, overflow: 'hidden' },
  body: { position: 'absolute', top: 0, overflow: 'hidden' },
});
