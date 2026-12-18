import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useAudioPlayer } from 'expo-audio';
import { useIsFocused } from '@react-navigation/native';

export function FocusSound({ enabled }: { enabled: boolean }) {
  const focused = useIsFocused();
  const player = useAudioPlayer(require('../../../assets/audio/focus-rain.wav'));
  useEffect(() => {
    player.loop = true;
    player.volume = .18;
    if (enabled && focused && AppState.currentState === 'active') player.play();
    else player.pause();
    const subscription = AppState.addEventListener('change', state => { if (state !== 'active') player.pause(); });
    return () => { subscription.remove(); player.pause(); };
  }, [enabled, focused, player]);
  return null;
}
