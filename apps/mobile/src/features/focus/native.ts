import { NativeModules, Platform } from 'react-native';
import { focusFlags } from './flags';
import type { BlockerStatus, InstalledApp } from './blocker';

type BlockerBridge = {
  clock: () => Promise<{ wall: number; mono: number; boot: string }>;
  status: () => Promise<BlockerStatus>;
  activateOwner: (uid: string) => Promise<BlockerStatus>;
  saveRules: (uid: string, rules: string) => Promise<BlockerStatus>;
  stopCurrent: () => Promise<BlockerStatus>;
  releaseAll: () => Promise<BlockerStatus>;
  apps: () => Promise<InstalledApp[]>;
  openSettings: (kind: 'accessibility' | 'alarms' | 'battery' | 'app') => Promise<void>;
  launchApp: (id: string) => Promise<void>;
};
const bridge = Platform.OS === 'android' && focusFlags.blocking ? NativeModules.CitiansFocus : undefined;
// Older APKs cannot silently pretend to support the new blocker.
export const blockerNative: BlockerBridge | undefined = typeof bridge?.saveRules === 'function' ? bridge : undefined;

// Retained types for the archived timer engine, which is no longer mounted.
// Never let its cleanup commands overwrite the authoritative app-block rules.
export const focusNative: undefined | {
  clock: BlockerBridge['clock']; status: () => Promise<{ connected: boolean; sources: number }>;
  protect: (uid: string, id: string, goal: string, uri: string, apps: string[], end: number) => Promise<void>;
  release: () => Promise<void>; releaseAll: () => Promise<void>;
} = undefined;
const runtime = String(Date.now()) + Math.random();
export function clock() {
  return blockerNative ? blockerNative.clock() : Promise.resolve({ wall: Date.now(), mono: performance.now(), boot: runtime });
}
