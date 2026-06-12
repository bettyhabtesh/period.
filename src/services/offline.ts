import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile, DayLog } from './firestore';

const KEYS = {
  profile: '@zemzem/profile',
  dayLogs: '@zemzem/dayLogs',
  pendingSync: '@zemzem/pendingSync',
  onboardingComplete: '@zemzem/onboardingComplete',
  rememberEmail: '@zemzem/rememberEmail',
  splashSeen: '@zemzem/splashSeen',
};

export async function cacheProfile(profile: UserProfile): Promise<void> {
  await AsyncStorage.setItem(KEYS.profile, JSON.stringify(profile));
}

export async function getCachedProfile(): Promise<UserProfile | null> {
  const raw = await AsyncStorage.getItem(KEYS.profile);
  return raw ? JSON.parse(raw) : null;
}

export async function cacheDayLog(log: DayLog): Promise<void> {
  const raw = await AsyncStorage.getItem(KEYS.dayLogs);
  const logs: Record<string, DayLog> = raw ? JSON.parse(raw) : {};
  logs[log.date] = log;
  await AsyncStorage.setItem(KEYS.dayLogs, JSON.stringify(logs));
  await queuePendingSync('dayLog', log);
}

export async function getCachedDayLog(date: string): Promise<DayLog | null> {
  const raw = await AsyncStorage.getItem(KEYS.dayLogs);
  if (!raw) return null;
  const logs: Record<string, DayLog> = JSON.parse(raw);
  return logs[date] ?? null;
}

export async function getAllCachedDayLogs(): Promise<DayLog[]> {
  const raw = await AsyncStorage.getItem(KEYS.dayLogs);
  if (!raw) return [];
  const logs: Record<string, DayLog> = JSON.parse(raw);
  return Object.values(logs);
}

async function queuePendingSync(type: string, data: unknown): Promise<void> {
  const raw = await AsyncStorage.getItem(KEYS.pendingSync);
  const queue: { type: string; data: unknown; ts: number }[] = raw ? JSON.parse(raw) : [];
  queue.push({ type, data, ts: Date.now() });
  await AsyncStorage.setItem(KEYS.pendingSync, JSON.stringify(queue));
}

export async function getPendingSyncQueue(): Promise<{ type: string; data: unknown }[]> {
  const raw = await AsyncStorage.getItem(KEYS.pendingSync);
  return raw ? JSON.parse(raw) : [];
}

export async function clearPendingSyncQueue(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.pendingSync);
}

export async function setOnboardingComplete(complete: boolean): Promise<void> {
  await AsyncStorage.setItem(KEYS.onboardingComplete, JSON.stringify(complete));
}

export async function isOnboardingComplete(): Promise<boolean> {
  const raw = await AsyncStorage.getItem(KEYS.onboardingComplete);
  return raw ? JSON.parse(raw) : false;
}

export async function setSplashSeen(seen: boolean): Promise<void> {
  await AsyncStorage.setItem(KEYS.splashSeen, JSON.stringify(seen));
}

export async function hasSeenSplash(): Promise<boolean> {
  const raw = await AsyncStorage.getItem(KEYS.splashSeen);
  return raw ? JSON.parse(raw) : false;
}

export async function setRememberEmail(email: string): Promise<void> {
  await AsyncStorage.setItem(KEYS.rememberEmail, email);
}

export async function getRememberEmail(): Promise<string | null> {
  return AsyncStorage.getItem(KEYS.rememberEmail);
}
