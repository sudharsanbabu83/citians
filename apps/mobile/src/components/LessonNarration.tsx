import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export function LessonNarration({ source, description, onProgress, playbackRate = 1 }: {
  source: number;
  description: string;
  onProgress?: (seconds: number, playing: boolean) => void;
  playbackRate?: number;
}) {
  const player = useAudioPlayer(source, { updateInterval: onProgress ? 100 : 500 });
  const status = useAudioPlayerStatus(player);
  const focused = useRef(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    onProgress?.(status.currentTime, status.playing);
  }, [onProgress, status.currentTime, status.playing]);

  useFocusEffect(useCallback(() => {
    focused.current = true;
    return () => {
      focused.current = false;
      player.pause();
    };
  }, [player]));

  async function toggle() {
    setError(false);
    try {
      if (player.playing) {
        player.pause();
        return;
      }
      if (status.didJustFinish || (status.duration > 0 && status.currentTime >= status.duration)) {
        await player.seekTo(0);
      }
      if (focused.current) {
        player.setPlaybackRate(playbackRate, 'high');
        player.play();
      }
    } catch {
      if (focused.current) setError(true);
    }
  }

  return <View style={s.audio}>
    <Pressable accessibilityRole="button" disabled={!status.isLoaded} onPress={toggle} style={s.audioButton}>
      <Ionicons name={status.playing ? 'pause-circle' : 'play-circle'} size={27} color="#253DC1" />
      <Text style={s.audioText}>{!status.isLoaded ? 'Loading narration…' : status.playing
        ? 'Pause narration' : `Listen to ${description}`}</Text>
    </Pressable>
    {error && <Text accessibilityLiveRegion="polite" style={s.body}>Audio could not play. Tap to try again.</Text>}
  </View>;
}

const s = StyleSheet.create({
  audio: { backgroundColor: '#F1F4FF', borderRadius: 10, padding: 10 },
  audioButton: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 36 },
  audioText: { color: '#253DC1', fontSize: 14, fontWeight: '700' },
  body: { fontSize: 16, lineHeight: 24, color: '#30374A' },
});
