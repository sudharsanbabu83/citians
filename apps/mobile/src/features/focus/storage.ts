import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import * as Files from 'expo-file-system/legacy';

const directory = Files.documentDirectory ? Files.documentDirectory + 'CitiansFocus/' : undefined;
let pendingWrites: Promise<unknown> = Promise.resolve();
export async function flushFocusStorage() { await pendingWrites; }
// Android backups exclude only this Focus directory. Existing Citians storage keeps its policy.
export const focusStorage = {
  async getItem(key: string) {
    if (Platform.OS === 'web' || !directory) return AsyncStorage.getItem(key);
    const file = directory + encodeURIComponent(key) + '.json';
    if (!(await Files.getInfoAsync(file)).exists) return null;
    return Files.readAsStringAsync(file);
  },
  async setItem(key: string, value: string) {
    const write = pendingWrites.then(async () => {
      if (Platform.OS === 'web' || !directory) return AsyncStorage.setItem(key, value);
      await Files.makeDirectoryAsync(directory, { intermediates: true });
      const file = directory + encodeURIComponent(key) + '.json';
      const temporary = file + '.pending';
      await Files.writeAsStringAsync(temporary, value);
      await Files.moveAsync({ from: temporary, to: file });
    });
    pendingWrites = write.catch(() => undefined);
    await write;
  },
  async removeItem(key: string) {
    if (Platform.OS === 'web' || !directory) return AsyncStorage.removeItem(key);
    await Files.deleteAsync(directory + encodeURIComponent(key) + '.json', { idempotent: true });
  },
};
