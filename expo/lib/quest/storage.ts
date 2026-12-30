import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * One JSON snapshot under one key. AsyncStorage is the only store a phone without a backend has, so this file is the
 * single place that changes when the campaign moves to the server: the snapshot becomes a cache of what the API
 * returned.
 */
const SNAPSHOT_KEY = "blacktrade-quest:v1";

export async function readSnapshot<T>(): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(SNAPSHOT_KEY);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    // A corrupt or unreadable snapshot must not block the app: start clean instead of crashing on launch.
    return null;
  }
}

export async function writeSnapshot<T>(snapshot: T): Promise<void> {
  try {
    await AsyncStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshot));
  } catch {
    // Storage full or unavailable: the session keeps working in memory for this run.
  }
}

export async function clearSnapshot(): Promise<void> {
  try {
    await AsyncStorage.removeItem(SNAPSHOT_KEY);
  } catch {
    // Nothing to recover from: the next launch simply starts clean.
  }
}
