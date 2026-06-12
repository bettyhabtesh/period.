import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import { getFirebaseDb, isFirebaseConfigured } from '../config/firebase';
import { CycleConfig } from './phaseEngine';

export type UserGoal = 'log_period' | 'trying_to_conceive' | 'pregnancy_tracking';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  lastPeriodDate: string;
  averagePeriodLength: number;
  averageCycleLength: number;
  weight?: number;
  height?: number;
  goal: UserGoal;
  calendarPreference: 'ethiopian' | 'gregorian';
  xp: number;
  level: number;
  coins: number;
  streak: number;
  lastOpenDate: string;
  characterLevel: number;
  inventory: string[];
  unlockedFoods: string[];
  achievements: string[];
  onboardingComplete: boolean;
  createdAt?: unknown;
}

export interface DayLog {
  date: string;
  mood?: string;
  symptoms?: string[];
  notes?: string;
  flowLevel?: 'none' | 'light' | 'medium' | 'heavy';
  medication?: string;
  activity?: string;
  waterGlasses?: number;
}

const profileRef = (uid: string) => doc(getFirebaseDb(), 'users', uid);
const dayLogRef = (uid: string, date: string) =>
  doc(getFirebaseDb(), 'users', uid, 'dayLogs', date);

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  if (!isFirebaseConfigured()) return;
  await setDoc(profileRef(profile.uid), { ...profile, updatedAt: serverTimestamp() }, { merge: true });
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  if (!isFirebaseConfigured()) return null;
  const snap = await getDoc(profileRef(uid));
  return snap.exists() ? (snap.data() as UserProfile) : null;
}

export async function updateUserProfile(uid: string, data: Partial<UserProfile>): Promise<void> {
  if (!isFirebaseConfigured()) return;
  await updateDoc(profileRef(uid), { ...data, updatedAt: serverTimestamp() });
}

export async function saveDayLog(uid: string, log: DayLog): Promise<void> {
  if (!isFirebaseConfigured()) return;
  await setDoc(dayLogRef(uid, log.date), { ...log, updatedAt: serverTimestamp() }, { merge: true });
}

export async function getDayLog(uid: string, date: string): Promise<DayLog | null> {
  if (!isFirebaseConfigured()) return null;
  const snap = await getDoc(dayLogRef(uid, date));
  return snap.exists() ? (snap.data() as DayLog) : null;
}

export async function getDayLogsInRange(
  uid: string,
  startDate: string,
  endDate: string
): Promise<DayLog[]> {
  if (!isFirebaseConfigured()) return [];
  const logsRef = collection(getFirebaseDb(), 'users', uid, 'dayLogs');
  const q = query(logsRef, where('date', '>=', startDate), where('date', '<=', endDate));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as DayLog);
}

export function profileFromOnboarding(
  uid: string,
  data: {
    name: string;
    email: string;
    lastPeriodDate: string;
    averagePeriodLength: number;
    averageCycleLength: number;
    weight?: number;
    height?: number;
    goal: UserGoal;
  }
): UserProfile {
  return {
    uid,
    name: data.name,
    email: data.email,
    lastPeriodDate: data.lastPeriodDate,
    averagePeriodLength: data.averagePeriodLength,
    averageCycleLength: data.averageCycleLength,
    weight: data.weight,
    height: data.height,
    goal: data.goal,
    calendarPreference: 'ethiopian',
    xp: 0,
    level: 1,
    coins: 50,
    streak: 0,
    lastOpenDate: '',
    characterLevel: 1,
    inventory: [],
    unlockedFoods: ['injera', 'shiro'],
    achievements: [],
    onboardingComplete: true,
  };
}

export function cycleConfigFromProfile(profile: UserProfile): CycleConfig {
  return {
    lastPeriodDate: profile.lastPeriodDate,
    averagePeriodLength: profile.averagePeriodLength,
    averageCycleLength: profile.averageCycleLength,
  };
}
